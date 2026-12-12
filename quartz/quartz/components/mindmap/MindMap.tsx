import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../types"
import { classNames } from "../../util/lang"
import style from "./mindmap.scss"
// @ts-ignore
import script from "./mindmap.inline"

// 노트 구조를 보여주는 마인드맵. 실제 그리기는 클라이언트 스크립트(mindmap.inline.ts)가 맡고,
// 서버에서는 그릴 자리만 만들어 둔다.
const MindMap: QuartzComponent = ({ displayClass }: QuartzComponentProps) => {
  return <div class={classNames(displayClass, "mindmap")} aria-label="노트 구조 마인드맵" />
}

MindMap.css = style
MindMap.afterDOMLoaded = script

export default (() => MindMap) satisfies QuartzComponentConstructor
