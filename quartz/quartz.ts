import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import { PageTypeDispatcher } from "./quartz/plugins/pageTypes"
import MindMapConstructor from "./quartz/components/mindmap/MindMap"
import { FullPageLayout } from "./quartz/cfg"

const config = await loadQuartzConfig()
const baseLayout = await loadQuartzLayout()

// 홈과 노트 페이지의 메인 화면은 노트 구조를 보여주는 마인드맵과 읽기 패널이 차지한다.
// 레이아웃의 나머지(제목, 검색, 본문, 목차, 백링크 등)는 quartz.config.yaml 그대로 두고,
// 마인드맵 프레임(components/frames/MindMapFrame.tsx)이 그것들을 숨은 영역으로 옮긴다.
const MindMap = MindMapConstructor()

// 이 vault는 상위 개념 노트를 `폴더/폴더.md`로 두는 규칙(CLAUDE.md) 때문에, 하위 노트가 있는
// 노트(홈 포함)는 folder 타입으로, 나머지는 content 타입으로 렌더링된다. 둘 다 적용해야
// 모든 노트 페이지에서 마인드맵이 보인다.
const withMindMap = (l: Partial<FullPageLayout> = {}): Partial<FullPageLayout> => ({
  ...l,
  frame: "mindmap",
  beforeBody: [...(l.beforeBody ?? []), MindMap],
})

// 404, canvas, bases 같은 다른 페이지 타입은 원래 레이아웃을 그대로 쓴다.
const patchedLayout = {
  defaults: baseLayout.defaults,
  byPageType: {
    ...baseLayout.byPageType,
    content: withMindMap(baseLayout.byPageType.content),
    folder: withMindMap(baseLayout.byPageType.folder),
  },
}

// loadQuartzConfig()가 이미 기본 레이아웃으로 PageTypeDispatcher를 만들어 emitters에
// 넣어둔다. 문서에 나온 loadQuartzLayout(overrides) 방식은 YAML 설정을 쓸 때는
// 반영되지 않으므로(export된 layout은 레거시 경로에서만 읽힘), 여기서 dispatcher를
// 수정된 레이아웃으로 교체한다. build.ts는 이 파일의 default export를 그대로 쓴다.
const dispatcherIndex = config.plugins.emitters.findIndex((e) => e.name === "PageTypeDispatcher")
if (dispatcherIndex === -1) {
  throw new Error(
    "PageTypeDispatcher를 emitters에서 찾지 못했다 — Quartz 내부 구조가 바뀌었는지 확인 필요",
  )
}
config.plugins.emitters[dispatcherIndex] = PageTypeDispatcher(patchedLayout)

export default config
export const layout = patchedLayout
