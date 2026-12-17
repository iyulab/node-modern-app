import { css } from 'lit';

export const styles = css`
  /* 호스트는 자리만 잡고 상자(여백 · 테두리 · 간격)는 섀도 안 .base 가 그린다 — 캡슐화 문맥이 다르면 문서 쪽 normal
     선언이 :host 를 이기므로, 문서의 전역 리셋(Tailwind preflight 류)이 호스트에 둔 여백 · 테두리를 지운다. */
  :host {
    display: block;
  }

  .base {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: var(--u-space-4xl, 40px) var(--u-space-xl, 20px);
    color: var(--u-txt-color-weak, #616161);
  }

  /* 그림 자리 — 옅은 원 안의 선 아이콘. 원은 이 자리가 그리므로 슬롯에 넣은 아이콘도 같은 원 안에 선다.
     색은 사실을 따른다: 오류는 위험색, 나머지는 중립(아래 :host([variant='error'])). 앱은 두 변수로 덮는다.
     크기는 타입 스케일 밖이다 — 글자가 아니라 장식이라서. 원은 아이콘의 2.2배. */
  .icon {
    display: grid;
    place-items: center;
    box-sizing: border-box;
    inline-size: calc(var(--empty-state-icon-size, 20px) * 2.2);
    block-size: calc(var(--empty-state-icon-size, 20px) * 2.2);
    border-radius: 50%;
    font-size: var(--empty-state-icon-size, 20px);
    line-height: 1;
    margin-bottom: var(--u-space-md, 12px);
    background: var(--empty-state-icon-bg, var(--u-bg-color-active, #EEEEEE));
    color: var(--empty-state-icon-color, var(--u-txt-color-weak, #616161));
  }
  :host([variant='error']) .icon {
    background: var(--empty-state-icon-bg, var(--u-danger-bg-color, #FFEBEE));
    color: var(--empty-state-icon-color, var(--u-danger-color, #D32F2F));
  }
  .glyph {
    display: block;
    inline-size: 1em;
    block-size: 1em;
  }
  /* 강제 색 모드는 바탕을 지운다 — 원의 윤곽을 선으로 남긴다. */
  @media (forced-colors: active) {
    .icon { border: 1px solid CanvasText; }
  }

  /* 제목과 사유의 묶음 — 오류 변형의 경보 범위. 배치는 호스트와 같은 가운데 세로 줄. */
  .message {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .title {
    margin: 0;
    font-size: var(--u-text-subtitle-size, 16px);
    font-weight: var(--u-text-subtitle-weight, 600);
    line-height: var(--u-text-subtitle-leading, 1.5);
    /* 제목은 본문 색이다 — 빈 상태 전체를 흐리게 만들면 "로딩 중"으로 오독된다. */
    color: var(--u-txt-color, #212121);
  }

  .description {
    margin: var(--u-space-2xs, 4px) 0 0;
    max-inline-size: var(--empty-state-description-measure, none);
    font-size: var(--empty-state-description-size, var(--u-text-caption-size, 12px));
    line-height: var(--u-text-caption-leading, 1.5);
  }

  .actions {
    display: flex;
    gap: var(--u-space-sm, 8px);
    margin-top: var(--u-space-lg, 16px);
  }
  /* 빈 슬롯 래퍼는 접는다.
     ⚠**CSS ':has()' 로는 못 한다** — <slot> 자신이 자식 요소라 ':has(*)' 가 항상 참이다
     (실브라우저 테스트로 확인했다. 소스 검사와 jsdom 은 둘 다 통과시킨다).
     배정 상태는 'slotchange' 로 추적해 '.empty' 클래스로 내려온다 — internals/slotted.ts */
  .actions.empty {
    display: none;
  }
`;
