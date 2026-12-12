// contentIndex.json의 노트 목록을 마인드맵용 트리로 바꾼다.
// DOM에 의존하지 않는 순수 함수로 두어 빌드 환경(node)에서도 테스트할 수 있게 한다.

export interface IndexEntry {
  slug: string
  title: string
  content?: string
}

export interface MindMapNode {
  /** 노트 주소(slug). 폴더 대표 노트가 없는 폴더는 노트가 없으므로 hasNote가 false다 */
  slug: string
  title: string
  hasNote: boolean
  /** 노트 본문 앞부분. 미리보기 팝업에 쓴다 */
  preview: string
  children: MindMapNode[]
}

export const ROOT_SLUG = "index"
export const ROOT_TITLE = "knowledge-vault"
const PREVIEW_LENGTH = 200

const FOLDER_NOTE = "index"

// 이 vault는 상위 개념 노트를 `폴더/폴더.md`로 두고, Quartz는 이를 `폴더/index`로 만든다.
// 그래서 `a/b/index`는 폴더 `a/b`의 대표 노트이고 `a/b/c`는 그 폴더의 자식이다.
function parentFolder(slug: string): string {
  const parts = slug.split("/")
  if (parts[parts.length - 1] === FOLDER_NOTE) parts.pop()
  parts.pop()
  return parts.join("/")
}

function folderOf(slug: string): string {
  const parts = slug.split("/")
  if (parts[parts.length - 1] === FOLDER_NOTE) parts.pop()
  return parts.join("/")
}

function toPreview(content: string | undefined): string {
  if (!content) return ""
  const flat = content.replace(/\s+/g, " ").trim()
  return flat.length > PREVIEW_LENGTH ? flat.slice(0, PREVIEW_LENGTH) + "…" : flat
}

function sortByTitle(nodes: MindMapNode[]) {
  // 제목이 같은 노트도 입력 순서와 상관없이 같은 자리에 오도록 slug로 마지막 순서를 정한다
  nodes.sort((a, b) => a.title.localeCompare(b.title, "ko") || a.slug.localeCompare(b.slug))
  for (const node of nodes) sortByTitle(node.children)
}

export function buildMindMapTree(entries: IndexEntry[]): MindMapNode {
  const root: MindMapNode = {
    slug: ROOT_SLUG,
    title: ROOT_TITLE,
    hasNote: entries.some((e) => e.slug === ROOT_SLUG),
    preview: toPreview(entries.find((e) => e.slug === ROOT_SLUG)?.content),
    children: [],
  }

  // 폴더 경로("" = 최상위) -> 그 폴더를 대표하는 노드
  const folders = new Map<string, MindMapNode>([["", root]])
  const notes = entries.filter((e) => e.slug !== ROOT_SLUG)

  // 폴더 대표 노트를 먼저 노드로 만들어 두어, 하위 노트가 어떤 순서로 와도 부모를 찾게 한다
  for (const entry of notes) {
    if (!entry.slug.endsWith(`/${FOLDER_NOTE}`)) continue
    folders.set(folderOf(entry.slug), {
      slug: entry.slug,
      title: entry.title,
      hasNote: true,
      preview: toPreview(entry.content),
      children: [],
    })
  }

  // 대표 노트 없이 하위 노트만 있는 폴더는 이름만 가진 가상 노드로 채운다
  function ensureFolder(path: string): MindMapNode {
    const existing = folders.get(path)
    if (existing) return existing
    // 같은 이름의 일반 노트(예: a.md)와 slug가 겹치지 않도록 폴더 대표 노트의 주소 형식을 쓴다
    const node: MindMapNode = {
      slug: `${path}/${FOLDER_NOTE}`,
      title: path.split("/").pop() ?? path,
      hasNote: false,
      preview: "",
      children: [],
    }
    folders.set(path, node)
    ensureFolder(path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "").children.push(node)
    return node
  }

  for (const [path, node] of [...folders]) {
    if (path === "") continue
    const parentPath = path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : ""
    ensureFolder(parentPath).children.push(node)
  }

  for (const entry of notes) {
    if (entry.slug.endsWith(`/${FOLDER_NOTE}`)) continue
    const node: MindMapNode = {
      slug: entry.slug,
      title: entry.title,
      hasNote: true,
      preview: toPreview(entry.content),
      children: [],
    }
    ensureFolder(parentFolder(entry.slug)).children.push(node)
  }

  sortByTitle(root.children)
  return root
}

/**
 * 깊이가 level 이상인 노드 중 자식이 있는 노드를 접힌 상태로 만든 slug 집합을 돌려준다.
 * 중심 노드의 깊이는 0이므로 level이 1이면 중심 노드와 그 바로 아래 주제만 보인다.
 */
export function collapsedForLevel(root: MindMapNode, level: number): Set<string> {
  const collapsed = new Set<string>()
  ;(function walk(node: MindMapNode, depth: number) {
    if (depth >= level && node.children.length > 0) collapsed.add(node.slug)
    node.children.forEach((child) => walk(child, depth + 1))
  })(root, 0)
  return collapsed
}

/** 중심 노드에서 slug 노드까지 가는 길의 조상 slug 목록(자기 자신 제외). 없으면 빈 배열이다 */
export function ancestorsOf(root: MindMapNode, slug: string): string[] {
  function walk(node: MindMapNode, path: string[]): string[] | null {
    if (node.slug === slug) return path
    for (const child of node.children) {
      const found = walk(child, [...path, node.slug])
      if (found) return found
    }
    return null
  }
  return walk(root, []) ?? []
}
