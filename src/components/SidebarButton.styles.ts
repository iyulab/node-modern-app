import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
    width: 100%;
    color: var(--app-sidebar-fg, var(--u-txt-color, #212121));
    background-color: transparent;
    border: none;
    border-radius: var(--app-sidebar-item-radius, 8px);
    transition: all var(--u-duration-normal, 220ms) ease;
    cursor: pointer;
  }
  :host(:hover) {
    color: var(--u-txt-color-hover, #1565C0);
    background-color: var(--u-bg-color-hover, #F5F5F5);
  }
  :host(:active) {
    background-color: var(--u-bg-color-active, #EEEEEE);
  }
  /* 켜진 토글 — «현재 페이지»(활성 링크의 진한 면)와 구별되는 옅은 면 + 강조 아이콘. 위치와 설정이 같은 모양이면 섞인다.
     아이콘 색이 상태를 나르므로 라벨이 숨는 슬림 모드에서도 보인다. */
  :host([pressed]) {
    background-color: var(--app-sidebar-pressed-bg, var(--u-bg-color-active, #EEEEEE));
  }
  :host([pressed]) u-icon {
    color: var(--app-sidebar-pressed-icon-color, var(--u-primary-color-strong, #1565C0));
  }

  button {
    all: unset;
    width: 100%;
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: flex-start;
    /* 항목 축 — 링크·그룹 머리와 같은 토큰. 바닥 버튼만 다른 정렬이면 한 사이드바에 글자 시작이 셋이 된다. */
    gap: var(--app-sidebar-item-gap, 12px);
    padding: var(--app-sidebar-item-padding, 8px 12px);
    /* 호스트 하한(--u-target-size, 미설정 = 0) — 상자는 border-box(기반 스타일)라 여백을 포함한다. */
    min-height: var(--u-target-size, 0px);
  }
  button[compact] {
    justify-content: center;
    gap: 0;
    padding: 8px;
  }
  button:focus-visible {
    outline: 2px solid var(--u-primary-color-weak, #2196F3);
    outline-offset: 2px;
  }
  
  u-icon {
    flex-shrink: 0;
    color: inherit;
    font-size: var(--app-sidebar-icon-size, 20px);
  }

  /* ★SidebarLink 와 같은 자리·같은 단(label). 두 곳이 어긋나면 목록이 계단이 된다. */
  span {
    flex: 1;
    font-size: var(--u-text-label-size, 13px);
    font-weight: var(--u-text-label-weight, 600);
    line-height: var(--u-text-label-leading, 1.5);
    /* 펼친 사이드바의 이름은 줄바꿈한다 — 말줄임은 전문을 볼 길 없이 글자를 버린다(WCAG 1.4.12 · 200% 확대 · 긴 이름).
       맞는 이름은 그대로 한 줄이고, 행은 min-height 라 넘치는 이름만 행이 자란다. 접힌 상태의 숨김 규칙은 따로 있다. */
    min-width: 0;
    overflow-wrap: anywhere;
  }

  /* 단축키 표지 — 라벨보다 한 단 작고 옅다. 이름에는 들지 않는다(aria-keyshortcuts 가 말한다). */
  kbd {
    flex: none;
    padding-inline: var(--u-space-2xs, 4px);
    border: 1px solid var(--u-border-color, #E0E0E0);
    border-radius: var(--u-radius-md, 4px);
    color: var(--u-txt-color-weak, #616161);
    font-family: inherit;
    font-size: var(--u-text-overline-size, 11px);
    line-height: var(--u-text-overline-leading, 1.45);
    font-weight: var(--u-text-caption-weight, 400);
    white-space: nowrap;
  }

  /* 정체 표시(계정 메뉴) — 아이콘 자리에 같은 폭으로. 슬림에서는 이것만 보인다. */
  u-avatar {
    flex-shrink: 0;
    width: calc(var(--app-sidebar-icon-size, 20px) + 8px);
    height: calc(var(--app-sidebar-icon-size, 20px) + 8px);
    font-size: var(--u-text-caption-size, 12px);
  }

  /* 두 줄 라벨 — 이름(라벨 단) · 역할 · 소속(한 단 아래 · 약하게). 블록이라 접근 이름에서도 두 낱말로 갈린다. */
  .line,
  .description {
    display: block;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .description {
    font-size: var(--u-text-caption-size, 12px);
    font-weight: var(--u-text-body-weight, 400);
    line-height: var(--u-text-caption-leading, 1.5);
    color: var(--u-txt-color-weak, #616161);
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