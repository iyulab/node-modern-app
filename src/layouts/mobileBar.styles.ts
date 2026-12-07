import { css } from 'lit';

/**
 * 휴대폰 폭의 하단 막대. 흐름 안의 한 줄이다 — 본문을 덮지 않고, 본문의 붙박이는 저절로 그 위에 선다.
 * 아래 안전 영역(제스처 띠)만큼 자란다: 값은 앱의 viewport 에 viewport-fit=cover 가 있을 때만 0 이 아니다.
 */
export const mobileBarStyles = css`
  .mobile-bar {
    position: relative;
    z-index: calc(var(--u-layer-shell, 1000) + 1);
    flex: none;
    display: flex;
    flex-direction: row;
    padding: 4px;
    padding-bottom: calc(4px + env(safe-area-inset-bottom, 0px));
    background: var(--app-mobile-bar-bg, var(--app-header-bg, var(--u-bg-color-raised, #FAFAFA)));
    color: var(--app-mobile-bar-fg, var(--u-txt-color-weak, #616161));
    border-top: 1px solid var(--u-border-color-weak, #EEEEEE);
    user-select: none;
  }
  .mobile-bar > * {
    /* 칸은 똑같이 나눈다 — 이름 길이가 칸 폭을 정하면 화면을 옮길 때마다 자리가 달라 보인다. */
    flex: 1 1 0;
    min-width: 0;
  }
  .bar-link {
    display: block;
  }
  .bar-menu {
    /* 버튼은 내용을 세로 가운데에 둔다 — 이웃의 이름이 두 줄이면 메뉴 아이콘만 내려앉는다. 위에서 시작하게 한다. */
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: stretch;
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .bar-cell {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
    gap: 2px;
    box-sizing: border-box;
    min-height: max(48px, var(--u-target-size, 0px));
    padding: 4px 2px;
    border-radius: var(--u-radius-md, 4px);
  }
  .bar-menu:focus-visible {
    outline: none;
  }
  .bar-menu:focus-visible .bar-cell {
    outline: 2px solid var(--u-focus-ring-color, #1565C0);
    outline-offset: -2px;
  }
  .bar-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    width: 52px;
    max-width: 100%;
    height: 26px;
    border-radius: var(--u-radius-pill, 9999px);
    transition: background-color var(--u-duration-fast, 140ms) ease;
  }
  .bar-icon u-icon {
    font-size: 20px;
  }
  .bar-label {
    max-width: 100%;
    font-size: var(--u-text-overline-size, 11px);
    line-height: var(--u-text-overline-leading, 1.45);
    font-weight: var(--u-text-label-weight, 600);
    text-align: center;
    overflow-wrap: anywhere;
  }

  /* 현재 항목 — 글자색과 아이콘 뒤 알약 둘로 말한다(색 하나에만 기대지 않는다). */
  .bar-cell.current {
    color: var(--app-mobile-bar-active-fg, var(--app-sidebar-group-active-fg, var(--u-txt-color, #212121)));
  }
  .bar-cell.current .bar-icon {
    background: var(--app-mobile-bar-active-bg, color-mix(in srgb, var(--u-primary-color, #1976D2) 18%, transparent));
  }
  @media (hover: hover) {
    .bar-link:hover .bar-cell:not(.current),
    .bar-menu:hover .bar-cell:not(.current) {
      color: var(--u-txt-color-hover, #1565C0);
    }
  }
  @media (forced-colors: active) {
    .bar-cell.current .bar-icon {
      border: 2px solid Highlight;
    }
  }

  /* 건수 — 아이콘의 끝 모서리. 톤은 사이드바 항목과 같은 뜻이다. */
  .bar-count {
    position: absolute;
    top: 1px;
    inset-inline-start: calc(50% + 5px);
    box-sizing: border-box;
    min-width: 16px;
    padding-inline: 4px;
    border-radius: var(--u-radius-pill, 9999px);
    background: var(--u-txt-color-weak, #616161);
    color: var(--u-bg-color, #FFFFFF);
    font-size: var(--u-text-overline-size, 11px);
    line-height: var(--u-text-overline-leading, 1.45);
    font-weight: var(--u-text-label-weight, 600);
    font-variant-numeric: tabular-nums;
    text-align: center;
    white-space: nowrap;
  }
  .bar-count[tone="warning"] {
    background: var(--u-warning-color, #FDD835);
    color: var(--u-warning-txt-color, #000000);
  }
  .bar-count[tone="negative"] {
    background: var(--u-danger-color, #D32F2F);
    color: var(--u-danger-txt-color, #FFFFFF);
  }

  .bar-cell .count-mark {
    top: 1px;
    inset-inline-start: calc(50% + 5px);
  }

  /* 메뉴 칸의 건수 글 · 새 창 알림 — 화면에는 없고 링크의 접근성 이름에만 붙는다. */
  .mobile-bar .count-text,
  .mobile-bar .new-tab-hint {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  :host([immersive]) .mobile-bar {
    display: none;
  }
  @media print {
    .mobile-bar {
      display: none;
    }
  }
`;
