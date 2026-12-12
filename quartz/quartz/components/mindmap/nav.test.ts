import test, { describe } from "node:test"
import assert from "node:assert"
import { computeLayout } from "./layout"
import { neighbor } from "./nav"
import { MindMapNode } from "./tree"

const n = (slug: string, children: MindMapNode[] = []): MindMapNode => ({
  slug,
  title: slug,
  hasNote: true,
  preview: "",
  children,
})

const size = () => ({ w: 100, h: 20 })

// 가지 높이를 기준으로 균형을 맞추면 오른쪽에 a, 왼쪽에 b, c, d가 놓인다
// (a는 자식이 둘이라 혼자서 한쪽의 절반 높이를 차지한다)
const layout = computeLayout(
  n("index", [n("a", [n("a1"), n("a2")]), n("b"), n("c", [n("c1")]), n("d")]),
  { size },
)

describe("neighbor", () => {
  test("중심 노드에서는 누른 방향의 가지로 들어간다", () => {
    assert.strictEqual(neighbor(layout, "index", "right"), "a")
    assert.strictEqual(neighbor(layout, "index", "left"), "b")
    assert.strictEqual(neighbor(layout, "index", "up"), null)
  })

  test("오른쪽 가지에서 오른쪽은 자식, 왼쪽은 부모다", () => {
    assert.strictEqual(neighbor(layout, "a", "right"), "a1")
    assert.strictEqual(neighbor(layout, "a", "left"), "index")
    assert.strictEqual(neighbor(layout, "a1", "left"), "a")
  })

  test("왼쪽 가지에서는 방향이 반대다", () => {
    assert.strictEqual(neighbor(layout, "c", "left"), "c1")
    assert.strictEqual(neighbor(layout, "c", "right"), "index")
  })

  test("위아래는 같은 열의 이웃으로 이동하고 끝에서는 null이다", () => {
    assert.strictEqual(neighbor(layout, "b", "down"), "c")
    assert.strictEqual(neighbor(layout, "d", "up"), "c")
    assert.strictEqual(neighbor(layout, "b", "up"), null)
    assert.strictEqual(neighbor(layout, "d", "down"), null)
    assert.strictEqual(neighbor(layout, "a1", "down"), "a2")
  })

  test("자식이 없으면 안쪽으로 더 들어갈 수 없다", () => {
    assert.strictEqual(neighbor(layout, "b", "left"), null)
    assert.strictEqual(neighbor(layout, "a2", "right"), null)
  })

  test("보이지 않는 노드에서는 null이다", () => {
    assert.strictEqual(neighbor(layout, "없음", "right"), null)
  })
})
