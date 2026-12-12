import { FullSlug, resolveRelative } from "../../util/path"
import { ancestorsOf, buildMindMapTree, collapsedForLevel, MindMapNode } from "./tree"
import { computeLayout, linkPath } from "./layout"

const SVG_NS = "http://www.w3.org/2000/svg"
// 캔버스 가장자리 여백
const PADDING = 24
// 화면에 맞출 때의 확대 한도. 노트 수가 적을 때 글자가 지나치게 커지지 않게 한다
const MAX_FIT_SCALE = 1.25
// 처음 열었을 때 보여줄 단계. 노트가 많아도 전체 구조가 한눈에 들어오도록 2단계까지만 펼친다
const DEFAULT_LEVEL = 2
// 단계 버튼. 0은 "전체 펼치기"를 뜻한다
const LEVEL_BUTTONS = [1, 2, 3, 0]

type IndexValue = { slug: string; title: string; content?: string }

function createNodeElement(node: MindMapNode, depth: number, currentSlug: FullSlug) {
  // 노트가 없는 가상 폴더 노드는 링크 없이 이름만 보여준다
  const el = document.createElement(node.hasNote ? "a" : "span")
  el.className = `mindmap-node depth-${Math.min(depth, 4)}`
  el.dataset.slug = node.slug
  el.textContent = node.title
  if (node.hasNote) {
    ;(el as HTMLAnchorElement).href = resolveRelative(currentSlug, node.slug as FullSlug)
    el.classList.add("internal")
    // 호버 팝업은 마인드맵 자체 미리보기를 쓰므로 Quartz 기본 링크 팝업은 끈다
    el.dataset.noPopover = "true"
  }
  if (node.slug === currentSlug) el.classList.add("is-current")
  return el
}

function levelLabel(level: number) {
  return level === 0 ? "전체" : `${level}단계`
}

function placeWithoutTransition(el: HTMLElement, instant: boolean, left: number, top: number) {
  if (instant) el.style.transition = "none"
  el.style.left = `${left}px`
  el.style.top = `${top}px`
  if (instant) {
    // 전환 없이 적용되도록 위치를 한 번 반영시킨 뒤 전환을 되돌린다
    void el.offsetWidth
    el.style.transition = ""
  }
}

function setDepthClass(el: HTMLElement, depth: number) {
  for (let i = 0; i <= 4; i++) el.classList.remove(`depth-${i}`)
  el.classList.add(`depth-${Math.min(depth, 4)}`)
}

function render(container: HTMLElement, root: MindMapNode, currentSlug: FullSlug) {
  container.replaceChildren()

  const viewport = document.createElement("div")
  viewport.className = "mindmap-viewport"
  const canvas = document.createElement("div")
  canvas.className = "mindmap-canvas"
  const svg = document.createElementNS(SVG_NS, "svg")
  svg.classList.add("mindmap-links")
  const group = document.createElementNS(SVG_NS, "g")
  svg.appendChild(group)
  canvas.appendChild(svg)
  viewport.appendChild(canvas)
  container.appendChild(viewport)

  // 노드 크기는 글자 길이에 따라 달라지므로, 먼저 모든 노드를 그려서 실제 크기를 잰다.
  // 접힌 가지의 노드도 펼칠 때 쓰므로 한 번에 만들어 두고, 접히면 숨기기만 한다.
  const elements = new Map<string, HTMLElement>()
  const toggles = new Map<string, HTMLButtonElement>()
  const nodes = new Map<string, MindMapNode>()
  ;(function collect(n: MindMapNode, depth: number) {
    const el = createNodeElement(n, depth, currentSlug)
    elements.set(n.slug, el)
    nodes.set(n.slug, n)
    canvas.appendChild(el)
    if (n.children.length > 0) {
      const btn = document.createElement("button")
      btn.type = "button"
      btn.className = "mindmap-toggle"
      btn.dataset.slug = n.slug
      toggles.set(n.slug, btn)
      canvas.appendChild(btn)
    }
    n.children.forEach((c) => collect(c, depth + 1))
  })(root, 0)

  const sizes = new Map<string, { w: number; h: number }>()

  // 현재 보고 있는 마인드맵의 중심. Drill Down하면 선택한 노드가 중심이 된다
  let focus = root
  let selected: MindMapNode | null = null
  let level: number | null = DEFAULT_LEVEL
  let collapsed = new Set<string>()
  // 현재 노트까지 가는 길은 접히지 않게 해서, 현재 위치가 항상 보이게 한다
  const keepOpen = new Set(ancestorsOf(root, currentSlug))

  function applyLevel(lv: number) {
    level = lv
    collapsed = lv === 0 ? new Set() : collapsedForLevel(focus, lv)
    keepOpen.forEach((slug) => collapsed.delete(slug))
  }

  // 툴바: 단계별 펼치기, Drill Down / Drill Up
  const toolbar = document.createElement("div")
  toolbar.className = "mindmap-toolbar"
  toolbar.setAttribute("role", "group")
  toolbar.setAttribute("aria-label", "마인드맵 도구")
  const levelEls = new Map<number, HTMLButtonElement>()
  const makeButton = (label: string, title: string, onClick: () => void) => {
    const btn = document.createElement("button")
    btn.type = "button"
    btn.textContent = label
    btn.title = title
    btn.addEventListener("click", onClick)
    toolbar.appendChild(btn)
    return btn
  }
  for (const lv of LEVEL_BUTTONS) {
    levelEls.set(
      lv,
      makeButton(levelLabel(lv), lv === 0 ? "모든 가지 펼치기" : `${lv}단계까지 펼치기`, () => {
        applyLevel(lv)
        update()
      }),
    )
  }
  const divider = document.createElement("span")
  divider.className = "mindmap-divider"
  toolbar.appendChild(divider)
  const drillDownBtn = makeButton("Drill Down", "선택한 노드를 중심으로 보기", () => {
    if (selected) setFocus(selected)
  })
  const drillUpBtn = makeButton("Drill Up", "상위 마인드맵으로 돌아가기", () => {
    const parentSlug = ancestorsOf(root, focus.slug).pop()
    if (parentSlug) setFocus(nodes.get(parentSlug)!)
  })
  container.appendChild(toolbar)

  // 경로(breadcrumb): 중심 노드에서 현재 중심까지의 길. 누르면 그 단계의 마인드맵으로 돌아간다
  const crumbs = document.createElement("nav")
  crumbs.className = "mindmap-breadcrumb"
  crumbs.setAttribute("aria-label", "마인드맵 경로")
  container.appendChild(crumbs)

  let width = 0
  let height = 0

  // 화면에 전체가 들어오도록 맞춘다
  const fit = () => {
    const vw = viewport.clientWidth
    const vh = viewport.clientHeight
    if (!vw || !vh || !width || !height) return
    const scale = Math.min(MAX_FIT_SCALE, vw / width, vh / height)
    const tx = (vw - width * scale) / 2
    const ty = (vh - height * scale) / 2
    canvas.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`
  }

  // 중심이 바뀌면 노드 모양(중심 노드는 크게)이 달라지므로 크기를 다시 잰다
  function measureFocus() {
    ;(function walk(n: MindMapNode, depth: number) {
      const el = elements.get(n.slug)!
      setDepthClass(el, depth)
      el.hidden = false
      sizes.set(n.slug, { w: el.offsetWidth, h: el.offsetHeight })
      n.children.forEach((c) => walk(c, depth + 1))
    })(focus, 0)
  }

  function setFocus(node: MindMapNode) {
    focus = node
    selected = node
    measureFocus()
    applyLevel(DEFAULT_LEVEL)
    update()
  }

  function select(node: MindMapNode | null) {
    selected = node
    for (const [slug, el] of elements) el.classList.toggle("is-selected", slug === node?.slug)
    drillDownBtn.disabled = !selected || selected === focus || selected.children.length === 0
  }

  function renderBreadcrumb() {
    crumbs.replaceChildren()
    const path = [...ancestorsOf(root, focus.slug), focus.slug].map((s) => nodes.get(s)!)
    path.forEach((n, i) => {
      if (i > 0) {
        const sep = document.createElement("span")
        sep.className = "mindmap-crumb-sep"
        sep.textContent = "›"
        crumbs.appendChild(sep)
      }
      const isLast = i === path.length - 1
      const crumb = document.createElement(isLast ? "span" : "button")
      crumb.className = "mindmap-crumb"
      crumb.textContent = n.title
      if (isLast) {
        crumb.setAttribute("aria-current", "page")
      } else {
        ;(crumb as HTMLButtonElement).type = "button"
        crumb.addEventListener("click", () => setFocus(n))
      }
      crumbs.appendChild(crumb)
    })
    crumbs.hidden = path.length === 1
  }

  // 접힘 상태나 중심이 바뀔 때마다 배치를 다시 계산해 위치를 갱신한다
  function update() {
    const layout = computeLayout(focus, { size: (n) => sizes.get(n.slug)!, collapsed })
    const { minX, minY, maxX, maxY } = layout.bounds
    const ox = PADDING - minX
    const oy = PADDING - minY
    width = maxX - minX + PADDING * 2
    height = maxY - minY + PADDING * 2

    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    svg.setAttribute("width", `${width}`)
    svg.setAttribute("height", `${height}`)
    group.setAttribute("transform", `translate(${ox} ${oy})`)

    for (const [slug, el] of elements) {
      const box = layout.boxes.get(slug)
      const wasHidden = el.hidden
      el.hidden = !box
      if (!box) continue
      // 숨어 있다가 나타나는 노드는 이전 위치에서 날아오지 않고 제자리에 바로 놓는다
      placeWithoutTransition(el, wasHidden, box.x + ox, box.y + oy)
    }

    for (const [slug, btn] of toggles) {
      const box = layout.boxes.get(slug)
      // 중심 노드는 양쪽으로 뻗으므로 접기 버튼을 두지 않는다(단계 버튼으로 조절한다)
      const wasHidden = btn.hidden
      btn.hidden = !box || box.side === "center"
      if (!box || box.side === "center") continue
      const isCollapsed = collapsed.has(slug)
      // 버튼은 가지가 뻗는 쪽(바깥쪽) 끝에 둔다
      const size = 18
      const gap = 4
      const bx = box.side === "left" ? box.x - gap - size : box.x + box.w + gap
      placeWithoutTransition(btn, wasHidden, bx + ox, box.y + box.h / 2 - size / 2 + oy)
      btn.classList.toggle("is-collapsed", isCollapsed)
      // 접힌 상태에서는 숨은 하위 노드 개수를, 펼친 상태에서는 접기 기호를 보여준다
      btn.textContent = isCollapsed ? `${box.hiddenCount}` : "−"
      btn.setAttribute("aria-expanded", `${!isCollapsed}`)
      btn.setAttribute("aria-label", `${box.node.title} ${isCollapsed ? "펼치기" : "접기"}`)
    }

    group.replaceChildren()
    for (const link of layout.links) {
      const path = document.createElementNS(SVG_NS, "path")
      path.setAttribute("d", linkPath(link))
      path.setAttribute("class", `mindmap-link depth-${Math.min(link.child.depth, 4)}`)
      group.appendChild(path)
    }

    for (const [lv, btn] of levelEls) btn.classList.toggle("is-active", lv === level)
    drillUpBtn.disabled = focus === root
    select(selected && layout.boxes.has(selected.slug) ? selected : null)
    renderBreadcrumb()
    fit()
  }

  canvas.addEventListener("click", (e) => {
    const target = e.target as HTMLElement
    const toggle = target.closest<HTMLButtonElement>(".mindmap-toggle")
    if (toggle) {
      const slug = toggle.dataset.slug!
      if (collapsed.has(slug)) collapsed.delete(slug)
      else collapsed.add(slug)
      // 직접 접거나 펼치면 더 이상 어느 한 단계에 맞춘 상태가 아니다
      level = null
      update()
      return
    }
    const nodeEl = target.closest<HTMLElement>(".mindmap-node")
    if (!nodeEl) return
    // Ctrl/⌘/Shift 클릭은 브라우저 기본 동작(새 탭 등)에 맡기고, 일반 클릭은 선택으로 쓴다
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    e.stopPropagation()
    select(nodes.get(nodeEl.dataset.slug!) ?? null)
  })

  // 더블클릭으로도 Drill Down 할 수 있다
  canvas.addEventListener("dblclick", (e) => {
    const nodeEl = (e.target as HTMLElement).closest<HTMLElement>(".mindmap-node")
    const node = nodeEl && nodes.get(nodeEl.dataset.slug!)
    if (node && node !== focus && node.children.length > 0) setFocus(node)
  })

  measureFocus()
  applyLevel(DEFAULT_LEVEL)
  update()

  const observer = new ResizeObserver(fit)
  observer.observe(viewport)
  window.addCleanup(() => observer.disconnect())
}

document.addEventListener("nav", async () => {
  const container = document.querySelector<HTMLElement>(".mindmap")
  if (!container) return

  const currentSlug = document.body.dataset.slug as FullSlug
  const index = (await fetchData) as unknown as Record<string, IndexValue>
  const entries = Object.values(index).map((e) => ({
    slug: e.slug,
    title: e.title,
    content: e.content,
  }))
  render(container, buildMindMapTree(entries), currentSlug)
})
