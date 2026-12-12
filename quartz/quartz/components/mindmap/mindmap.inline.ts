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
  ;(function collect(n: MindMapNode, depth: number) {
    const el = createNodeElement(n, depth, currentSlug)
    elements.set(n.slug, el)
    canvas.appendChild(el)
    // 중심 노드는 양쪽으로 뻗으므로 접기 버튼을 두지 않는다(단계 버튼으로 조절한다)
    if (depth > 0 && n.children.length > 0) {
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
  for (const [slug, el] of elements) sizes.set(slug, { w: el.offsetWidth, h: el.offsetHeight })

  // 현재 노트까지 가는 길은 접히지 않게 해서, 현재 위치가 항상 보이게 한다
  const keepOpen = new Set(ancestorsOf(root, currentSlug))
  let level: number | null = DEFAULT_LEVEL
  let collapsed = collapsedForLevel(root, DEFAULT_LEVEL)
  keepOpen.forEach((slug) => collapsed.delete(slug))

  // 툴바: 단계별 펼치기
  const toolbar = document.createElement("div")
  toolbar.className = "mindmap-toolbar"
  toolbar.setAttribute("role", "group")
  toolbar.setAttribute("aria-label", "펼칠 단계")
  const levelEls = new Map<number, HTMLButtonElement>()
  for (const lv of LEVEL_BUTTONS) {
    const btn = document.createElement("button")
    btn.type = "button"
    btn.textContent = levelLabel(lv)
    btn.title = lv === 0 ? "모든 가지 펼치기" : `${lv}단계까지 펼치기`
    btn.addEventListener("click", () => {
      level = lv
      collapsed = lv === 0 ? new Set() : collapsedForLevel(root, lv)
      keepOpen.forEach((slug) => collapsed.delete(slug))
      update()
    })
    levelEls.set(lv, btn)
    toolbar.appendChild(btn)
  }
  container.appendChild(toolbar)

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

  // 접힘 상태가 바뀔 때마다 배치를 다시 계산해 위치를 갱신한다
  function update() {
    const layout = computeLayout(root, { size: (n) => sizes.get(n.slug)!, collapsed })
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
      el.hidden = !box
      if (!box) continue
      el.style.left = `${box.x + ox}px`
      el.style.top = `${box.y + oy}px`
    }

    for (const [slug, btn] of toggles) {
      const box = layout.boxes.get(slug)
      btn.hidden = !box
      if (!box) continue
      const isCollapsed = collapsed.has(slug)
      // 버튼은 가지가 뻗는 쪽(바깥쪽) 끝에 둔다
      const size = 18
      const gap = 4
      const bx = box.side === "left" ? box.x - gap - size : box.x + box.w + gap
      btn.style.left = `${bx + ox}px`
      btn.style.top = `${box.y + box.h / 2 - size / 2 + oy}px`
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
    fit()
  }

  canvas.addEventListener("click", (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>(".mindmap-toggle")
    if (!btn) return
    const slug = btn.dataset.slug!
    if (collapsed.has(slug)) collapsed.delete(slug)
    else collapsed.add(slug)
    // 직접 접거나 펼치면 더 이상 어느 한 단계에 맞춘 상태가 아니다
    level = null
    update()
  })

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
