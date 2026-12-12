import { MindMapNode } from "./tree"

// 마인드맵 배치 계산. 중심 노드를 가운데 두고 가지가 좌우로 뻗는 Map 구조다.
// DOM에 의존하지 않도록 노드 크기는 호출하는 쪽이 `size`로 알려준다(실제 화면에서는 측정값,
// 테스트에서는 고정값).

export type Side = "left" | "right" | "center"

export interface Box {
  node: MindMapNode
  /** 왼쪽 위 모서리 좌표. 중심 노드의 중심이 (0, 0)이 되도록 계산한다 */
  x: number
  y: number
  w: number
  h: number
  depth: number
  side: Side
  /** 접힘 때문에 숨겨진 하위 노드의 총 개수 (접히지 않았으면 0) */
  hiddenCount: number
  /** 접기 대상이 되는 자식이 있는지 */
  hasChildren: boolean
}

export interface Link {
  parent: Box
  child: Box
  /** 부모의 같은 쪽 자식들 중 몇 번째인지 / 총 몇 개인지. 연결선 출발점을 나누는 데 쓴다 */
  index: number
  count: number
}

export interface LayoutOptions {
  size: (node: MindMapNode) => { w: number; h: number }
  collapsed?: ReadonlySet<string>
  /** 부모와 자식 사이 가로 간격 */
  levelGap?: number
  /** 형제 사이 세로 간격 */
  siblingGap?: number
}

export interface Layout {
  boxes: Map<string, Box>
  links: Link[]
  bounds: { minX: number; minY: number; maxX: number; maxY: number }
}

const DEFAULT_LEVEL_GAP = 56
const DEFAULT_SIBLING_GAP = 10

export function countDescendants(node: MindMapNode): number {
  return node.children.reduce((sum, c) => sum + 1 + countDescendants(c), 0)
}

export function computeLayout(root: MindMapNode, opts: LayoutOptions): Layout {
  const levelGap = opts.levelGap ?? DEFAULT_LEVEL_GAP
  const siblingGap = opts.siblingGap ?? DEFAULT_SIBLING_GAP
  const collapsed = opts.collapsed ?? new Set<string>()

  const visibleChildren = (n: MindMapNode) => (collapsed.has(n.slug) ? [] : n.children)

  // 서브트리가 차지하는 세로 길이. 자식이 있으면 자식들을 쌓은 높이와 자기 높이 중 큰 값이다.
  const heights = new Map<MindMapNode, number>()
  function subtreeHeight(n: MindMapNode): number {
    const cached = heights.get(n)
    if (cached !== undefined) return cached
    const kids = visibleChildren(n)
    const own = opts.size(n).h
    const stacked = kids.reduce((s, c) => s + subtreeHeight(c), 0) + siblingGap * (kids.length - 1)
    const result = kids.length === 0 ? own : Math.max(own, stacked)
    heights.set(n, result)
    return result
  }

  const boxes = new Map<string, Box>()
  const links: Link[] = []

  function place(
    n: MindMapNode,
    parent: Box | null,
    side: Side,
    depth: number,
    edgeX: number,
    centerY: number,
  ): Box {
    const { w, h } = opts.size(n)
    // side가 right면 edgeX는 노드의 왼쪽 변, left면 오른쪽 변이다
    const x = side === "left" ? edgeX - w : side === "right" ? edgeX : -w / 2
    const box: Box = {
      node: n,
      x,
      y: centerY - h / 2,
      w,
      h,
      depth,
      side,
      hiddenCount: collapsed.has(n.slug) ? countDescendants(n) : 0,
      hasChildren: n.children.length > 0,
    }
    boxes.set(n.slug, box)
    if (parent) {
      links.push({ parent, child: box, index: 0, count: 1 })
    }
    layoutChildren(box, visibleChildren(n), side, centerY)
    return box
  }

  // 자식들을 세로로 쌓고 그 묶음의 중앙을 부모 높이에 맞춘다
  function layoutChildren(box: Box, kids: MindMapNode[], side: Side, centerY: number) {
    if (kids.length === 0 || side === "center") return
    const total = kids.reduce((s, c) => s + subtreeHeight(c), 0) + siblingGap * (kids.length - 1)
    const edgeX = side === "right" ? box.x + box.w + levelGap : box.x - levelGap
    let top = centerY - total / 2
    kids.forEach((kid, i) => {
      const hgt = subtreeHeight(kid)
      const child = place(kid, box, side, box.depth + 1, edgeX, top + hgt / 2)
      const link = links[links.findIndex((l) => l.child === child)]
      link.index = i
      link.count = kids.length
      top += hgt + siblingGap
    })
  }

  const rootSize = opts.size(root)
  const rootBox: Box = {
    node: root,
    x: -rootSize.w / 2,
    y: -rootSize.h / 2,
    w: rootSize.w,
    h: rootSize.h,
    depth: 0,
    side: "center",
    hiddenCount: collapsed.has(root.slug) ? countDescendants(root) : 0,
    hasChildren: root.children.length > 0,
  }
  boxes.set(root.slug, rootBox)

  // 형제 순서를 유지한 채 앞쪽은 오른쪽, 뒤쪽은 왼쪽에 둔다. 양쪽 높이 합이 비슷해지는 지점에서 끊는다
  const rootKids = visibleChildren(root)
  const totalH = rootKids.reduce((s, c) => s + subtreeHeight(c), 0)
  let acc = 0
  let split = rootKids.length
  for (let i = 0; i < rootKids.length; i++) {
    const hgt = subtreeHeight(rootKids[i])
    if (acc + hgt / 2 >= totalH / 2) {
      split = i
      break
    }
    acc += hgt
  }
  // 오른쪽에는 항상 하나 이상 두고, 자식이 둘 이상이면 왼쪽에도 하나 이상 둔다
  split = Math.max(split, 1)
  if (rootKids.length >= 2) split = Math.min(split, rootKids.length - 1)
  const groups: [Side, MindMapNode[]][] = [
    ["right", rootKids.slice(0, split)],
    ["left", rootKids.slice(split)],
  ]
  for (const [side, kids] of groups) {
    if (kids.length === 0) continue
    const edgeX = side === "right" ? rootBox.x + rootBox.w + levelGap : rootBox.x - levelGap
    const groupH = kids.reduce((s, c) => s + subtreeHeight(c), 0) + siblingGap * (kids.length - 1)
    let top = -groupH / 2
    kids.forEach((kid, i) => {
      const hgt = subtreeHeight(kid)
      const child = place(kid, rootBox, side, 1, edgeX, top + hgt / 2)
      const link = links[links.findIndex((l) => l.child === child)]
      link.index = i
      link.count = kids.length
      top += hgt + siblingGap
    })
  }

  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const b of boxes.values()) {
    minX = Math.min(minX, b.x)
    minY = Math.min(minY, b.y)
    maxX = Math.max(maxX, b.x + b.w)
    maxY = Math.max(maxY, b.y + b.h)
  }
  return { boxes, links, bounds: { minX, minY, maxX, maxY } }
}

/**
 * 부모에서 자식으로 가는 곡선 경로(SVG path)를 만든다.
 * 같은 부모에서 나가는 선이 한 점에서 겹치지 않도록, 출발점을 부모 변을 따라 나눠 잡는다.
 */
export function linkPath(link: Link): string {
  const { parent, child, index, count } = link
  const fromRight = child.side === "right"
  const spread = Math.min(parent.h * 0.7, count * 6)
  const offset = count === 1 ? 0 : ((index + 0.5) / count - 0.5) * spread
  const x1 = fromRight ? parent.x + parent.w : parent.x
  const y1 = parent.y + parent.h / 2 + offset
  const x2 = fromRight ? child.x : child.x + child.w
  const y2 = child.y + child.h / 2
  const mid = (x1 + x2) / 2
  return `M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`
}
