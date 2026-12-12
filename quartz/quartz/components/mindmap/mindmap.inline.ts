import { FullSlug, resolveRelative } from "../../util/path"
import { buildMindMapTree, MindMapNode } from "./tree"
import { computeLayout, linkPath } from "./layout"

const SVG_NS = "http://www.w3.org/2000/svg"
// 캔버스 가장자리 여백
const PADDING = 24
// 화면에 맞출 때의 확대 한도. 노트 수가 적을 때 글자가 지나치게 커지지 않게 한다
const MAX_FIT_SCALE = 1.25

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

  // 노드 크기는 글자 길이에 달라지므로, 먼저 모든 노드를 그려서 실제 크기를 잰다.
  // 접힌 가지의 노드도 이후 펼침에서 쓰므로 한 번에 만들어 둔다.
  const elements = new Map<string, HTMLElement>()
  const depths = new Map<string, number>()
  ;(function collect(n: MindMapNode, depth: number) {
    const el = createNodeElement(n, depth, currentSlug)
    elements.set(n.slug, el)
    depths.set(n.slug, depth)
    canvas.appendChild(el)
    n.children.forEach((c) => collect(c, depth + 1))
  })(root, 0)

  const sizes = new Map<string, { w: number; h: number }>()
  for (const [slug, el] of elements) sizes.set(slug, { w: el.offsetWidth, h: el.offsetHeight })

  const layout = computeLayout(root, { size: (n) => sizes.get(n.slug)! })
  const { minX, minY, maxX, maxY } = layout.bounds
  const ox = PADDING - minX
  const oy = PADDING - minY
  const width = maxX - minX + PADDING * 2
  const height = maxY - minY + PADDING * 2

  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`
  svg.setAttribute("width", `${width}`)
  svg.setAttribute("height", `${height}`)
  group.setAttribute("transform", `translate(${ox} ${oy})`)

  for (const box of layout.boxes.values()) {
    const el = elements.get(box.node.slug)!
    el.style.left = `${box.x + ox}px`
    el.style.top = `${box.y + oy}px`
  }

  for (const link of layout.links) {
    const path = document.createElementNS(SVG_NS, "path")
    path.setAttribute("d", linkPath(link))
    path.setAttribute("class", `mindmap-link depth-${Math.min(link.child.depth, 4)}`)
    group.appendChild(path)
  }

  // 화면에 전체가 들어오도록 맞춘다
  const fit = () => {
    const vw = viewport.clientWidth
    const vh = viewport.clientHeight
    if (!vw || !vh) return
    const scale = Math.min(MAX_FIT_SCALE, vw / width, vh / height)
    const tx = (vw - width * scale) / 2
    const ty = (vh - height * scale) / 2
    canvas.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`
  }
  fit()

  const observer = new ResizeObserver(fit)
  observer.observe(viewport)
  window.addCleanup(() => observer.disconnect())

  return { layout, elements }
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
