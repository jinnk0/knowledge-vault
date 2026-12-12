import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import { PageTypeDispatcher } from "./quartz/plugins/pageTypes"
import ConditionalRender from "./quartz/components/ConditionalRender"
import { QuartzComponent, QuartzComponentProps } from "./quartz/components/types"
import { FullPageLayout } from "./quartz/cfg"
import MindMapConstructor from "./quartz/components/mindmap/MindMap"

const config = await loadQuartzConfig()
const baseLayout = await loadQuartzLayout()

// quartz.config.yaml의 condition에는 "홈페이지에서만 보이기" 프리셋이 없다.
// (내장 조건은 not-index / has-tags / has-backlinks / has-toc 뿐)
// 그래서 index 전용 조건을 여기서 직접 정의한다.
const isIndex = (props: QuartzComponentProps) => props.fileData.slug === "index"

// 홈페이지 메인 영역에 들어가는 마인드맵. 노트 구조를 중심 노드에서 뻗는 가지로 보여준다.
// 기존 홈 대형 그래프를 대체한다(사이드바 그래프는 별도 단계에서 정리한다).
const HomeMindMap = ConditionalRender({
  component: MindMapConstructor(),
  condition: isIndex,
})

// Quartz 그래프는 노드 라벨을 alpha 0으로 만들어 두고, d3 zoom 이벤트가
// 발생할 때만 alpha = max((zoom * opacityScale - 1) / 3.75, 0)으로 갱신한다.
// 즉 사용자가 확대/드래그하기 전까지는 이름이 절대 안 보인다.
// 그래서 그래프가 그려진 직후 wheel 이벤트를 한 번 흘려보내 라벨을 띄운다.
//
// 노트 페이지의 사이드바 그래프(@quartz-community/graph)도 동일한 문제를 겪는다. 그래서
// 페이지에 있는 ".graph-container"를 전부 찾아 각각 한 번씩 nudge한다.
//
// 이건 플러그인 내부 동작에 기대는 우회책이라, Quartz를 올릴 때 동작이 바뀌면
// 이 스크립트만 무력화되고 그래프 자체는 그대로 동작하도록 방어적으로 작성했다.
//
// 주의: 이 스크립트를 Graph의 afterDOMLoaded에 이어붙이면 문자열이 달라져
// 사이드바 그래프와 중복 제거(Set)가 안 되고 그래프 초기화가 두 번 돈다.
// 그래서 아무것도 렌더링하지 않는 별도 컴포넌트로 분리한다.
const graphZoomNudgeScript = `
;(function () {
  var nudged = new WeakSet()
  function nudgeOnce() {
    var containers = document.querySelectorAll(".graph-container")
    if (!containers.length) return true // 그래프가 없는 페이지
    var pending = false
    containers.forEach(function (container) {
      var canvas = container.querySelector("canvas")
      if (!canvas) {
        pending = true // 아직 그리는 중
        return
      }
      if (nudged.has(canvas)) return // 이미 nudge한 캔버스
      var rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) {
        pending = true
        return
      }
      nudged.add(canvas)
      try {
        canvas.dispatchEvent(
          new WheelEvent("wheel", {
            deltaY: -200,
            bubbles: true,
            cancelable: true,
            clientX: rect.left + rect.width / 2,
            clientY: rect.top + rect.height / 2,
          }),
        )
      } catch (e) {}
    })
    return !pending
  }
  function run() {
    var tries = 0
    var timer = setInterval(function () {
      if (nudgeOnce() || ++tries > 60) clearInterval(timer)
    }, 100)
  }
  run()
  document.addEventListener("nav", run)
})()
`

const GraphZoomNudge: QuartzComponent = () => null
GraphZoomNudge.afterDOMLoaded = graphZoomNudgeScript

// beforeBody 끝에 붙이면 제목/메타 아래, 본문 위에 그래프가 들어간다.
// HomeMindMap은 isIndex 조건 때문에 홈이 아니면 아무것도 렌더링하지 않고,
// GraphZoomNudge도 페이지에 ".graph-container"가 없으면 조용히 끝난다.
// 그래서 모든 페이지 타입에 똑같이 붙여도 다른 페이지엔 영향이 없다.
//
// content 타입에만 붙였던 적이 있었는데, 이 vault는 상위 개념 노트를
// `폴더/폴더.md`로 두는 규칙(CLAUDE.md) 때문에 그래프가 가장 필요한
// 페이지(하위 노트가 있는 노트)가 오히려 folder 타입으로 렌더링된다.
// 그래서 folder를 포함한 모든 타입에 적용해야 사이드바 그래프 라벨이
// 정상적으로 보인다.
const withHomeMindMap = (l: Partial<FullPageLayout>): Partial<FullPageLayout> => ({
  ...l,
  beforeBody: [...(l.beforeBody ?? []), HomeMindMap, GraphZoomNudge],
})

const patchedLayout = {
  defaults: withHomeMindMap(baseLayout.defaults),
  byPageType: Object.fromEntries(
    Object.entries(baseLayout.byPageType).map(([pageType, pageLayout]) => [
      pageType,
      withHomeMindMap(pageLayout),
    ]),
  ),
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
