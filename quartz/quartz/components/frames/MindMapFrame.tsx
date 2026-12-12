import { PageFrame, PageFrameProps } from "./types"
import { QuartzComponent } from "../types"
import HeaderConstructor from "../Header"

const Header = HeaderConstructor()

// MindMap 컴포넌트(mindmap/MindMap.tsx)가 displayName으로 스스로를 알린다
const isMindMap = (component: QuartzComponent) => component.displayName === "MindMap"

/**
 * 마인드맵 프레임 — 홈과 노트 페이지의 메인 화면을 마인드맵과 읽기 패널이 차지한다.
 *
 * - 왼쪽 사이드바(제목, 검색, 다크 모드 등)는 유지하고 오른쪽 사이드바는 없앤다.
 * - 원래 본문(제목, 본문, 목차, 백링크)은 화면에서 숨긴 채 `.mindmap-static`에 남긴다.
 *   노트마다 개별 주소로 들어와도 내용이 HTML에 있어 검색에 노출되고, 읽기 패널이
 *   다른 노트를 불러올 때 이 영역에서 본문·목차·백링크를 가져간다.
 */
export const MindMapFrame: PageFrame = {
  name: "mindmap",
  render({
    componentData,
    header,
    beforeBody,
    pageBody: Content,
    afterBody,
    left,
    right,
    footer,
  }: PageFrameProps) {
    const mindmaps = beforeBody.filter(isMindMap)
    const pageParts = beforeBody.filter((component) => !isMindMap(component))
    return (
      <>
        <div class="left sidebar">
          {left.map((BodyComponent) => (
            <BodyComponent {...componentData} />
          ))}
        </div>
        <div class="center">
          {mindmaps.map((MindMapComponent) => (
            <MindMapComponent {...componentData} />
          ))}
          {/* inert: 화면에서 숨긴 영역의 링크가 Tab 순서에 끼어들지 않게 한다. HTML 내용은 그대로 남는다 */}
          <div class="mindmap-static" {...{ inert: true }}>
            <div class="page-header">
              <Header {...componentData}>
                {header.map((HeaderComponent) => (
                  <HeaderComponent {...componentData} />
                ))}
              </Header>
              <div class="popover-hint">
                {pageParts.map((BodyComponent) => (
                  <BodyComponent {...componentData} />
                ))}
              </div>
            </div>
            <Content {...componentData} />
            <div class="page-footer">
              {afterBody.map((BodyComponent) => (
                <BodyComponent {...componentData} />
              ))}
            </div>
            {right.map((BodyComponent) => (
              <BodyComponent {...componentData} />
            ))}
          </div>
        </div>
        {footer.map((FooterComponent) => (
          <FooterComponent {...componentData} />
        ))}
      </>
    )
  },
}
