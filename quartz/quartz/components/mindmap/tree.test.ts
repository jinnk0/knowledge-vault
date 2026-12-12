import test, { describe } from "node:test"
import assert from "node:assert"
import { buildMindMapTree, ROOT_TITLE, MindMapNode } from "./tree"

const titles = (nodes: MindMapNode[]) => nodes.map((n) => n.title)

describe("buildMindMapTree", () => {
  const entries = [
    { slug: "index", title: "knowledge-vault", content: "소개" },
    { slug: "python/index", title: "Python", content: "Python 노트" },
    { slug: "python/연산자", title: "연산자", content: "연산자  설명\n본문" },
    { slug: "python/자료형/index", title: "자료형" },
    { slug: "python/자료형/숫자", title: "숫자" },
    { slug: "python/자료형/문자열", title: "문자열" },
    { slug: "numpy/index", title: "NumPy" },
  ]

  test("중심 노드는 index이고 표시 이름은 knowledge-vault다", () => {
    const root = buildMindMapTree(entries)
    assert.strictEqual(root.slug, "index")
    assert.strictEqual(root.title, ROOT_TITLE)
    assert.strictEqual(root.preview, "소개")
  })

  test("폴더 대표 노트(폴더/index)가 그 폴더의 부모 노드가 된다", () => {
    const root = buildMindMapTree(entries)
    assert.deepStrictEqual(titles(root.children), ["NumPy", "Python"])
    const python = root.children.find((n) => n.title === "Python")!
    assert.strictEqual(python.slug, "python/index")
    assert.deepStrictEqual(titles(python.children), ["연산자", "자료형"])
    const types = python.children.find((n) => n.title === "자료형")!
    assert.deepStrictEqual(titles(types.children), ["문자열", "숫자"])
  })

  test("입력 순서와 상관없이 같은 트리가 만들어진다", () => {
    const a = buildMindMapTree(entries)
    const b = buildMindMapTree([...entries].reverse())
    assert.deepStrictEqual(a, b)
  })

  test("대표 노트가 없는 폴더는 노트 없는 가상 노드로 채운다", () => {
    const root = buildMindMapTree([{ slug: "misc/메모", title: "메모" }])
    const misc = root.children[0]
    assert.strictEqual(misc.title, "misc")
    assert.strictEqual(misc.hasNote, false)
    assert.deepStrictEqual(titles(misc.children), ["메모"])
  })

  test("미리보기는 공백을 정리하고 길면 잘라낸다", () => {
    const root = buildMindMapTree([
      { slug: "index", title: "x" },
      { slug: "a", title: "a", content: "가".repeat(300) },
      { slug: "b", title: "b", content: "연산자  설명\n본문" },
    ])
    const a = root.children.find((n) => n.title === "a")!
    const b = root.children.find((n) => n.title === "b")!
    assert.strictEqual(a.preview.length, 201)
    assert.ok(a.preview.endsWith("…"))
    assert.strictEqual(b.preview, "연산자 설명 본문")
  })
})
