import { FullSlug, resolveRelative } from "../../util/path"
import { ancestorsOf, buildMindMapTree, collapsedForLevel, MindMapNode } from "./tree"
import { Layout, computeLayout, linkPath } from "./layout"
import { Direction, neighbor } from "./nav"

const SVG_NS = "http://www.w3.org/2000/svg"
// 캔버스 가장자리 여백
const PADDING = 24
// 화면에 맞출 때의 확대 한도. 노트 수가 적을 때 글자가 지나치게 커지지 않게 한다
const MAX_FIT_SCALE = 1.25
// 사용자가 직접 확대·축소할 수 있는 범위
const MIN_SCALE = 0.15
const MAX_SCALE = 3
// 화면에 전체를 맞췄을 때 글자가 이 배율 이상으로 읽히는 가장 깊은 단계까지 자동으로 펼친다
const READABLE_FIT = 0.8
// 확대·축소에 따른 자동 단계 조절: 이 배율 이상으로 확대하면 한 단계 더 펼치고, 이 배율 이하로 축소하면 한 단계 접는다.
// 단계가 바뀔 때는 늘어난(줄어든) 내용만큼 배율을 되돌려, 같은 자리에서 자연스럽게 이어 보이게 한다
const ZOOM_IN_SCALE = 1.25
const ZOOM_OUT_SCALE = 0.5
const LEVEL_RESCALE = 0.7
// 버튼으로 확대·축소할 때의 배율
const ZOOM_STEP = 1.2
// 방향키로 옮긴 선택이 화면 가장자리에 이만큼 가까워지면 화면을 따라 옮긴다
const EDGE_MARGIN = 60

const ARROW_DIRECTIONS: Record<string, Direction> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
}

type IndexValue = { slug: string; title: string; content?: string }
type View = { tx: number; ty: number; scale: number }

function createNoteIcon() {
  const svg = document.createElementNS(SVG_NS, "svg")
  svg.setAttribute("viewBox", "0 0 12 12")
  svg.setAttribute("class", "mindmap-note-icon")
  svg.setAttribute("aria-label", "노트 미리보기")
  svg.setAttribute("role", "img")
  const frame = document.createElementNS(SVG_NS, "rect")
  frame.setAttribute("x", "1.5")
  frame.setAttribute("y", "1.5")
  frame.setAttribute("width", "9")
  frame.setAttribute("height", "9")
  frame.setAttribute("rx", "1.5")
  svg.appendChild(frame)
  for (const y of [4.5, 7]) {
    const line = document.createElementNS(SVG_NS, "line")
    line.setAttribute("x1", "3.5")
    line.setAttribute("x2", "8.5")
    line.setAttribute("y1", `${y}`)
    line.setAttribute("y2", `${y}`)
    svg.appendChild(line)
  }
  return svg
}

function createNodeElement(node: MindMapNode, depth: number, currentSlug: FullSlug) {
  // 노트가 없는 가상 폴더 노드는 링크 없이 이름만 보여준다
  const el = document.createElement(node.hasNote ? "a" : "span")
  el.className = `mindmap-node depth-${Math.min(depth, 4)}`
  el.dataset.slug = node.slug
  const label = document.createElement("span")
  label.className = "mindmap-label"
  label.textContent = node.title
  el.appendChild(label)
  if (node.hasNote) {
    ;(el as HTMLAnchorElement).href = resolveRelative(currentSlug, node.slug as FullSlug)
    el.classList.add("internal")
    // 호버 팝업은 마인드맵 자체 미리보기를 쓰므로 Quartz 기본 링크 팝업은 끈다
    el.dataset.noPopover = "true"
    // 본문이 있는 노트에만 미리보기 아이콘을 단다
    if (node.preview) el.appendChild(createNoteIcon())
  }
  if (node.slug === currentSlug) el.classList.add("is-current")
  return el
}

function treeDepth(node: MindMapNode): number {
  return node.children.length === 0 ? 0 : 1 + Math.max(...node.children.map(treeDepth))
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

function isInside(root: MindMapNode, slug: string): boolean {
  return root.slug === slug || root.children.some((child) => isInside(child, slug))
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function render(container: HTMLElement, root: MindMapNode, currentSlug: FullSlug) {
  container.replaceChildren()
  // 방향키·단축키를 받으려면 컨테이너가 포커스를 받을 수 있어야 한다
  container.tabIndex = 0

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

  // 노트 미리보기 팝업. 하나를 재사용한다
  const preview = document.createElement("div")
  preview.className = "mindmap-preview"
  preview.hidden = true
  const previewTitle = document.createElement("strong")
  const previewBody = document.createElement("p")
  preview.append(previewTitle, previewBody)
  container.appendChild(preview)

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

  // 현재 보고 있는 마인드맵의 중심. "이 가지만 보기"를 누르면 선택한 노드가 중심이 된다
  let focus = root
  let selected: MindMapNode | null = null
  // 자동 단계 조절 중이면 현재 단계, 가지를 직접 접고 펼친 뒤에는 null(확대·축소가 단계를 바꾸지 않는다)
  let level: number | null = null
  let collapsed = new Set<string>()
  let layout: Layout | null = null
  let offset = { x: 0, y: 0 }
  // 현재 노트까지 가는 길은 접히지 않게 해서, 현재 위치가 항상 보이게 한다
  const keepOpen = new Set(ancestorsOf(root, currentSlug))

  function collapsedAt(lv: number) {
    const set = collapsedForLevel(focus, lv)
    keepOpen.forEach((slug) => set.delete(slug))
    return set
  }

  function applyLevel(lv: number) {
    level = lv
    collapsed = collapsedAt(lv)
  }

  // 그 단계로 펼쳤을 때, 전체를 화면에 맞추면 어느 정도 크기로 보이는지
  function fitScaleAt(lv: number) {
    const { bounds } = computeLayout(focus, {
      size: (n) => sizes.get(n.slug)!,
      collapsed: collapsedAt(lv),
    })
    const w = bounds.maxX - bounds.minX + PADDING * 2
    const h = bounds.maxY - bounds.minY + PADDING * 2
    return Math.min(viewport.clientWidth / w, viewport.clientHeight / h)
  }

  // 화면 크기에 맞는 단계: 글자가 읽히는 크기로 전체가 들어오는 가장 깊은 단계
  function autoLevel() {
    if (!viewport.clientWidth || !viewport.clientHeight) return 2
    for (let lv = treeDepth(focus); lv > 1; lv--) {
      if (fitScaleAt(lv) >= READABLE_FIT) return lv
    }
    return 1
  }

  // ---- 화면 이동·확대 ------------------------------------------------------
  let width = 0
  let height = 0
  let view: View = { tx: 0, ty: 0, scale: 1 }
  // 사용자가 직접 화면을 옮기거나 확대했으면 창 크기가 바뀌어도 그 상태를 유지한다
  let userMoved = false

  const applyView = () => {
    canvas.style.transform = `translate(${view.tx}px, ${view.ty}px) scale(${view.scale})`
  }

  // 화면에 전체가 들어오도록 맞춘다
  const fit = () => {
    const vw = viewport.clientWidth
    const vh = viewport.clientHeight
    if (!vw || !vh || !width || !height) return
    const scale = Math.min(MAX_FIT_SCALE, vw / width, vh / height)
    view = { scale, tx: (vw - width * scale) / 2, ty: (vh - height * scale) / 2 }
    applyView()
  }

  const refitIfAuto = () => {
    if (!userMoved) fit()
  }

  // 드래그·휠처럼 연속으로 일어나는 조작에서는 전환 애니메이션을 꺼야 손에 붙는 느낌이 난다
  let interactingTimer = 0
  const interacting = () => {
    canvas.classList.add("is-interacting")
    window.clearTimeout(interactingTimer)
    interactingTimer = window.setTimeout(() => canvas.classList.remove("is-interacting"), 150)
  }

  // (cx, cy) 지점(뷰포트 기준)이 제자리에 머물도록 확대·축소한다
  function zoomAt(cx: number, cy: number, factor: number) {
    const scale = clamp(view.scale * factor, MIN_SCALE, MAX_SCALE)
    const ratio = scale / view.scale
    view = { scale, tx: cx - (cx - view.tx) * ratio, ty: cy - (cy - view.ty) * ratio }
    userMoved = true
    applyView()
    stepLevel(cx, cy, factor)
  }

  // 확대하면 더 자세히, 축소하면 더 간략히: 배율에 따라 펼친 단계를 한 칸씩 바꾼다
  // factor는 이번 조작의 방향이다: 1보다 크면 확대, 작으면 축소. 배율만 보면 보정으로 낮아진 배율에서
  // 확대해도 접히는 일이 생기므로, 펼치기는 확대 입력에서만 접기는 축소 입력에서만 일어난다.
  function stepLevel(cx: number, cy: number, factor: number) {
    if (level === null || !layout) return
    let next = level
    let scale = view.scale
    if (factor > 1 && view.scale >= ZOOM_IN_SCALE && level < treeDepth(focus)) {
      next = level + 1
      scale = view.scale * LEVEL_RESCALE
    } else if (factor < 1 && view.scale <= ZOOM_OUT_SCALE && level > 1) {
      next = level - 1
      scale = view.scale / LEVEL_RESCALE
    }
    if (next === level) return

    // 단계가 바뀌어도 (cx, cy)에서 가장 가까운 노드가 화면의 같은 자리에 머물게 한다
    const after = computeLayout(focus, {
      size: (n) => sizes.get(n.slug)!,
      collapsed: collapsedAt(next),
    })
    const centerOf = (
      box: { x: number; y: number; w: number; h: number },
      o = offset,
      v = view,
    ) => ({
      x: (box.x + box.w / 2 + o.x) * v.scale + v.tx,
      y: (box.y + box.h / 2 + o.y) * v.scale + v.ty,
    })
    let anchor: string | null = null
    let best = Infinity
    for (const [slug, box] of layout.boxes) {
      if (!after.boxes.has(slug)) continue
      const c = centerOf(box)
      const d = Math.hypot(c.x - cx, c.y - cy)
      if (d < best) {
        best = d
        anchor = slug
      }
    }
    const before = anchor ? centerOf(layout.boxes.get(anchor)!) : null

    // 남아 있는 노드가 새 좌표로 미끄러지면, 아래에서 맞추는 화면 보정과 어긋나 기준 노드가 잠깐 움직여 보인다.
    // 위치 전환을 끄고 한 번에 바꾼다.
    canvas.classList.add("is-relayout")
    applyLevel(next)
    update(false)
    const box = anchor ? layout?.boxes.get(anchor) : null
    if (box && before) {
      const moved = centerOf(box, offset, { ...view, scale, tx: 0, ty: 0 })
      view = { scale, tx: before.x - moved.x, ty: before.y - moved.y }
    } else {
      view = { ...view, scale }
    }
    applyView()
    void canvas.offsetWidth
    canvas.classList.remove("is-relayout")
  }

  function zoomAtCenter(factor: number) {
    zoomAt(viewport.clientWidth / 2, viewport.clientHeight / 2, factor)
  }

  // ---- 툴바 ---------------------------------------------------------------
  const toolbar = document.createElement("div")
  toolbar.className = "mindmap-toolbar"
  toolbar.setAttribute("role", "group")
  toolbar.setAttribute("aria-label", "마인드맵 도구")
  const makeButton = (label: string, title: string, onClick: () => void) => {
    const btn = document.createElement("button")
    btn.type = "button"
    btn.textContent = label
    btn.title = title
    btn.addEventListener("click", onClick)
    toolbar.appendChild(btn)
    return btn
  }
  makeButton("−", "축소 (-)", () => zoomAtCenter(1 / ZOOM_STEP))
  makeButton("+", "확대 (+)", () => zoomAtCenter(ZOOM_STEP))
  makeButton("화면 맞춤", "화면에 맞는 크기와 단계로 되돌립니다 (0)", () => fitToScreen())
  // 가지를 좁혀 볼 때만 필요한 버튼은 해당될 때만 나타난다
  const drillDownBtn = makeButton(
    "이 가지만 보기",
    "선택한 노드와 그 하위만 크게 봅니다 (더블클릭)",
    () => {
      if (selected) setFocus(selected)
    },
  )
  const drillUpBtn = makeButton("‹ 상위 가지", "한 단계 위의 가지로 돌아갑니다", () => {
    const parentSlug = ancestorsOf(root, focus.slug).pop()
    if (parentSlug) setFocus(nodes.get(parentSlug)!)
  })
  drillDownBtn.hidden = true
  drillUpBtn.hidden = true
  // 도구 모음과 경로는 한 오버레이에 세로로 쌓는다. 좁은 화면에서 도구 모음이 여러 줄이 되어도
  // 경로가 그 아래로 밀려나 서로 겹치지 않는다.
  const overlay = document.createElement("div")
  overlay.className = "mindmap-overlay"
  overlay.appendChild(toolbar)
  container.appendChild(overlay)

  // 경로(breadcrumb): 중심 노드에서 현재 중심까지의 길. 누르면 그 단계의 마인드맵으로 돌아간다
  const crumbs = document.createElement("nav")
  crumbs.className = "mindmap-breadcrumb"
  crumbs.setAttribute("aria-label", "마인드맵 경로")
  overlay.appendChild(crumbs)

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
    applyLevel(autoLevel())
    update(true)
    choose(node)
  }

  // 화면에 맞는 단계로 다시 정하고, 전체가 보이도록 크기와 위치를 맞춘다
  function fitToScreen() {
    applyLevel(autoLevel())
    update(true)
  }

  // 사용자가 노드를 골랐을 때만 읽기 패널에 알린다. update()가 선택 표시를 다시 맞추는 것과 구분한다
  function choose(node: MindMapNode, initial = false, hash = "") {
    select(node)
    if (!node.hasNote) return
    const href = (elements.get(node.slug) as HTMLAnchorElement).href
    document.dispatchEvent(
      new CustomEvent("mindmap:select", {
        detail: { slug: node.slug, href, title: node.title, initial, hash },
      }),
    )
  }

  function select(node: MindMapNode | null) {
    selected = node
    for (const [slug, el] of elements) el.classList.toggle("is-selected", slug === node?.slug)
    drillDownBtn.hidden = !selected || selected === focus || selected.children.length === 0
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

  // 접힘 상태나 중심이 바뀔 때마다 배치를 다시 계산해 위치를 갱신한다.
  // refit이 true면 화면 맞춤도 다시 한다(단계·중심이 바뀔 때). 개별 접기·펴기에서는 보던 화면을 유지한다.
  function update(refit: boolean) {
    layout = computeLayout(focus, { size: (n) => sizes.get(n.slug)!, collapsed })
    const { minX, minY, maxX, maxY } = layout.bounds
    const ox = PADDING - minX
    const oy = PADDING - minY
    offset = { x: ox, y: oy }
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
      const wasHidden = btn.hidden
      // 중심 노드는 양쪽으로 뻗으므로 접기 버튼을 두지 않는다(단계 버튼으로 조절한다)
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

    drillUpBtn.hidden = focus === root
    select(selected && layout.boxes.has(selected.slug) ? selected : null)
    renderBreadcrumb()
    hidePreview()
    if (refit) {
      userMoved = false
      fit()
    } else {
      refitIfAuto()
    }
  }

  function toggleCollapse(node: MindMapNode) {
    if (node.children.length === 0 || node === focus) return
    if (collapsed.has(node.slug)) collapsed.delete(node.slug)
    else collapsed.add(node.slug)
    // 직접 접거나 펼치면 더 이상 어느 한 단계에 맞춘 상태가 아니다
    level = null
    update(false)
  }

  // 선택한 노드가 화면 밖이거나 가장자리에 붙어 있으면 화면을 옮겨 보이게 한다
  function ensureVisible(slug: string) {
    const box = layout?.boxes.get(slug)
    if (!box) return
    const left = (box.x + offset.x) * view.scale + view.tx
    const top = (box.y + offset.y) * view.scale + view.ty
    const right = left + box.w * view.scale
    const bottom = top + box.h * view.scale
    const vw = viewport.clientWidth
    const vh = viewport.clientHeight
    let dx = 0
    let dy = 0
    if (left < EDGE_MARGIN) dx = EDGE_MARGIN - left
    else if (right > vw - EDGE_MARGIN) dx = vw - EDGE_MARGIN - right
    if (top < EDGE_MARGIN) dy = EDGE_MARGIN - top
    else if (bottom > vh - EDGE_MARGIN) dy = vh - EDGE_MARGIN - bottom
    if (dx || dy) {
      view = { ...view, tx: view.tx + dx, ty: view.ty + dy }
      userMoved = true
      applyView()
    }
  }

  // ---- 노트 미리보기 ----------------------------------------------------------
  function showPreview(iconEl: Element) {
    const nodeEl = iconEl.closest<HTMLElement>(".mindmap-node")
    const node = nodeEl && nodes.get(nodeEl.dataset.slug!)
    if (!node || !node.preview) return
    previewTitle.textContent = node.title
    previewBody.textContent = node.preview
    preview.hidden = false
    const c = container.getBoundingClientRect()
    const r = iconEl.getBoundingClientRect()
    // 아이콘 아래에 두되, 컨테이너 밖으로 나가지 않게 가장자리를 맞춘다
    const left = clamp(r.left - c.left, 8, Math.max(8, c.width - preview.offsetWidth - 8))
    const top = Math.min(r.bottom - c.top + 6, Math.max(8, c.height - preview.offsetHeight - 8))
    preview.style.left = `${left}px`
    preview.style.top = `${top}px`
  }

  function hidePreview() {
    preview.hidden = true
  }

  // 마우스는 아이콘에 올리면 보이고, 터치는 호버가 없으므로 아이콘을 탭하면 보인다
  let lastPointerType = "mouse"
  canvas.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse") return
    const icon = (e.target as Element).closest(".mindmap-note-icon")
    if (icon) showPreview(icon)
  })
  canvas.addEventListener("pointerout", (e) => {
    if (e.pointerType !== "mouse") return
    if ((e.target as Element).closest(".mindmap-note-icon")) hidePreview()
  })

  // ---- 클릭·더블클릭 ----------------------------------------------------------
  canvas.addEventListener("click", (e) => {
    const target = e.target as HTMLElement
    const toggle = target.closest<HTMLButtonElement>(".mindmap-toggle")
    if (toggle) {
      toggleCollapse(nodes.get(toggle.dataset.slug!)!)
      return
    }
    const nodeEl = target.closest<HTMLElement>(".mindmap-node")
    if (!nodeEl) return
    // Ctrl/⌘/Shift 클릭은 브라우저 기본 동작(새 탭 등)에 맡기고, 일반 클릭은 선택으로 쓴다.
    // Quartz SPA 라우터는 Shift·Alt 클릭을 가로채 현재 탭에서 이동시키므로 전파만 끊는다.
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) {
      e.stopPropagation()
      return
    }
    e.preventDefault()
    e.stopPropagation()
    const node = nodes.get(nodeEl.dataset.slug!) ?? null
    if (node) choose(node)
    container.focus({ preventScroll: true })
    const icon = target.closest(".mindmap-note-icon")
    if (icon && lastPointerType !== "mouse") {
      // 터치에서는 같은 아이콘을 다시 탭하면 미리보기를 닫는다
      if (preview.hidden || previewTitle.textContent !== node?.title) showPreview(icon)
      else hidePreview()
    } else {
      hidePreview()
    }
  })

  // 노드를 더블클릭하면 그 가지만 크게 본다
  canvas.addEventListener("dblclick", (e) => {
    const nodeEl = (e.target as HTMLElement).closest<HTMLElement>(".mindmap-node")
    const node = nodeEl && nodes.get(nodeEl.dataset.slug!)
    if (node && node !== focus && node.children.length > 0) setFocus(node)
  })

  // ---- 드래그 이동·핀치 확대 ----------------------------------------------------
  const pointers = new Map<number, { x: number; y: number }>()
  let pinchDistance = 0

  viewport.addEventListener("pointerdown", (e) => {
    lastPointerType = e.pointerType
    // 노드나 버튼 위에서 시작한 조작은 화면 이동이 아니라 클릭으로 처리한다
    if ((e.target as HTMLElement).closest(".mindmap-node, .mindmap-toggle")) return
    if (e.pointerType === "mouse" && e.button !== 0) return
    viewport.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()]
      pinchDistance = Math.hypot(a.x - b.x, a.y - b.y)
    }
    hidePreview()
  })

  viewport.addEventListener("pointermove", (e) => {
    const prev = pointers.get(e.pointerId)
    if (!prev) return
    const next = { x: e.clientX, y: e.clientY }
    pointers.set(e.pointerId, next)
    interacting()
    if (pointers.size === 1) {
      view = { ...view, tx: view.tx + next.x - prev.x, ty: view.ty + next.y - prev.y }
      userMoved = true
      applyView()
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()]
      const distance = Math.hypot(a.x - b.x, a.y - b.y)
      if (pinchDistance > 0) {
        const rect = viewport.getBoundingClientRect()
        zoomAt((a.x + b.x) / 2 - rect.left, (a.y + b.y) / 2 - rect.top, distance / pinchDistance)
      }
      pinchDistance = distance
    }
  })

  const releasePointer = (e: PointerEvent) => {
    pointers.delete(e.pointerId)
    pinchDistance = 0
  }
  viewport.addEventListener("pointerup", releasePointer)
  viewport.addEventListener("pointercancel", releasePointer)

  // 휠(트랙패드 핀치 포함)로 확대·축소. 마인드맵 위에서는 페이지 스크롤 대신 확대·축소로 쓴다
  viewport.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault()
      interacting()
      const rect = viewport.getBoundingClientRect()
      zoomAt(e.clientX - rect.left, e.clientY - rect.top, Math.exp(-e.deltaY * 0.0015))
    },
    { passive: false },
  )

  // ---- 키보드 -----------------------------------------------------------------
  container.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    // 툴바 버튼에서 Enter·Space를 눌렀을 때 버튼 기본 동작을 가로채지 않는다
    if ((e.target as HTMLElement).closest("button")) return

    const dir = ARROW_DIRECTIONS[e.key]
    if (dir) {
      e.preventDefault()
      // 아직 선택이 없으면 중심 노드부터 시작한다
      const from = selected ?? focus
      if (!selected) {
        choose(from)
        return
      }
      const next = layout && neighbor(layout, from.slug, dir)
      if (next) {
        choose(nodes.get(next)!)
        ensureVisible(next)
        // Tab으로 다른 노드에 포커스가 가 있어도 Enter가 방금 선택한 노드를 열도록 포커스를 컨테이너로 옮긴다
        if (document.activeElement !== container) container.focus({ preventScroll: true })
      }
      return
    }

    switch (e.key) {
      case "/":
        // Quartz 검색도 "/"로 열리므로, 마인드맵에 포커스가 있을 때는 접기·펴기에만 쓴다
        e.preventDefault()
        e.stopPropagation()
        if (selected) toggleCollapse(selected)
        break
      case "Enter": {
        // 노트 열기 (링크가 있는 노드만). Tab으로 포커스한 노드가 있으면 선택된 노드보다 우선한다
        const focused = (e.target as HTMLElement).closest<HTMLElement>(".mindmap-node")
        const slug = focused?.dataset.slug ?? selected?.slug
        const el = slug ? elements.get(slug) : null
        if (el instanceof HTMLAnchorElement) {
          e.preventDefault()
          window.spaNavigate(new URL(el.href, window.location.toString()))
        }
        break
      }
      case "Escape":
        hidePreview()
        break
      case "+":
      case "=":
        e.preventDefault()
        zoomAtCenter(ZOOM_STEP)
        break
      case "-":
        e.preventDefault()
        zoomAtCenter(1 / ZOOM_STEP)
        break
      case "0":
        e.preventDefault()
        fitToScreen()
        break
    }
  })

  // 읽기 패널 안의 링크를 눌렀을 때: 그 노트의 노드로 이동해 선택한다
  const pathToSlug = new Map<string, string>()
  const normalizePath = (path: string) => decodeURIComponent(path).replace(/\/+$/, "")
  for (const [slug, el] of elements) {
    if (el instanceof HTMLAnchorElement) pathToSlug.set(normalizePath(el.pathname), slug)
  }

  function reveal(node: MindMapNode, hash: string) {
    // 선택하려는 노드가 현재 중심의 가지 밖이면 전체 마인드맵으로 돌아간다
    if (!layout?.boxes.has(node.slug) && !isInside(focus, node.slug)) {
      focus = root
      measureFocus()
    }
    // 접힌 조상은 펼쳐서 노드가 보이게 한다
    for (const slug of ancestorsOf(root, node.slug)) collapsed.delete(slug)
    level = null
    update(false)
    // 노드를 찾는 데는 경로만 쓰지만, 링크가 가리킨 제목(#fragment)은 패널까지 전해야 한다
    choose(node, false, hash)
    ensureVisible(node.slug)
  }

  const onOpen = (e: Event) => {
    const href = (e as CustomEvent<{ href: string }>).detail.href
    const url = new URL(href)
    const slug = pathToSlug.get(normalizePath(url.pathname))
    const node = slug ? nodes.get(slug) : null
    if (node) reveal(node, url.hash)
    else window.spaNavigate(url)
  }
  document.addEventListener("reading-panel:open", onOpen)
  window.addCleanup(() => document.removeEventListener("reading-panel:open", onOpen))

  measureFocus()
  applyLevel(autoLevel())
  update(true)
  // 지금 보고 있는 노트를 처음부터 선택해 읽기 패널에 열어 둔다
  const initial = nodes.get(currentSlug)
  if (initial) {
    // 처음에는 맞춤 보기가 전체를 화면에 넣으므로, 화면을 따로 옮기면 오히려 한쪽으로 밀린다
    // 주소에 #제목이 있으면 그 제목으로 이동하도록 함께 전달한다
    choose(initial, true, window.location.hash)
  }

  // 창 크기나 브라우저 배율이 바뀌면, 직접 옮기지 않은 경우에 한해 화면에 맞는 단계로 다시 맞춘다
  const observer = new ResizeObserver(() => {
    if (!userMoved && level !== null) {
      const lv = autoLevel()
      if (lv !== level) {
        applyLevel(lv)
        update(true)
        return
      }
    }
    refitIfAuto()
  })
  observer.observe(viewport)
  window.addCleanup(() => observer.disconnect())
}

document.addEventListener("nav", async () => {
  const container = document.querySelector<HTMLElement>(".mindmap")
  if (!container) return

  const currentSlug = document.body.dataset.slug as FullSlug
  // 인덱스를 기다리는 동안 다른 노트로 이동하면 이 초기화는 더 이상 쓸모가 없다.
  // 대기하기 전에 취소 처리를 등록해, 늦게 끝난 초기화가 리스너를 중복 등록하지 못하게 한다.
  let cancelled = false
  window.addCleanup(() => {
    cancelled = true
  })
  const index = (await fetchData) as unknown as Record<string, IndexValue>
  if (cancelled) return
  const entries = Object.values(index).map((e) => ({
    slug: e.slug,
    title: e.title,
    content: e.content,
  }))
  render(container, buildMindMapTree(entries), currentSlug)
})
