import { css } from 'lit';

export const styles = css`
  /* 호스트는 자리만 잡고 상자(여백 · 테두리 · 간격)는 섀도 안 .base 가 그린다 — 캡슐화 문맥이 다르면 문서 쪽 normal
     선언이 :host 를 이기므로, 문서의 전역 리셋(Tailwind preflight 류)이 호스트에 둔 여백 · 테두리를 지운다. */
  :host {
    display: block;
  }

  .base {
    /* 호스트가 flex 컨테이너가 되는 자리(드로어 바닥이 footer 슬롯 요소에 flex 를 준다)에서도 동작 줄은 그 폭을 채운다 —
       호스트가 block 이면 이 선언은 효과가 없다. 내용 폭으로 줄어 끝에 붙으면 summary 가 단추 위로 줄바꿈된다. */
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: var(--u-space-sm, 8px);
    padding: var(--u-space-md, 12px) var(--action-bar-padding-inline, 0);
    /* 자기 폭(420px 미만)으로 접힌다 — 두 무리가 각자 한 줄을 차지하고 **주 액션이 위로** 온다.
       ⚠주 액션을 아래에 두면 위험 액션이 엄지 위치에 온다. 순서는 wrap-reverse 가 뒤집는다: 첫 줄(위험)이
       아래, 다음 줄(주)이 위. 한 줄일 때는 그대로 «위험 왼쪽 · 주 오른쪽» 이다.
       임계는 크기 containment(@container)가 아니라 두 무리의 최소 폭이 건다(«Holy Albatross» — u-group-box
       머리말 주석의 근거와 같다). */
    flex-wrap: wrap-reverse;
  }

  /* 넓으면 내용 폭으로, 좁으면 최소 폭이 100% 가 되어 각자 한 줄을 채운다. fit-content 를 쓰지 않는 까닭은 u-page-header 와 같다. */
  .danger,
  .main {
    flex: 0 1 auto;
    min-width: min(100%, calc((420px - 100%) * 999));
    max-width: 100%;
    flex-wrap: wrap;
  }

  /* 위험 액션(삭제 등)은 **왼쪽 끝**, 주 액션은 오른쪽 끝.
     ★같은 무리에 두면 «저장»을 누르려다 «삭제»를 누른다 — 거리가 안전장치다.
     초안(R4)이 *"위험 액션은 시각적으로 분리"* 로 요구한 것이 이 배치다. */
  .danger {
    display: flex;
    align-items: center;
    gap: var(--u-space-sm, 8px);
    margin-inline-end: auto;
  }
  /* 빈 슬롯 래퍼는 접는다 — 슬롯 배정은 slotchange 로 추적한다(internals/slotted.ts).
     ⚠CSS :has() 로는 못 한다: <slot> 자신이 자식이라 :has(*) 가 항상 참이다. */
  .danger.empty {
    display: none;
  }

  /* 주 액션이 무엇을 할지 말하는 글 — 위험 액션 뒤에서 남는 폭을 채운다(넓을 때 basis 0 · grow 1). 좁으면
     다른 무리처럼 한 줄을 차지한다. 조용한 글이라 라벨 단의 약한 글자색. */
  .summary {
    flex: 1 1 calc((420px - 100%) * 999);
    min-width: 0;
    font-size: var(--u-text-label-size, 13px);
    color: var(--u-txt-color-weak, #616161);
  }
  .summary.empty {
    display: none;
  }

  .main {
    display: flex;
    align-items: center;
    gap: var(--u-space-sm, 8px);
    margin-inline-start: auto;
  }

  /* 화면 하단에 고정 — 긴 폼에서 저장 버튼을 찾아 스크롤하지 않아도 된다.

     🔴**음수 마진으로 «가장자리까지 늘리는» 것을 하지 않는다.** 첫 판이
     margin: 0 calc(-1 * var(--u-space-md, 12px)) 로 좌우를 넘겼는데, 그것은
     ***부모가 정확히 그만큼의 가로 패딩을 갖고 있다***고 가정하는 것이다. 실측에서
     그 가정이 깨졌다 — 샘플 화면에서 좌우 12px 씩 넘쳐 **가로 스크롤바가 생기고
     주 액션(저장)이 잘렸다.** 라이브러리가 소비자의 여백을 알 수는 없다.
     ⚠이 주석에 백틱을 쓰지 말 것 — css 태그드 템플릿을 그 자리에서 끝낸다. */
  :host([sticky]) {
    position: sticky;
    bottom: 0;
    background-color: var(--u-bg-color, #FFFFFF);
  }
  :host([sticky]) .base {
    border-top: 1px solid var(--u-border-color-weak, #EEEEEE);
  }

  /* 붙박이 — 스크롤 상자의 아래 가장자리에 붙고 좌우 끝까지 닿는다. 셸이 알려 준 안쪽 여백만큼 되돌린다
     (--u-page-inset-*). 위의 음수 마진 금지는 «여백을 가정하는 것» 을 막은 것이고, 여기서는 여백의 주인이 값을 말해 준다.
     셸 밖(값 없음 = 0)에서는 sticky 와 같은 자리에 선다.
     되돌리는 일은 호스트가 아니라 섀도 안 .base 가 한다(호스트의 여백은 문서 전역 리셋에 진다). 호스트는 여백 안쪽
     아래(bottom: 0)에 붙고, .base 가 아래 여백만큼 내려가 그려진다 — 스크롤 중에도 끝에서도 같은 자리이고, 끝에서는
     그 여백이 마지막 내용과 줄 사이에 남는다. 내리는 것은 상대 배치다(transform 은 줄 안 단추가 띄우는 것의 기준
     상자를 바꾼다). 호스트의 원래 자리는 비어 있으므로 누름을 받지 않는다. */
  :host([docked]) {
    position: sticky;
    z-index: 1;
    bottom: 0;
    pointer-events: none;
  }
  :host([docked]) .base {
    position: relative;
    inset-block-start: var(--u-page-inset-block-end, 0px);
    margin-inline: calc(-1 * var(--u-page-inset-inline-start, 0px)) calc(-1 * var(--u-page-inset-inline-end, 0px));
    padding-inline: max(var(--action-bar-padding-inline, 0px), var(--u-page-inset-inline-start, 0px)) max(var(--action-bar-padding-inline, 0px), var(--u-page-inset-inline-end, 0px));
    background-color: var(--u-panel-bg-color, #FFFFFF);
    border-top: 1px solid var(--u-border-color-weak, #EEEEEE);
    pointer-events: auto;
  }
`;
