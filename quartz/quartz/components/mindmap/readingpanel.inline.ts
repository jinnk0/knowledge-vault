import { normalizeRelativeURLs } from "../../util/path"

// 마인드맵 옆에서 노트를 읽는 패널. 마인드맵이 보내는 "mindmap:select" 이벤트를 받아
// 해당 노트 페이지를 가져와서 본문·목차·백링크를 보여준다. 페이지 이동은 일어나지 않는다.

const parser = new DOMParser()
// 같은 노트를 다시 열 때 네트워크를 타지 않도록 가져온 문서를 보관한다
const cache = new Map<string, Promise<Document | null>>()

interface SelectDetail {
  slug: string
  href: string
  title: string
  /** 페이지를 처음 열 때 자동으로 고른 노드인지. 모바일에서는 이때 패널을 올리지 않는다 */
  initial?: boolean
  /** 패널 안 링크가 가리킨 제목(#fragment). 본문을 그린 뒤 그 위치로 이동한다 */
  hash?: string
}

// 모바일에서 패널은 화면 아래에서 올라오는 시트다. 닫힘 → 절반 → 전체 순으로 커진다
type Sheet = "closed" | "half" | "full"
// 손잡이를 이만큼(px) 이상 끌어야 위·아래로 넘어간 것으로 본다
const DRAG_THRESHOLD = 50

function loadDocument(href: string): Promise<Document | null> {
  const cached = cache.get(href)
  if (cached) return cached
  const request = fetch(href)
    .then(async (res) => {
      if (!res.ok || !res.headers.get("content-type")?.startsWith("text/html")) return null
      const doc = parser.parseFromString(await res.text(), "text/html")
      // 본문 안의 상대 경로(이미지, 링크)를 가져온 페이지 기준으로 바로잡는다
      normalizeRelativeURLs(doc, new URL(href))
      return doc
    })
    .catch(() => null)
  cache.set(href, request)
  // 일시적인 네트워크 오류나 503을 기억해 두면 복구된 뒤에도 다시 시도하지 못하므로, 실패는 캐시에서 뺀다
  void request.then((doc) => {
    if (!doc && cache.get(href) === request) cache.delete(href)
  })
  return request
}

// 패널 본문은 fetch한 HTML을 복사해 넣은 것이라, Quartz의 Mermaid 스크립트(.center 안만 처리)가 그리지 않는다.
// 같은 라이브러리를 불러와 패널 안의 다이어그램을 직접 그린다
const MERMAID_URL = "https://cdnjs.cloudflare.com/ajax/libs/mermaid/11.4.0/mermaid.esm.min.mjs"
const MERMAID_VARS = [
  "--secondary",
  "--tertiary",
  "--gray",
  "--light",
  "--lightgray",
  "--highlight",
  "--dark",
  "--darkgray",
  "--codeFont",
]
let mermaidLib: Promise<any> | undefined
// 지금 패널 본문에서 돌고 있는 Mermaid 작업을 거두는 함수
let disposeMermaid: (() => void) | undefined

// 그리는 작업과 테마 리스너를 거두는 함수를 돌려준다. 본문이 바뀌거나 패널이 정리될 때 불러야 한다
function renderMermaid(container: HTMLElement): () => void {
  const nodes = [...container.querySelectorAll<HTMLElement>("code.mermaid")]
  let disposed = false
  let onTheme: (() => void) | undefined
  const dispose = () => {
    disposed = true
    if (onTheme) document.removeEventListener("themechange", onTheme)
    onTheme = undefined
  }
  if (nodes.length === 0) return dispose

  const source = new Map<HTMLElement, string>()
  for (const node of nodes) source.set(node, node.textContent ?? "")
  // 그리지 못한 블록은 오류 SVG가 남아 있더라도 원문 코드로 되돌린다
  const restore = (node: HTMLElement) => {
    node.removeAttribute("data-processed")
    node.textContent = source.get(node) ?? ""
  }
  const draw = async (mermaid: any) => {
    for (const node of nodes) restore(node)
    const css = getComputedStyle(document.documentElement)
    const v = Object.fromEntries(MERMAID_VARS.map((name) => [name, css.getPropertyValue(name)]))
    const dark = document.documentElement.getAttribute("saved-theme") === "dark"
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "loose",
      theme: dark ? "dark" : "base",
      themeVariables: {
        fontFamily: v["--codeFont"],
        primaryColor: v["--light"],
        primaryTextColor: v["--darkgray"],
        primaryBorderColor: v["--tertiary"],
        lineColor: v["--darkgray"],
        secondaryColor: v["--secondary"],
        tertiaryColor: v["--tertiary"],
        clusterBkg: v["--light"],
        edgeLabelBackground: v["--highlight"],
      },
    })
    // 블록마다 따로 그려, 한 블록이 실패해도 나머지는 그려지고 실패한 블록만 원문으로 되돌린다
    for (const node of nodes) {
      try {
        await mermaid.run({ nodes: [node] })
      } catch {
        restore(node)
      }
    }
  }

  void (async () => {
    let mermaid: any
    try {
      mermaidLib ??= import(/* @vite-ignore */ MERMAID_URL)
      mermaid = (await mermaidLib).default
    } catch {
      // 한 번 실패한 로딩을 붙들고 있으면 네트워크가 복구돼도 다시 시도하지 못한다
      mermaidLib = undefined
      return
    }
    if (disposed) return
    await draw(mermaid)
    if (disposed) return
    // 다크 모드 전환 때 다시 그린다
    onTheme = () => {
      void draw(mermaid)
    }
    document.addEventListener("themechange", onTheme)
  })()
  return dispose
}

function createSection(className: string, title: string, list: Element | null) {
  if (!list || !list.querySelector("a")) return null
  const section = document.createElement("section")
  section.className = className
  const heading = document.createElement("h3")
  heading.textContent = title
  section.append(heading, list.cloneNode(true))
  return section
}

function setup() {
  const panel = document.querySelector<HTMLElement>(".reading-panel")
  if (!panel) return

  let sheet: Sheet = "closed"
  // 손잡이를 끌어 크기가 바뀌어도 "전체 화면" 버튼의 글자가 맞도록, 시트가 바뀔 때마다 함께 고친다
  const syncOpenLabel = () => {
    const button = panel!.querySelector<HTMLElement>(".reading-panel-open")
    if (button) button.textContent = sheet === "full" ? "절반으로 줄이기" : "전체 화면으로 보기"
  }
  const setSheet = (next: Sheet) => {
    sheet = next
    panel!.dataset.sheet = next
    syncOpenLabel()
  }
  setSheet("closed")

  // 시트를 한 단계 키우거나(위로 끌기) 줄인다(아래로 끌기)
  const grow = () => setSheet(sheet === "closed" ? "half" : "full")
  const shrink = () => setSheet(sheet === "full" ? "half" : "closed")

  // 시트 맨 위의 손잡이. 끌어올리면 전체 화면, 끌어내리면 줄어들고, 탭하면 절반과 전체를 오간다
  function createHandle() {
    // 네이티브 버튼이라 Tab 포커스와 Enter·Space 조작이 기본으로 된다
    const handle = document.createElement("button")
    handle.type = "button"
    handle.className = "reading-panel-handle"
    handle.setAttribute("aria-label", "패널 크기 조절")
    const grip = document.createElement("span")
    handle.appendChild(grip)
    let startY = 0
    let dragging = false
    // 끌어서 크기를 바꾼 뒤에 이어서 발생하는 click은 탭(토글)으로 처리하지 않는다
    let dragged = false
    handle.addEventListener("pointerdown", (e) => {
      dragging = true
      startY = e.clientY
      try {
        handle.setPointerCapture(e.pointerId)
      } catch {
        // 이미 끝난 포인터면 캡처할 수 없다. 끌기 자체는 계속 동작하므로 무시한다
      }
    })
    const finish = (e: PointerEvent) => {
      if (!dragging) return
      dragging = false
      const dy = e.clientY - startY
      if (dy < -DRAG_THRESHOLD) {
        dragged = true
        grow()
      } else if (dy > DRAG_THRESHOLD) {
        dragged = true
        shrink()
      }
    }
    handle.addEventListener("pointerup", finish)
    handle.addEventListener("pointercancel", () => (dragging = false))
    // 탭(포인터)과 키보드(Enter·Space) 모두 click으로 들어와 절반과 전체를 오간다
    handle.addEventListener("click", () => {
      if (dragged) dragged = false
      else setSheet(sheet === "full" ? "half" : "full")
    })
    return handle
  }

  // 빠르게 노드를 옮길 때 이전 요청의 응답이 나중에 도착해 덮어쓰지 않도록 번호를 매긴다
  let requestId = 0
  // 지금 패널에 열려 있는 노트의 주소(해시 제외). 패널 안 #링크가 같은 노트를 가리키는지 가리는 데 쓴다
  let currentNote = ""
  let topObserver: ResizeObserver | undefined
  let timer = 0

  async function show({ href, title, initial, hash }: SelectDetail, id: number) {
    // 사용자가 노드를 골랐으면 모바일에서 시트를 올린다. 처음 열 때 자동 선택에는 올리지 않는다
    // 주소에 #제목이 붙은 채 들어왔다면 그 제목을 보여 줘야 하므로 처음에도 올린다
    if ((!initial || hash) && sheet === "closed") setSheet("half")
    panel!.classList.add("is-loading")
    const doc = await loadDocument(href)
    if (id !== requestId) return
    panel!.classList.remove("is-loading")

    const header = document.createElement("header")
    header.className = "reading-panel-header"
    const heading = document.createElement("h2")
    heading.textContent = title
    // 마인드맵에서 노드를 골라도 주소 표시줄은 그대로라, 이 노트의 주소는 링크로 따로 남겨 둔다
    // (새 탭으로 열거나 주소를 복사할 때 쓴다)
    const link = document.createElement("a")
    link.className = "reading-panel-link"
    link.href = href
    link.textContent = "이 노트 주소로 열기"
    // 모바일에서는 시트를 전체 화면과 절반 사이로 바꾸는 버튼도 함께 둔다
    const open = document.createElement("button")
    open.type = "button"
    open.className = "reading-panel-open"
    open.addEventListener("click", () => setSheet(sheet === "full" ? "half" : "full"))
    const actions = document.createElement("span")
    actions.className = "reading-panel-actions"
    actions.append(link, open)
    const close = document.createElement("button")
    close.type = "button"
    close.className = "reading-panel-close"
    close.setAttribute("aria-label", "패널 닫기")
    close.textContent = "×"
    close.addEventListener("click", () => setSheet("closed"))
    header.append(heading, actions, close)
    // 손잡이와 제목은 본문을 스크롤해도 위에 남도록 한 덩어리로 묶는다
    const top = document.createElement("div")
    top.className = "reading-panel-top"
    top.append(createHandle(), header)
    disposeMermaid?.()
    disposeMermaid = undefined
    panel!.replaceChildren(top)
    syncOpenLabel()
    // 고정 헤더 높이를 스크롤 여백으로 써서, 목차·제목 링크로 이동한 제목이 헤더에 가려지지 않게 한다
    const syncTopHeight = () =>
      panel!.style.setProperty("--reading-panel-top-height", `${top.offsetHeight}px`)
    // 옵저버는 첫 측정이 늦으므로, 바로 이어지는 #제목 이동에 쓸 값은 지금 먼저 정해 둔다
    syncTopHeight()
    topObserver?.disconnect()
    topObserver = new ResizeObserver(syncTopHeight)
    topObserver.observe(top)

    const article = doc?.querySelector("article")
    if (!doc || !article) {
      const empty = document.createElement("p")
      empty.className = "reading-panel-empty"
      empty.textContent = "노트 내용을 불러오지 못했다."
      panel!.appendChild(empty)
      return
    }

    // 본문 안에서 같은 id를 가진 요소가 페이지에도 있으면 목차 이동이 헷갈리므로, 패널 안에서만 찾는다
    const toc = createSection("reading-panel-toc", "목차", doc.querySelector(".toc ul"))
    if (toc) panel!.appendChild(toc)

    const body = document.createElement("div")
    body.className = "reading-panel-body"
    body.appendChild(document.importNode(article, true))
    panel!.appendChild(body)
    disposeMermaid = renderMermaid(body)

    const backlinks = createSection(
      "reading-panel-backlinks",
      "백링크",
      doc.querySelector(".backlinks ul"),
    )
    if (backlinks) panel!.appendChild(backlinks)
    // 복사해 온 #링크는 현재 주소 기준으로 해석되므로, Ctrl/⌘-클릭이나 링크 복사로 열면 다른 노트가
    // 열린다. 이 노트의 주소를 붙여 바로잡는다. 일반 클릭은 아래 onClick이 패널 안에서 처리한다.
    const noteUrl = new URL(href)
    currentNote = noteUrl.origin + noteUrl.pathname
    for (const a of panel!.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')) {
      a.href = currentNote + a.getAttribute("href")
    }
    panel!.scrollTop = 0
    // 다른 노트의 특정 제목을 가리킨 링크였다면 본문이 들어간 뒤 그 제목으로 이동한다
    if (hash && hash.length > 1) {
      const target = body.querySelector(`[id="${CSS.escape(decodeURIComponent(hash.slice(1)))}"]`)
      target?.scrollIntoView({ block: "start" })
    }
  }

  const onSelect = (e: Event) => {
    const detail = (e as CustomEvent<SelectDetail>).detail
    // 방향키를 연달아 누를 때마다 가져오지 않도록 잠깐 기다렸다가 마지막 선택만 연다
    window.clearTimeout(timer)
    // 요청 번호는 선택한 즉시 올린다. 기다리는 120ms 사이에 이전 노트의 요청이 끝나도 표시되지 않게 한다
    const id = ++requestId
    timer = window.setTimeout(() => show(detail, id), 120)
  }
  document.addEventListener("mindmap:select", onSelect)

  // 패널 안 링크: 같은 사이트의 노트는 페이지 이동 대신 마인드맵에서 그 노드를 선택해 연다
  const onClick = (e: MouseEvent) => {
    const link = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[href]")
    if (!link || link.classList.contains("reading-panel-link")) return
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) {
      // 수정자 클릭은 기본 동작(새 탭 등)에 맡기되, SPA 라우터가 가로채지 못하게 전파만 끊는다
      e.stopPropagation()
      return
    }
    const rawHref = link.getAttribute("href") ?? ""
    const url = new URL(link.href, window.location.href)
    const sameNote = url.origin + url.pathname === currentNote
    // Quartz의 SPA 라우터는 window에서 모든 링크 클릭을 받아 페이지를 이동시킨다.
    // 패널 안에서 처리하는 링크는 그곳까지 올라가지 않게 전파를 끊어야 한다.
    if (rawHref.startsWith("#") || (sameNote && url.hash)) {
      // 같은 노트 안의 제목으로 이동: 패널 안에서만 스크롤한다
      e.preventDefault()
      e.stopPropagation()
      const target = panel!.querySelector(
        `[id="${CSS.escape(decodeURIComponent(url.hash.slice(1)))}"]`,
      )
      target?.scrollIntoView({ block: "start" })
      return
    }
    if (url.origin !== window.location.origin) return
    e.preventDefault()
    e.stopPropagation()
    document.dispatchEvent(new CustomEvent("reading-panel:open", { detail: { href: url.href } }))
  }
  panel.addEventListener("click", onClick)

  window.addCleanup(() => {
    disposeMermaid?.()
    disposeMermaid = undefined
    window.clearTimeout(timer)
    // 이동 전에 시작한 요청이 끝나 새 페이지의 패널을 덮어쓰지 않도록 무효화한다
    requestId++
    topObserver?.disconnect()
    document.removeEventListener("mindmap:select", onSelect)
    panel.removeEventListener("click", onClick)
  })
}

document.addEventListener("nav", setup)
