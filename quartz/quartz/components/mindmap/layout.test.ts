import test, { describe } from "node:test"
import assert from "node:assert"
import { computeLayout, linkPath, countDescendants } from "./layout"
import { MindMapNode } from "./tree"

const n = (slug: string, children: MindMapNode[] = []): MindMapNode => ({
  slug,
  title: slug,
  hasNote: true,
  preview: "",
  children,
})

const size = () => ({ w: 100, h: 20 })

const tree = n("index", [
  n("a", [n("a1"), n("a2"), n("a3")]),
  n("b", [n("b1"), n("b2")]),
  n("c"),
  n("d", [n("d1")]),
])

describe("computeLayout", () => {
  test("중심 노드의 중심이 (0, 0)이다", () => {
    const { boxes } = computeLayout(tree, { size })
    const root = boxes.get("index")!
    assert.strictEqual(root.x + root.w / 2, 0)
    assert.strictEqual(root.y + root.h / 2, 0)
    assert.strictEqual(root.side, "center")
  })

  test("가지가 좌우로 나뉘고 순서가 유지된다", () => {
    const { boxes } = computeLayout(tree, { size })
    const sides = ["a", "b", "c", "d"].map((s) => boxes.get(s)!.side)
    assert.ok(sides.includes("left") && sides.includes("right"))
    // 앞쪽이 오른쪽, 뒤쪽이 왼쪽 (오른쪽 -> 왼쪽 순으로만 바뀐다)
    assert.deepStrictEqual(
      sides,
      [...sides].sort((x, y) => (x === y ? 0 : x === "right" ? -1 : 1)),
    )
  })

  test("오른쪽 자식은 부모보다 오른쪽에, 왼쪽 자식은 왼쪽에 있다", () => {
    const { boxes } = computeLayout(tree, { size })
    for (const b of boxes.values()) {
      if (b.node.slug === "index") continue
      const parentSlug = [...boxes.values()].find((p) => p.node.children.includes(b.node))!.node
        .slug
      const p = boxes.get(parentSlug)!
      if (b.side === "right") assert.ok(b.x > p.x + p.w)
      else assert.ok(b.x + b.w < p.x)
    }
  })

  test("같은 쪽 형제 노드끼리 세로로 겹치지 않는다", () => {
    const { boxes } = computeLayout(tree, { size })
    const byColumn = new Map<string, { y: number; h: number }[]>()
    for (const b of boxes.values()) {
      const key = `${b.side}-${b.depth}`
      byColumn.set(key, [...(byColumn.get(key) ?? []), { y: b.y, h: b.h }])
    }
    for (const col of byColumn.values()) {
      col.sort((p, q) => p.y - q.y)
      for (let i = 1; i < col.length; i++) assert.ok(col[i].y >= col[i - 1].y + col[i - 1].h)
    }
  })

  test("접힌 노드의 자식은 배치되지 않고 숨은 개수가 계산된다", () => {
    const { boxes } = computeLayout(tree, { size, collapsed: new Set(["a"]) })
    assert.ok(!boxes.has("a1"))
    assert.strictEqual(boxes.get("a")!.hiddenCount, 3)
    assert.strictEqual(boxes.get("b")!.hiddenCount, 0)
  })

  test("자식이 하나뿐이어도 가지가 한쪽으로 몰리지 않는다", () => {
    const { boxes } = computeLayout(n("index", [n("only")]), { size })
    assert.strictEqual(boxes.get("only")!.side, "right")
  })

  test("부모는 자식 묶음의 세로 중앙에 놓인다", () => {
    const { boxes } = computeLayout(n("index", [n("p", [n("x"), n("y"), n("z")])]), { size })
    const p = boxes.get("p")!
    const ys = ["x", "y", "z"].map((s) => boxes.get(s)!)
    const top = ys[0].y
    const bottom = ys[2].y + ys[2].h
    assert.strictEqual(p.y + p.h / 2, (top + bottom) / 2)
  })
})

describe("linkPath", () => {
  test("같은 부모의 선은 출발점이 서로 다르다", () => {
    // 한쪽에 연결선이 두 개 이상 생기도록 잎을 네 개로 둔다
    const { links } = computeLayout(n("index", [n("a"), n("b"), n("c"), n("d")]), { size })
    const starts = links
      .filter((l) => l.child.side === "left")
      .map((l) => linkPath(l).split(" ").slice(1, 3).join(","))
    assert.ok(starts.length >= 2)
    assert.strictEqual(new Set(starts).size, starts.length)
  })
})

test("countDescendants는 모든 하위 노드를 센다", () => {
  assert.strictEqual(countDescendants(tree), 10)
})
