import test, { describe } from "node:test"
import assert from "node:assert"
import { ancestorsOf, buildMindMapTree, collapsedForLevel, ROOT_TITLE, MindMapNode } from "./tree"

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

  test("제목이 같은 노트도 입력 순서와 상관없이 같은 순서로 놓인다", () => {
    const a = { slug: "a", title: "개요" }
    const b = { slug: "b", title: "개요" }
    const forward = buildMindMapTree([a, b]).children.map((n) => n.slug)
    const reversed = buildMindMapTree([b, a]).children.map((n) => n.slug)
    assert.deepStrictEqual(forward, ["a", "b"])
    assert.deepStrictEqual(reversed, forward)
  })

  test("가상 폴더의 slug는 같은 이름의 일반 노트와 겹치지 않는다", () => {
    const root = buildMindMapTree([
      { slug: "a", title: "a 노트" },
      { slug: "a/child", title: "child" },
    ])
    const slugs = root.children.map((n) => n.slug)
    assert.strictEqual(new Set(slugs).size, slugs.length)
    const note = root.children.find((n) => n.hasNote)!
    assert.strictEqual(note.slug, "a")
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

describe("collapsedForLevel / ancestorsOf", () => {
  const root = buildMindMapTree([
    { slug: "index", title: "knowledge-vault" },
    { slug: "python/index", title: "Python" },
    { slug: "python/자료형/index", title: "자료형" },
    { slug: "python/자료형/숫자", title: "숫자" },
    { slug: "python/연산자", title: "연산자" },
  ])

  test("level 1이면 주제 노드까지만 보이고, 더 깊은 노드도 모두 접힌 상태가 된다", () => {
    // 주제 노드만 펼쳐도 그 아래 노드는 계속 접혀 있어, 한 단계씩 펼칠 수 있다
    assert.deepStrictEqual([...collapsedForLevel(root, 1)], ["python/index", "python/자료형/index"])
  })

  test("level 2이면 한 단계 더 펼쳐진다", () => {
    assert.deepStrictEqual([...collapsedForLevel(root, 2)], ["python/자료형/index"])
  })

  test("level이 충분히 크면 접힌 노드가 없다", () => {
    assert.strictEqual(collapsedForLevel(root, 9).size, 0)
  })

  test("ancestorsOf는 중심 노드부터 부모까지의 길을 돌려준다", () => {
    assert.deepStrictEqual(ancestorsOf(root, "python/자료형/숫자"), [
      "index",
      "python/index",
      "python/자료형/index",
    ])
    assert.deepStrictEqual(ancestorsOf(root, "없는-노트"), [])
  })
})
