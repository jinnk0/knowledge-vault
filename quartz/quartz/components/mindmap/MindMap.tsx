import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../types"
import { classNames } from "../../util/lang"
import style from "./mindmap.scss"
import panelStyle from "./readingpanel.scss"
// @ts-ignore
import script from "./mindmap.inline"
// @ts-ignore
import panelScript from "./readingpanel.inline"

// 노트 구조를 보여주는 마인드맵과, 선택한 노트를 옆에서 읽는 패널.
// 실제 그리기는 클라이언트 스크립트가 맡고, 서버에서는 그릴 자리만 만들어 둔다.
const MindMap: QuartzComponent = ({ displayClass }: QuartzComponentProps) => {
  return (
    <div class={classNames(displayClass, "mindmap-layout")}>
      <div class="mindmap" aria-label="노트 구조 마인드맵" />
      <aside class="reading-panel" aria-label="노트 읽기 패널" />
    </div>
  )
}

// 마인드맵 프레임(frames/MindMapFrame.tsx)이 beforeBody 목록에서 이 컴포넌트를 찾아낼 때 쓰는 이름
MindMap.displayName = "MindMap"
MindMap.css = [style, panelStyle]
MindMap.afterDOMLoaded = [script, panelScript]

export default (() => MindMap) satisfies QuartzComponentConstructor
