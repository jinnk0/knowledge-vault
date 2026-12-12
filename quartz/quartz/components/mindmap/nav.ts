import { Layout } from "./layout"

// 방향키로 선택을 옮길 때 다음에 선택할 노드를 고른다. 화면에 보이는(접히지 않은) 노드만 대상이다.
// DOM과 무관한 순수 함수로 두어 배치 결과만으로 테스트할 수 있게 한다.

export type Direction = "left" | "right" | "up" | "down"

export function neighbor(layout: Layout, slug: string, dir: Direction): string | null {
  const box = layout.boxes.get(slug)
  if (!box) return null

  const parentOf = new Map<string, string>()
  const kidsOf = new Map<string, string[]>()
  for (const link of layout.links) {
    const parent = link.parent.node.slug
    const child = link.child.node.slug
    parentOf.set(child, parent)
    kidsOf.set(parent, [...(kidsOf.get(parent) ?? []), child])
  }
  const byY = (a: string, b: string) => layout.boxes.get(a)!.y - layout.boxes.get(b)!.y

  if (dir === "left" || dir === "right") {
    const kids = (kidsOf.get(slug) ?? []).sort(byY)
    if (box.side === "center") {
      // 중심 노드에서는 누른 방향에 있는 가지로 들어간다
      const side = dir
      return kids.find((k) => layout.boxes.get(k)!.side === side) ?? null
    }
    // 가지가 뻗는 쪽으로 가면 자식, 반대쪽으로 가면 부모
    const outward = box.side === "right" ? "right" : "left"
    return dir === outward ? (kids[0] ?? null) : (parentOf.get(slug) ?? null)
  }

  if (box.side === "center") return null
  // 같은 쪽·같은 깊이의 열에서 위아래 이웃을 찾는다
  const column = [...layout.boxes.values()]
    .filter((b) => b.side === box.side && b.depth === box.depth)
    .map((b) => b.node.slug)
    .sort(byY)
  const i = column.indexOf(slug)
  const next = dir === "up" ? column[i - 1] : column[i + 1]
  return next ?? null
}
