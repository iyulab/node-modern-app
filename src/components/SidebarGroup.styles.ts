import { css } from 'lit';

export const styles = css`
  :host {
    display: flex;
    flex-direction: column;
    color: var(--app-sidebar-fg, var(--u-txt-color, #212121));
  }

  button {
    all: unset;
    position: relative;
    width: 100%;
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    /* 항목 축 — 링크·버튼과 같은 토큰. 한 사이드바의 항목 기하는 종류와 무관하다. */
    gap: var(--app-sidebar-item-gap, 12px);
    padding: var(--app-sidebar-item-padding, 8px 12px);
    /* 호스트 하한(--u-target-size, 미설정 = 0) — 상자는 border-box(기반 스타일)라 여백을 포함한다. */
    min-height: var(--u-target-size, 0px);
    background-color: transparent;
    border: none;
    border-radius: var(--app-sidebar-item-radius, 8px);
    transition: all var(--u-duration-normal, 220ms) ease;
    cursor: pointer;
  }
  /* 숨은 링크들의 건수 — 펼친 사이드바에서는 캐럿 앞의 흐름 안, 접힌 레일에서는 아이콘의 끝 모서리. */
  button:not([compact]) .count-mark {
    position: static;
    margin-top: 0;
  }
  button[compact] .count-mark {
    top: 1px;
    inset-inline-start: calc(50% + 2px);
  }
  /* 건수의 글 — 이름에만 든다. 블록이라 이름에서 라벨과 낱말로 갈린다. */
  .count-text {
    position: absolute;
    display: block;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  button[compact] {
    justify-content: center;
    gap: 0;
    padding: 8px;
  }
  button[selected] {
    /* 패널 위 텍스트라 강조색을 그대로 쓰면 대비가 부족하다(blue-600 = 3.68:1).
       기본은 활성 배경과 같은 파생식으로 한 단 어둡게 해 AA 를 넘긴다(4.85:1) — 활성 면이 «진한» 색이라는 전제다.
       연한 활성 면(+ 진한 글자)을 쓰는 테마에서는 그 면을 15% 어둡게 한 색이 패널 위에서 1.6:1 로 묻혔다.
       그런 테마는 --app-sidebar-group-active-fg 를 «패널 위 강조 글자» 로 정한다. */
    color: var(--app-sidebar-group-active-fg, color-mix(in srgb, var(--app-sidebar-active-bg, var(--u-primary-color, #1976D2)) 85%, black));
  }
  button:hover {
    color: var(--u-txt-color-hover, #1565C0);
    background-color: var(--u-bg-color-hover, #F5F5F5);
  }
  button:active {
    background-color: var(--u-bg-color-active, #EEEEEE);
  }
  button:focus-visible {
    outline: 2px solid var(--u-primary-color-weak, #2196F3);
    outline-offset: 2px;
  }

  .icon {
    flex-shrink: 0;
    color: inherit;
    /* 링크와 같은 토큰 — 한 레일의 아이콘은 한 크기다(위계는 들여쓰기·캐럿·레일이 진다). */
    font-size: var(--app-sidebar-icon-size, 20px);
  }

  /*
   * ★그룹도 자식 링크와 같은 label 단이다. 종전에는 굵기로 위계를 냈지만(600 vs 500),
   *   자식은 이미 **32px 들여쓰기 + 2px 레일 + 캐럿**으로 갈린다 — 굵기 한 단을 위계에
   *   더 쓰면 스케일 밖의 다섯 번째 값이 생긴다. 위계는 배치가 지고 단은 용도가 진다.
   */
  .label {
    flex: 1;
    font-size: var(--u-text-label-size, 13px);
    line-height: var(--u-text-label-leading, 1.5);
    font-weight: var(--u-text-label-weight, 600);
    /* 펼친 사이드바의 이름은 줄바꿈한다 — 말줄임은 전문을 볼 길 없이 글자를 버린다(WCAG 1.4.12 · 200% 확대 · 긴 이름).
       맞는 이름은 그대로 한 줄이고, 행은 min-height 라 넘치는 이름만 행이 자란다. 접힌 상태의 숨김 규칙은 따로 있다. */
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .caret {
    color: inherit;
    font-size: 16px !important;
    transition: transform var(--u-duration-normal, 220ms) ease;
  }
  .caret[collapsed] {
    transform: rotate(-90deg);
  }

  .items {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-top: 4px;
    margin-inline-start: 32px;
    border-inline-start: 2px solid var(--u-border-color-weak, #EEEEEE);
    padding-inline-start: 8px;
    overflow: hidden;
    transition: all var(--u-duration-slow, 320ms) ease;
  }
  .items[collapsed] {
    margin-top: 0;
    height: 0;
    opacity: 0;
    /* 접힌 링크는 Tab 순서와 접근성 트리에서도 빠진다 — 높이와 투명도만으로는 남는다. */
    visibility: hidden;
  }

  /*
   * 접힌 상태의 라벨 - 시각적으로만 숨긴다. 접근성 트리에는 남아 항목의 이름이 된다
   * (hidden 은 트리에서도 빼서 이름 없는 항목을 만들었다). 절대배치라 flex 배치와 gap 에 끼지 않는다.
   */
  [part~='label'][compact] {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }
`;