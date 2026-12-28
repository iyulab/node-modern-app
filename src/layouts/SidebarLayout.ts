import { html, nothing, PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { repeat } from 'lit/directives/repeat.js';

import '../components/SidebarSection';
import '../components/SidebarGroup';
import '../components/SidebarLink';
import type { SidebarCountTone, SidebarLink, SidebarLinkConfig } from '../components/SidebarLink';
import type { SidebarGroupConfig } from '../components/SidebarGroup';
import '../components/SidebarButton';
import '@iyulab/components/icon';
import '@iyulab/components/button';
import '@iyulab/components/popover';
import '@iyulab/components/menu';
import '@iyulab/components/menu-item';
import { createDevWarner } from '@iyulab/components/utilities/dev-warning';
import { isFocusCandidate, querySelectorDeep } from '@iyulab/components/utilities/elements';
import { OverlayManager } from '@iyulab/components/utilities/overlay-manager';
import { Theme } from '@iyulab/components/utilities/theme';
import { BrowserStorage } from '@iyulab/components/utilities/browser-storage';
// 부수효과 import — 이 모듈이 그리는 `<u-progress-bar>` 을 등록한다(타입으로만 가져오면 빌드가 import 를 지운다 — 데코레이터 메타데이터가 우연히 붙잡고 있었다).
import '@iyulab/components/progress-bar';
import type { UProgressBar } from '@iyulab/components/progress-bar';
import { currentRoutePath, RouteBeginEvent, RouteDoneEvent, RouteProgressEvent } from '@iyulab/router';
import { app } from '../App.js';
import { ScreenObserver, type ScreenResizeEvent, type ScreenSize } from '../internals/ScreenObserver.js';
import { getLocaleStrings } from '../internals/locale.js';
import { DEFAULT_NAV_ICON } from '../internals/nav-icon.js';
import { StyledElement } from '../internals/StyledElement.js';
import { slotHasContent } from '../internals/slotted.js';
import type { SidebarItem, SidebarLayoutConfig, SidebarMenuConfig, SidebarState, SidebarParts } from './SidebarLayout.types';
import type { SidebarButtonConfig } from '../components/SidebarButton';
import { filterSidebarItems } from './filterSidebarItems.js';
import { hiddenLinks, planMobileBar } from './mobileBar.js';
import { countMark, countMarkStyles, renderCountMark, summarizeCounts } from '../internals/navCount.js';
import { mobileBarStyles } from './mobileBar.styles.js';
import { styles } from './SidebarLayout.styles.js';
import { delegate } from '@iyulab/components/utilities/listen-in-shadow';
import { enumeratedValues } from "@iyulab/components/utilities/enumerated";
import { setCustomState } from "@iyulab/components/utilities/custom-state";

/** 개발 모드 1회성 경고 — components 의 공유 규약. */
const devWarn = createDevWarner('@iyulab/modern-app');
/** 셸 인스턴스마다 한 번 경고하기 위한 키 — 같은 문서에 셸이 둘이면 둘 다 알아야 한다. */
let instanceSeq = 0;
/** 화면 위 · 아래 끝에 붙은 것의 높이 — components 의 `Toast` 가 읽는다. */
const VIEWPORT_INSET = { top: '--u-viewport-inset-top', bottom: '--u-viewport-inset-bottom' } as const;
type ViewportEdge = keyof typeof VIEWPORT_INSET;
/** `config.store` 에 넓은 폭의 선택을 두는 이름(앞에 `prefix` 가 붙는다). */
const SIDEBAR_STORE_KEY = 'sidebar';
/** `config.store` 에 묶음마다의 접힘을 두는 이름 — `{ [group.key]: collapsed }`. */
const SIDEBAR_GROUPS_STORE_KEY = 'sidebar-groups';

/**
 * 해당 요소가 키 입력을 소비하는 편집/입력 컨트롤인지 판정한다.
 * true면 메인 영역의 스크롤 단축키(Space·화살표 등)가 그 요소의 입력을 가로채지 않는다.
 */
function isEditableElement(el: HTMLElement): boolean {
  const tag = el.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (el.isContentEditable) return true;
  const role = el.getAttribute('role');
  if (role === 'textbox' || role === 'searchbox' || role === 'combobox' || role === 'spinbutton') {
    return true;
  }
  return false;
}

/** Space 가 «누르기» 인 요소 — 버튼·링크와 그 역할들. 그 위의 Space 는 스크롤이 아니다. */
const ACTIVATABLE_ROLES = new Set(['button', 'link', 'checkbox', 'switch', 'radio', 'menuitem', 'menuitemcheckbox', 'menuitemradio', 'option', 'tab', 'treeitem']);

function isActivatable(el: HTMLElement): boolean {
  const tag = el.tagName;
  if (tag === 'BUTTON' || tag === 'SUMMARY' || (tag === 'A' && el.hasAttribute('href'))) return true;
  return ACTIVATABLE_ROLES.has(el.getAttribute('role') ?? '');
}

function isScrollableY(el: Element): boolean {
  const style = getComputedStyle(el);
  return (style.overflowY === 'auto' || style.overflowY === 'scroll')
    && el.scrollHeight > el.clientHeight;
}

/**
 * `origin`에서 `main`까지의 조합 경로(섀도 경계를 넘는다)를 훑어, 먼저 만나는 스크롤
 * 가능한 상자가 `main` 자신인지 판정한다. 본문 안에 다른 스크롤 상자(상세 패널·분할창
 * 등)가 origin 과 main 사이에 있으면 그 상자가 이미 이 키를 쓰고 있다는 뜻이므로,
 * `main`이 가로채면 안 된다 — 브라우저 기본 스크롤에 맡긴다.
 */
function isMainTheScrollTarget(path: readonly EventTarget[], main: HTMLElement): boolean {
  for (const node of path) {
    if (!(node instanceof HTMLElement)) continue;
    if (isScrollableY(node)) return node === main;
    if (node === main) break;
  }
  return true;
}

/** 남겨 둔 묶음의 접힘 — 다른 것이 쓴 값은 없는 것으로 읽는다. */
function parseGroupFolds(saved: string | null): Record<string, boolean> {
  if (!saved) return {};
  try {
    const value: unknown = JSON.parse(saved);
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).filter(([, fold]) => typeof fold === 'boolean'));
  } catch {
    return {};
  }
}

/** 실제로 포커스를 쥔 요소 — `document.activeElement` 는 섀도 호스트에서 멈춘다. */
function deepActiveElement(): HTMLElement | null {
  let active = document.activeElement as HTMLElement | null;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement as HTMLElement;
  return active;
}

/** `container` 가 `node` 를 섀도 경계 너머로도 품는가 — `Node.contains` 는 경계에서 멈춘다. */
function composedContains(container: Element, node: Node): boolean {
  let current: Node | null = node;
  while (current) {
    if (current === container) return true;
    current = current.parentNode ?? ((current as ShadowRoot).host ?? null);
  }
  return false;
}

/**
 * 반응형 사이드바 레이아웃 컴포넌트
 * 
 * 화면 크기에 따른 사이드바 모드 전환:
 * - large: default / slim
 * - medium: slim / modal
 * - small: mobile / mobile-open
 * 
 * 사이드바 모드:
 * - default: 사이드바가 펼침 상태로 표시됨
 * - slim: 아이콘만 표시되는 슬림 모드
 * - modal: 오버레이로 사이드바가 펼침 상태로 표시되는 모달 모드, 백드롭 클릭 시 닫힘
 * - mobile: 모바일에서 헤더와 하단 막대만 표시되는 상태, 사이드바는 숨겨짐
 * - mobile-open: 모바일에서 사이드바가 펼침 상태로 표시되는 모드
 *
 * @slot - The route content.
 * @slot notice - App-level notices, stacked at the top of the route content.
 * @slot overlay - A panel that covers the route content.
 * @slot actions - The app's own actions, the same on every screen: a row above the content that does not scroll, and the mobile header on a phone.
 * @slot mobile-actions - Actions for the phone only, at the end of the mobile header. Not shown on wider screens.
 * @slot mobile-title - The name in the mobile header, in place of the app's title — the current screen. Not shown on wider screens.
 * @slot sidebar-footer - The app's own content at the foot of the sidebar, above the `footer` items (a connection state, a quota).
 */
@customElement('u-sidebar-layout')
// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging -- typed event listeners (the DOM's own `HTMLMediaElementEventMap` pattern): the merged addEventListener/removeEventListener overloads are implemented by EventTarget
export class SidebarLayout extends StyledElement<SidebarParts> {
  /** 목록 밖의 값은 어떤 규칙에도 안 걸려 조용히 기본 모양이 된다 — 개발 모드에서 한 번 알린다(`UElement.enumerated`). */
  static override enumerated = {
    ...super.enumerated,
    state: enumeratedValues<SidebarState>()(['default', 'slim', 'modal', 'mobile', 'mobile-open']),
  };

  static styles = [ super.styles, styles, countMarkStyles, mobileBarStyles ];

  /** 사이드바 상태 */
  @property({ type: String, reflect: true }) state: SidebarState = 'default';
  /** 사이드바 레이아웃 설정 */
  @property({ type: Object }) config?: SidebarLayoutConfig;
  /**
   * The current screen takes the whole viewport: no sidebar, no mobile header, no page padding — a wall
   * display, a kiosk, a full-screen viewer. Set by the route (`metadata: { shell: 'hidden' }`) and cleared when the
   * next screen does not ask for it; the screen itself gives the way back.
   */
  @property({ type: Boolean, reflect: true }) immersive = false;
  /** 지금 화면이 건 일시 테마가 있는가 — 다음 화면이 아무것도 묻지 않으면 걷어 사용자 선호로 돌려준다. */
  private routeTheme = false;
  /**
   * Live counts for link items, keyed by the item's `href` — overrides the static `count` of the
   * item config. Set through `app.setNavCount(href, value)`; assigning a new object re-renders.
   */
  @property({ type: Object }) counts: Record<string, number | string | undefined> = {};
  /** Live count tones for link items, keyed by `href` — overrides the item's static `countTone`. Set through `app.setNavCount(href, value, tone)`. */
  @property({ type: Object }) countTones: Record<string, SidebarCountTone | undefined> = {};
  /** Live mark beside the title — overrides the config's `titleBadge`; an empty string hides it. Set through `app.setTitleBadge(text)`. */
  @property({ type: String, attribute: 'title-badge' }) titleBadge?: string;
  /** 크롬 문자열(토글 버튼 접근성 라벨 등) 로케일 — 이 요소만 다른 언어로 쓸 때. 비우면 `Locale` 의 활성 로케일 */
  @property({ type: String }) locale = '';

  @query('u-progress-bar') progressBarEl!: UProgressBar;

  /** overlay 슬롯 배정 상태 — CSS `:has()`로는 알 수 없다(`internals/slotted.ts` 참조). */
  @state() private hasOverlay = false;
  /** 열린 팝업(`type: 'menu'` · 접힌 레일의 묶음 목록)의 트리거 id — 트리거의 `aria-expanded` 가 읽는다. */
  @state() private openMenu: string | null = null;
  /** 팝업을 여는 항목마다 고정된 트리거 id — 팝오버의 `for` 가 같은 섀도 루트 안에서 찾는다. */
  private readonly menuIds = new WeakMap<SidebarMenuConfig | SidebarGroupConfig, string>();
  private static menuSeq = 0;
  /** notice 슬롯 배정 상태 — 비었으면 스택 자체가 자리를 차지하지 않는다. */
  @state() private hasNotice = false;
  /** mobile-actions 슬롯 배정 상태 — 비었으면 머리 줄에 간격도 차지하지 않는다. */
  @state() private hasMobileActions = false;
  /** actions 슬롯 배정 상태 — 비었으면 위 행도 머리 줄의 자리도 없다. */
  @state() private hasActions = false;
  /** sidebar-footer 슬롯 배정 상태 — 이것도 `footer` 항목도 없으면 발치가 없다. */
  @state() private hasSidebarFooter = false;
  /**
   * 라우트가 불러오는 중인가 — 본문 위 진행 막대를 보이고, 쉬는 동안은 보조기기에서도 뺀다. 종전에는 `opacity: 0` 으로만
   * 숨어 이름 없는 진행 막대가 모든 화면의 접근성 트리에 떠 있었다(axe `aria-progressbar-name`).
   */
  @state() private routeLoading = false;
  /** 끝난 이동의 진행 막대를 잠깐 남겨 두는 타이머 — 다음 이동이 시작되거나 셸이 제거되면 취소한다. */
  private routeLoadingTimer?: ReturnType<typeof setTimeout>;
  /**
   * 본문이 탭 정지인가 — 넘쳐서 스크롤되는데 안에 탭으로 닿을 것이 하나도 없을 때만.
   *
   * 브라우저 규칙(«키보드 포커스 가능한 스크롤러», Chrome 130)을 셸이 재현한다: 그런 스크롤러는 브라우저가 스스로
   * 탭 정지로 만들지만, `tabindex="-1"` 이 그 규칙의 명시적 opt-out 이다. 셸은 프로그램 포커스(skip link · 라우트
   * 완료) 때문에 `-1` 을 달았고, 그래서 컨트롤 없는 긴 화면(문서 · 안내)을 Tab 으로 지나치면 스크롤할 길이 없었다
   * (axe `scrollable-region-focusable`). 컨트롤이 있는 화면은 그 컨트롤에서 스크롤 키가 듣는다 — 정지를 더하지 않는다.
   */
  @state() private mainTabStop = false;
  private mainSizeObserver?: ResizeObserver;

  /**
   * 모바일 머리 줄(`.mobile-header`)의 실제 높이 — 모바일 패널이 그 아래에서 시작한다(`--_mobile-header-block-size`).
   * 종전에는 패널이 맨 위(0)에서 시작하고 패널 안의 자기 머리 줄이 모바일 머리 줄 밑에 깔려 높이를 채웠다. 두 머리 줄의
   * 높이가 같다는 우연에 기댄 배치라 한쪽만 바뀌어도 내용이 머리 줄 밑으로 들어갔고, 깔린 머리 줄의 버튼은 보이지 않는데
   * Tab 으로 포커스가 갔다. 그리고 패널이 덮인 자리까지 «자기 상자» 로 가져 위치 계산이 머리 줄 밑을 빈 자리로 봤다.
   * 높이는 밀도 토큰에 따라 달라 재서 쓴다.
   */
  @state() private mobileHeaderBlockSize = 0;
  /** 하단 막대(`.mobile-bar`)의 실제 높이 — 패널이 그 위에서 끝난다(`--_mobile-bar-block-size`). 없으면 0. */
  @state() private mobileBarBlockSize = 0;
  private mobileChromeObserver?: ResizeObserver;
  private observedBar: HTMLElement | null = null;
  /**
   * 오버레이를 연 컨트롤 — 닫힐 때 포커스를 되돌릴 곳.
   * ★슬롯 배정 «시점» 에 잡는다. 렌더가 본문에 `inert` 를 걸면 그 컨트롤이 쥐던 포커스는
   *   `<body>` 로 떨어지므로, `updated()` 에서 읽으면 이미 늦다.
   */
  private overlayTrigger: HTMLElement | null = null;

  /**
   * `:state(overlay)`를 싣는 자리. `MasterDetailLayout`과 동일 패턴.
   * ⚠생성자에서 한 번만 붙인다 — `attachInternals()`는 같은 인스턴스에 두 번 부르면
   *   `NotSupportedError`이고, `connectedCallback`은 재연결마다 다시 돈다.
   */
  private readonly internals: ElementInternals | undefined =
    typeof this.attachInternals === 'function' ? this.attachInternals() : undefined;

  /**
   * 현재 라우트 경로(`RouteContext.path` 형식) — 메뉴의 «현재 항목» 판정 원천.
   * 붙을 때 지금 위치로 시작한다: 셸이 라우트 결과물로 그려지면(React 중첩 라우트의 부모) 첫 `route-begin` 은
   * 셸이 붙기 **전에** 지나가, 주소창 진입·새로 고침 직후 현재 항목이 하나도 없었다.
   */
  @state() private currentPath: string | null = null;

  /**
   * 라우트 컨텐츠의 실제 스크롤 컨테이너(섀도 DOM `[part="main"]`). `scrollTop`을 읽어
   * 위치를 저장하거나, 써서 복원한다 — `part="main"`은 스타일링용 CSS 훅일 뿐 JS 접근
   * 계약이 아니었으므로, 소비자가 이 컨테이너에 안정적으로 접근할 공식 수단으로 신설.
   * 아직 렌더 전이면 `null`.
   */
  get mainElement(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('.main') ?? null;
  }

  connectedCallback() {
    super.connectedCallback();
    this.currentPath = currentRoutePath();
    // 떨어져 있는 동안 이동이 끝났거나 끝내는 타이머가 취소됐을 수 있다 — 막대를 켜진 채 두지 않는다.
    this.endRouteLoading();
    // 제거될 때 걷은 관찰자는 `updated()` 가 다시 건다 — Lit 은 다시 붙을 때 다시 그리지 않는다.
    this.requestUpdate();

    window.addEventListener('route-begin', this.handleRouteBegin);
    window.addEventListener('route-done', this.handleRouteDone);
    window.addEventListener('route-progress', this.handleRouteProgress);
    window.addEventListener('route-error', this.handleRouteError);
    window.addEventListener('screen-resize', this.handleScreenResize);
    // 첫 판독이 나간 뒤에 붙었으면(로그인 뒤에 그리는 셸) 그 이벤트를 못 받았다 — 마지막 판독에서 시작한다.
    if (!this.screenSize && ScreenObserver.current) this.applyScreenSize(ScreenObserver.current);
  }

  disconnectedCallback() {
    clearTimeout(this.routeLoadingTimer);
    if (this.routeTheme) {
      Theme.override(null);
      this.routeTheme = false;
    }
    window.removeEventListener('route-begin', this.handleRouteBegin);
    window.removeEventListener('route-done', this.handleRouteDone);
    window.removeEventListener('route-progress', this.handleRouteProgress);
    window.removeEventListener('route-error', this.handleRouteError);
    window.removeEventListener('screen-resize', this.handleScreenResize);
    OverlayManager.closeLayer(this);
    this.mainSizeObserver?.disconnect();
    this.mainSizeObserver = undefined;
    this.mobileChromeObserver?.disconnect();
    this.mobileChromeObserver = undefined;
    this.observedBar = null;
    this.clearInset('top');
    this.clearInset('bottom');
    super.disconnectedCallback();
  }

  protected willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);

    if (changedProperties.has('config')) {
      this.styles = this.config?.styles;
      this.connectStore();
      // 화면 크기가 설정보다 먼저 왔으면 이미 접혀 있다 — 접힘 단계가 없는 셸은 펼친 채로 선다.
      if (this.config?.slim === false && (this.state === 'slim' || this.state === 'modal')) this.state = 'default';
    }
  }

  protected updated(changed: PropertyValues): void {
    super.updated(changed);
    this.observeMainSize();
    this.observeMobileChrome();
    this.syncPageInsets();
    if (changed.has('hasOverlay')) {
      setCustomState(this.internals, 'overlay', this.hasOverlay);
      if (this.hasOverlay) {
        OverlayManager.openLayer(this, this.handleOverlayEscape);
        void this.focusOverlay();
      } else if (changed.get('hasOverlay') === true) {
        OverlayManager.closeLayer(this);
        this.restoreOverlayFocus();
      }
    }
  }

  protected firstUpdated(changedProperties: PropertyValues): void {
    super.firstUpdated(changedProperties);
    this.warnIfUnsized();
  }

  /**
   * 개발 모드 사용 안내: 이 셸은 `:host { height: 100% }` 로 부모를 채우는데, 부모(커스텀
   * root)에 높이가 없으면 걸릴 곳이 없어 자기 크롬 높이(실측 약 133px)로 앉는다 — 오류도 경고도 없이
   * 라우트 콘텐츠 영역이 몇 줄짜리 띠가 된다. 첫 배치 뒤 한 번 재서 알린다.
   * 임계값은 규칙이라 손으로 쓴다 — 앱 셸이 200px 보다 낮은 것이 의도인 경우는 없다.
   * 경고 자체는 components 의 공유 규약(네임스페이스 · DEV 한정 · 키당 한 번)을 쓴다.
   */
  private readonly unsizedWarnKey = `unsized:${++instanceSeq}`;

  private warnIfUnsized(): void {
    if (process.env.NODE_ENV === 'production') return;
    requestAnimationFrame(() => {
      if (!this.isConnected) return;
      const height = this.getBoundingClientRect().height;
      if (height >= 200) return;
      devWarn(
        this.unsizedWarnKey,
        `u-sidebar-layout is only ${Math.round(height)}px tall — its height: 100% found no sized ancestor, ` +
        'so the shell sits at its own chrome height and the route area has almost no room. Give the root element a height ' +
        '(e.g. #app { height: 100vh } — app.load() does this for document.body).',
      );
    });
  }

  render() {
    if (!this.config) return nothing;

    const main = filterSidebarItems(this.config.main ?? [], this.config.hasPermission);
    const footer = filterSidebarItems(this.config.footer ?? [], this.config.hasPermission);
    const bar = this.renderMobileBar(main, footer);
    const mobile = this.state.startsWith('mobile');

    return html`
      <!-- 반복 영역 건너뛰기(WCAG 2.4.1) — 셸의 첫 Tab. 포커스될 때만 보인다. -->
      <a class="skip-link" part="skip-link" href="#" @click=${this.handleSkipLinkClick}>
        ${getLocaleStrings(this.locale || undefined).skipToContent}
      </a>

      <!-- Mobile Header -->
      <header class="mobile-header" part="mobile-header" ?hidden="${!mobile || (bar !== nothing && this.config.mobileHeader === false)}">
        ${this.renderLogo()}
        <span class="title">
          <slot name="mobile-title">${this.config.title}</slot>${this.renderTitleBadge()}
        </span>
        ${mobile ? this.renderActions('mobile-actions') : nothing}
        <div class="mobile-actions" part="mobile-actions" ?hidden=${!this.hasMobileActions}>
          <slot name="mobile-actions" @slotchange=${this.handleMobileActionsSlotChange}></slot>
        </div>
        ${bar !== nothing ? nothing : html`
          <u-button class="toggler" appearance="plain"
            aria-label=${getLocaleStrings(this.locale || undefined).toggleMobileMenu}
            ${delegate('click', this.handleToggleButtonClick)}>
            <u-icon
              lib=${this.icon('lib')}
              name=${this.state === 'mobile-open' ? this.icon('close') : this.icon('menu')}
            ></u-icon>
          </u-button>
        `}
      </header>

      <!-- Sidebar -->
      <aside class="sidebar ${this.settling ? 'settling' : ''}" part="sidebar" state="${this.state}"
        .style=${`--_mobile-header-block-size: ${this.mobileHeaderBlockSize}px; --_mobile-bar-block-size: ${bar === nothing ? 0 : this.mobileBarBlockSize}px`}>
        <!-- Sidebar Header -->
        <div class="sidebar-header" part="sidebar-header">
          ${this.renderLogo()}
          <span class="title" ?hidden=${this.state === 'slim'}>
            ${this.config.title}${this.renderTitleBadge()}
            ${this.config.subtitle ? html`<span class="subtitle" part="subtitle">${this.config.subtitle}</span>` : nothing}
          </span>
          ${this.config.slim === false ? nothing : html`
            <u-button class="toggler" appearance="plain"
              aria-label=${getLocaleStrings(this.locale || undefined).toggleSidebar}
              ${delegate('click', this.handleToggleButtonClick)}>
              <u-icon
                lib=${this.icon('lib')}
                name=${this.icon('sidebarToggle')}
              ></u-icon>
            </u-button>
          `}
        </div>

        <!-- Sidebar Navigation Menu -->
        <nav class="sidebar-main" part="sidebar-main" scrollable
          aria-label=${this.config.mainAriaLabel ?? nothing}>
          ${repeat(main,
            (_, idx) => idx,
            (item) => this.renderItem(item))}
        </nav>

        <!-- Sidebar Footer -->
        <div class="sidebar-footer" part="sidebar-footer" ?hidden=${footer.length === 0 && !this.hasSidebarFooter}>
          <slot name="sidebar-footer" @slotchange=${this.handleSidebarFooterSlotChange}></slot>
          ${repeat(footer,
            (_, idx) => idx,
            (item) => this.renderItem(item))}
        </div>
      </aside>

      <!-- Main Content -->
      <div class="page">
        ${mobile ? nothing : this.renderActions('actions')}
        <div class="main-region">
          <main class="main" part="main" scrollable tabindex=${this.mainTabStop ? '0' : '-1'} @keydown=${this._handleMainKeydown}>
            <u-progress-bar part="progress" class=${this.routeLoading ? 'loading' : ''}
              aria-hidden=${this.routeLoading ? nothing : 'true'}
              aria-label=${getLocaleStrings(this.locale || undefined).pageLoading}></u-progress-bar>

            <div class="main-content" part="main-content" ?inert=${this.hasOverlay}>
              <div class="notices ${this.hasNotice ? '' : 'empty'}" part="notices"
                role=${this.config.noticesAriaLabel ? 'region' : nothing}
                aria-label=${this.config.noticesAriaLabel ?? nothing}>
                <slot name="notice" @slotchange=${this.handleNoticeSlotChange}></slot>
              </div>
              <slot @slotchange=${this.handleMainSlotChange}></slot>
            </div>
          </main>

          <div class="overlay ${this.hasOverlay ? '' : 'empty'}" part="overlay">
            <u-button class="overlay-close" part="overlay-close" appearance="plain"
              aria-label=${getLocaleStrings(this.locale || undefined).detailClose}
              ${delegate('click', this.handleOverlayClose)}>
              <u-icon lib=${this.icon('lib')} name=${this.icon('overlayClose')}></u-icon>
            </u-button>
            <slot name="overlay" @slotchange=${this.handleOverlaySlotChange}></slot>
          </div>
        </div>
      </div>

      ${bar}

      <!-- Backdrop for modal state -->
      <div class="backdrop" ?hidden="${this.state !== 'modal'}"
        @click="${this.handleBackdropClick}"
      ></div>
    `;
  }

  /** 제목 옆 표지 — 실행 중에 준 값이 설정보다 앞선다. */
  private renderTitleBadge() {
    const text = this.titleBadge ?? this.config?.titleBadge;
    return text ? html` <span class="title-badge" part="title-badge">${text}</span>` : nothing;
  }

  /** `slot="actions"` 는 하나이고 폭에 따라 서는 자리만 다르다 — 넓으면 본문 위 행, 휴대폰이면 머리 줄. */
  private renderActions(place: 'actions' | 'mobile-actions') {
    return html`
      <div class=${place} part="actions" ?hidden=${!this.hasActions}>
        <slot name="actions" @slotchange=${this.handleActionsSlotChange}></slot>
      </div>
    `;
  }

  /** 링크의 지금 건수와 톤 — 실행 중에 준 값(`app.setNavCount`)이 설정보다 앞선다. */
  private linkCount(link: SidebarLinkConfig) {
    return {
      count: link.href in this.counts ? this.counts[link.href] : link.count,
      tone: link.href in this.countTones ? this.countTones[link.href] : link.countTone,
    };
  }

  /**
   * 휴대폰 폭의 하단 막대 — 메뉴의 링크 몇 개와 «메뉴» 단추. 무엇이 서는지는 `planMobileBar` 가 정하고, 아이콘 · 건수 ·
   * 현재 판정은 메뉴 항목의 것을 그대로 쓴다. 탭 목록이 아니라 링크의 `<nav>` 다 — 누르면 화면(주소)이 바뀐다.
   */
  private renderMobileBar(main: SidebarItem[], footer: SidebarItem[]) {
    if (!this.state.startsWith('mobile') || !this.config?.mobileBar) return nothing;
    const { links, menu, dropped } = planMobileBar(main, footer);
    if (links.length === 0) return nothing;
    if (dropped > 0) {
      devWarn(
        'mobile-bar-overflow',
        `u-sidebar-layout: ${dropped} more link(s) set mobileBar than the bottom bar has room for (four beside the menu button). ` +
        'They are still in the menu panel — choose fewer, in the order the menu lists them.',
      );
    }

    const strings = getLocaleStrings(this.locale || undefined);
    const open = this.state === 'mobile-open';
    const hidden = menu ? summarizeCounts(hiddenLinks([...main, ...footer], links).map(link => this.linkCount(link))) : undefined;
    const area = ({ mobileBar, pattern, href }: SidebarLinkConfig) => (typeof mobileBar === 'object' && mobileBar.pattern) || pattern || href;
    const current = links.filter(link => this.isMatchedLink(area(link)));
    return html`
      <nav class="mobile-bar" part="mobile-bar" aria-label=${strings.mobileBar}>
        ${repeat(links, link => link.href, link => this.renderMobileBarLink(link, current.includes(link), open))}
        ${menu ? html`
          <button class="bar-menu" type="button" aria-expanded=${open ? 'true' : 'false'} @click=${this.handleToggleButtonClick}>
            <span class="bar-cell ${open || current.length === 0 ? 'current' : ''}">
              <span class="bar-icon">
                <u-icon lib=${this.icon('lib')} name=${open ? this.icon('close') : this.icon('menu')}></u-icon>
              </span>
              <span class="bar-label">${strings.mobileBarMenu}</span>
              ${hidden ? html` <span class="count-text">${hidden.text}</span>${renderCountMark(hidden.mark, hidden.tone)}` : nothing}
            </span>
          </button>
        ` : nothing}
      </nav>
    `;
  }

  private renderMobileBarLink(link: SidebarLinkConfig, selected: boolean, menuOpen: boolean) {
    const own = typeof link.mobileBar === 'object' ? link.mobileBar : undefined;
    // 막대용 아이콘은 이름과 lib 이 한 짝이다 — lib 을 안 적었으면 메뉴 항목의 것을 쓴다.
    const icon = own?.icon ?? link.icon;
    const lib = own?.lib ?? link.lib;
    const { count, tone } = this.linkCount(link);
    return html`
      <u-link class="bar-link"
        .href=${link.href || '#'}
        .navigate=${link.navigate}
        .target=${link.target}
        aria-current=${selected ? 'page' : nothing}
        ${delegate('click', this.handleMobileBarLinkClick)}>
        <span class="bar-cell ${selected && !menuOpen ? 'current' : ''}">
          <span class="bar-icon"><u-icon .lib=${lib} .name=${icon} .fallback=${DEFAULT_NAV_ICON}></u-icon></span>
          <span class="bar-label">${own?.label ?? link.label}</span>
          ${count === undefined || count === null || count === ''
            ? nothing
            : countMark(count) === ''
              // 긴 낱말은 옆 칸을 덮는다 — 점으로 보이고 글은 이름에 남긴다.
              ? html` <span class="count-text">${count}</span>${renderCountMark('', tone)}`
              : html` <span class="bar-count" tone=${tone ?? nothing}>${count}</span>`}
          ${link.target === '_blank'
            ? html`<span class="new-tab-hint">${getLocaleStrings(this.locale || undefined).opensInNewTab}</span>`
            : nothing}
        </span>
      </u-link>
    `;
  }

  /** 막대의 링크는 열린 패널을 닫는다 — 지금 화면의 링크를 누르면 라우트가 바뀌지 않아 `route-begin` 이 오지 않는다. */
  private handleMobileBarLinkClick = () => {
    if (this.state === 'mobile-open') this.state = 'mobile';
  };

  /**
   * `type: 'menu'` — 트리거와 팝업을 **같은 섀도 루트** 에 함께 그린다(팝오버의 `for` 는 섀도 경계를 넘지 못한다 —
   * 종전 `SidebarButtonConfig.id` 가 약속하고 지키지 못한 자리). 배치는 셸 상태가 정한다: 모바일 패널은 화면 폭을
   * 거의 다 차지해 옆에 자리가 없으므로 아래로, 그 밖에는 사이드바 옆으로.
   */
  private renderMenu(item: SidebarMenuConfig) {
    const menuId = this.menuId(item);
    const placement = this.state === 'mobile' || this.state === 'mobile-open' ? 'bottom-start' : this.besidePlacement();
    return html`
      <u-sidebar-button
        id=${menuId}
        haspopup="menu"
        .expanded=${this.openMenu === menuId}
        ?compact=${this.state === 'slim'}
        .icon="${item.icon}"
        .lib="${item.lib}"
        .label="${item.label}"
        .avatar=${item.avatar}
        .description=${item.description}
      ></u-sidebar-button>
      <u-popover for="#${menuId}" placement=${placement} autofocus
        @show=${() => { this.openMenu = menuId; }}
        @hide=${(e: Event) => this.handleMenuHide(e, menuId)}
        @pick=${(e: CustomEvent<{ value: string }>) => this.handleMenuPick(e, item)}>
        <u-menu indicator=${item.items.some((entry) => entry.checked !== undefined) ? 'check' : 'highlight'}>
          ${repeat(item.items, (_, idx) => idx, (entry, idx) => html`
            <u-menu-item value=${String(idx)} role=${entry.checked === undefined ? 'menuitem' : 'menuitemradio'} ?selected=${entry.checked === true} ?disabled=${entry.disabled === true}>
              ${entry.icon ? html`<u-icon slot="prefix" .lib=${entry.lib} .name=${entry.icon}></u-icon>` : nothing}
              ${entry.label}
            </u-menu-item>
          `)}
        </u-menu>
      </u-popover>
    `;
  }

  private menuId(item: SidebarMenuConfig | SidebarGroupConfig): string {
    let id = this.menuIds.get(item);
    if (!id) {
      id = `u-sidebar-menu-${++SidebarLayout.menuSeq}`;
      this.menuIds.set(item, id);
    }
    return id;
  }

  /** 사이드바의 «끝 쪽» — 사이드바가 오른쪽에 서는 RTL 에서는 왼쪽(floating-ui 의 side 는 물리 방향이다). */
  private besidePlacement(): 'left-start' | 'right-start' {
    return getComputedStyle(this).direction === 'rtl' ? 'left-start' : 'right-start';
  }

  /**
   * 접힌 레일의 묶음 — 머리를 누르면 그 묶음의 링크들이 옆에 뜬다. `role="menu"` 가 아니라 링크의 목록이다: 새 탭으로 열기 ·
   * 주소 복사 · 현재 화면 표시가 펼친 사이드바와 같다. DOM 에서 머리 바로 뒤라 Tab 순서도 이어진다.
   */
  private renderGroupList(item: SidebarGroupConfig, menuId: string) {
    return html`
      <u-popover class="group-popover" for="#${menuId}" placement=${this.besidePlacement()} .offset=${12} shift
        @show=${(e: Event) => { this.openMenu = menuId; void this.focusGroupList(e.currentTarget as HTMLElement & { updateComplete: Promise<unknown> }); }}
        @hide=${(e: Event) => this.handleMenuHide(e, menuId)}
        @focusout=${this.handleGroupListFocusOut}
        @click=${this.handleGroupListClick}>
        <div class="group-list" part="group-list" role="group" aria-labelledby="${menuId}-title">
          <div class="group-list-title" id="${menuId}-title">${item.label}</div>
          ${repeat(item.items, (_, idx) => idx, (link) => this.renderLink(link, false))}
        </div>
      </u-popover>
    `;
  }

  /** 열린 목록의 현재 화면(없으면 첫 링크)으로 포커스를 옮긴다 — `show` 는 열리기 직전에 온다. */
  private async focusGroupList(popover: HTMLElement & { updateComplete: Promise<unknown> }): Promise<void> {
    await Promise.resolve();
    await popover.updateComplete;
    const link = popover.querySelector<SidebarLink>('u-sidebar-link[selected]') ?? popover.querySelector<SidebarLink>('u-sidebar-link');
    link?.focus();
  }

  /** 포커스가 목록 밖으로 나가면 닫는다 — 떠 있는 목록이 다음 포커스 자리를 덮지 않게. */
  private handleGroupListFocusOut = (e: FocusEvent) => {
    const popover = e.currentTarget as HTMLElement & { hide(): Promise<boolean> };
    const to = e.relatedTarget as Node | null;
    if (to && !popover.contains(to) && !(to instanceof HTMLElement && to.id === popover.getAttribute('for')?.slice(1))) void popover.hide();
  };

  /** 링크로 옮겨 가면 닫는다 — 새 탭으로 여는 누름은 목록을 남긴다. 지금 화면의 링크는 `route-begin` 이 오지 않아 여기서 닫는다. */
  private handleGroupListClick = (e: MouseEvent) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || !(e.target instanceof Element) || !e.target.closest('u-sidebar-link')) return;
    void (e.currentTarget as HTMLElement & { hide(): Promise<boolean> }).hide();
  };

  /** 항목을 고르면 그 동작을 부르고 닫는다 — 포커스는 닫힘 처리(`handleMenuHide`)가 트리거로 되돌린다. */
  private handleMenuPick(e: CustomEvent<{ value: string }>, item: SidebarMenuConfig) {
    const entry = item.items[Number(e.detail.value)];
    if (!entry || entry.disabled) return;
    const popover = e.currentTarget as HTMLElement & { hide(): Promise<void> };
    void popover.hide();
    entry.onClick?.(e);
  }

  /**
   * 닫힐 때 포커스가 팝업 안에 있었다면 트리거로 돌린다(APG 메뉴 버튼 — Escape · 항목 선택). 바깥을 눌러 닫힌
   * 경우에는 포커스가 이미 그 바깥 자리로 갔으므로 건드리지 않는다.
   */
  private handleMenuHide(e: Event, menuId: string) {
    if (this.openMenu === menuId) this.openMenu = null;
    const popover = e.currentTarget as HTMLElement;
    const active = deepActiveElement();
    if (active && composedContains(popover, active)) {
      this.shadowRoot?.querySelector<HTMLElement>(`#${menuId}`)?.focus();
    }
  }

  /** 사이드바 아이템 렌더링 */
  private renderItem(item: SidebarItem): unknown {
    if (!item) return nothing;

    if(item.type === 'html') {
      const content = item.render(this.state);
      // html-sink: 문서화된 HTML 계약 — `type: 'html'` 항목의 `render` 는 개발자가 쓰는 마크업이다
      return typeof content === 'string'
        ? unsafeHTML(content)
        : html`${content}`;
    } else if(item.type === 'button') {
      return html`
        <u-sidebar-button
          ?compact=${this.state === 'slim'}
          .icon="${item.icon}"
          .lib="${item.lib}"
          .label="${item.label}"
          .styles="${item.styles}"
          .shortcut=${item.shortcut}
          .showShortcut=${item.showShortcut === true && !this.state.startsWith('mobile')}
          .pressed=${typeof item.pressed === 'function' ? item.pressed() : item.pressed}
          ${delegate('click', (event: Event) => this.handleButtonItemClick(item, event))}
        ></u-sidebar-button>
      `;
    } else if(item.type === 'menu') {
      return this.renderMenu(item);
    } else if(item.type === 'link') {
      return this.renderLink(item, this.state === 'slim');
    } else if(item.type === 'section') {
      return html`
        <u-sidebar-section
          ?compact=${this.state === 'slim'}
          .mainTitle="${item.title}"
          .subTitle="${item.subTitle}"
          .styles="${item.styles}">
          ${repeat(item.items,
            (_, idx) => idx,
            (subItem) => this.renderItem(subItem))}
        </u-sidebar-section>
      `;
    } else if(item.type === 'group') {
      const selected = item.items.some(i => this.isMatchedLink(i.pattern || i.href));
      const slim = this.state === 'slim';
      const menuId = this.menuId(item);
      const kept = item.key === undefined ? undefined : this.groupFolds[item.key];
      return html`
        <u-sidebar-group
          id=${menuId}
          ?compact=${slim}
          ?selected=${selected}
          .folded=${kept ?? item.collapsed ?? true}
          .listOpen=${this.openMenu === menuId}
          .onFold=${(collapsed: boolean) => this.keepGroupFold(item, collapsed)}
          .summary=${summarizeCounts(item.items.map(link => this.linkCount(link)))}
          .icon="${item.icon}"
          .lib="${item.lib}"
          .label="${item.label}"
          .styles="${item.styles}">
          ${slim ? nothing : repeat(item.items,
            (_, idx) => idx,
            (subItem) => this.renderItem(subItem))}
        </u-sidebar-group>
        ${slim ? this.renderGroupList(item, menuId) : nothing}
      `;
    } else {
      return nothing;
    }
  }

  private renderLink(item: SidebarLinkConfig, compact: boolean) {
    const { count, tone } = this.linkCount(item);
    return html`
      <u-sidebar-link
        ?compact=${compact}
        ?selected=${this.isMatchedLink(item.pattern || item.href)}
        .icon="${item.icon}"
        .lib="${item.lib}"
        .label="${item.label}"
        .href="${item.href}"
        .pattern="${item.pattern}"
        .navigate="${item.navigate}"
        .target="${item.target}"
        .count=${count}
        .countTone=${tone}
        .styles="${item.styles}"
      ></u-sidebar-link>
    `;
  }

  /** 현재 경로와 패턴 매칭 여부 확인 */
  private isMatchedLink = (pattern: string | URLPattern) => {
    if (this.currentPath === null) return false;
    if (!pattern) return false;

    pattern = typeof pattern === 'string'
      ? new URLPattern(pattern, window.location.origin)
      : pattern;
    return pattern.test(this.currentPath, window.location.origin);
  }

  /**
   * 버튼 항목 클릭 — 소비자의 `onClick` 을 부른 뒤 다시 그린다. 켬/끔 버튼(`pressed`)은 그 클릭이 상태를 바꾸는 것이
   * 흔하고, 설정 객체의 값이나 함수의 결과는 셸이 렌더할 때만 읽힌다.
   */
  private handleButtonItemClick(item: SidebarButtonConfig, event: Event) {
    const result = item.onClick?.(event) as unknown;
    this.requestUpdate();
    if (result instanceof Promise) void result.finally(() => this.requestUpdate());
  }

  /** 브랜드 로고 클릭 핸들러: `href` 지정 시 해당 경로로, 아니면 홈으로 이동 */
  /**
   * 로고 렌더링: 아이콘명(문자열, 기존 동작) | 이미지({src,alt,href}) | 커스텀 렌더 함수.
   *
   * 🔴로고는 홈(또는 `href`)으로 가는 **링크**다 — 종전엔 클릭만 받는 `img`·`span`·`u-icon` 이라 키보드로 닿지 않았고
   *   보조기술에 링크로 드러나지 않았다. `u-link` 는 `href` 가 없으면 basepath 로 SPA 이동하므로 종전 `app.navigate('')` 와 같다.
   */
  /**
   * 셸이 **자기 chrome 으로** 그리는 아이콘의 기본값 — 전부 `internal` 번들이라 네트워크를 타지 않는다.
   *
   * 🔴**0.24.0 이전에는 토글러 둘이 `bootstrap`(= jsdelivr CDN 조회)이었다.** 소비앱이 자기
   * 아이콘을 빌드 시점에 전부 구워 등록해도 **셸이 쓰는 것만은 그 등록을 타지 않아**, 폐쇄망
   * 배포에서 사이드바 토글이 빈 채로 남고 매번 실패하는 요청이 쌓였다. ⚠그리고 셸이 스스로
   * 갈려 있었다 — 오버레이 닫기는 `internal`, 모바일 닫기는 `bootstrap` 이라 **한 셸이 서로
   * 다른 X 를 둘 그렸다.**
   */
  private static readonly DEFAULT_ICONS = {
    lib: 'internal',
    menu: 'menu-2',
    close: 'x',
    sidebarToggle: 'layout-sidebar',
    overlayClose: 'x',
  } as const;

  /** 설정이 준 값이 있으면 그것을, 없으면 기본값을 돌려준다(키 단위 부분 오버라이드). */
  private icon(slot: keyof typeof SidebarLayout.DEFAULT_ICONS): string {
    return this.config?.icons?.[slot] ?? SidebarLayout.DEFAULT_ICONS[slot];
  }

  private renderLogo() {
    const logo = this.config?.logo;
    // 아이콘·커스텀 로고는 이름이 없으므로 앱 제목을 링크 이름으로 준다(이미지형은 `alt` 가 이름이다).
    const name = this.config?.title ?? 'Home';

    if (!logo || typeof logo === 'string') {
      // ⚠이름을 줬는데 해석에 실패하면(404 · 없는 이름) 로고가 0×0 으로 사라져 **홈으로 가는 수단**이 조용히
      //   없어진다 — 접힌(slim) 사이드바에서는 로고와 토글만 남는다. 내비 항목과 같은 폴백을 건다.
      //   로고를 아예 주지 않은 경우는 아무것도 그리지 않는다 — 요소도 두지 않는다. 종전의 빈 `u-icon`
      //   자리표시자는 0 폭이어도 flex `gap` 을 하나 먹어 제목 앞에 유령 간격을 만들었고, 아이콘이 로드
      //   전부터 1em 상자를 예약하게 되자(components 1.46.0) 보이지 않는 24px 상자가 됐다.
      if (!logo) return nothing;
      return html`
        <u-link class="logo-link" part="logo" aria-label=${name}>
          <u-icon class="logo"
            .name="${logo}"
            .fallback=${DEFAULT_NAV_ICON}
          ></u-icon>
        </u-link>
      `;
    }
    if (typeof logo === 'object' && 'icon' in logo) {
      return html`
        <u-link class="logo-link" part="logo" aria-label=${name}>
          <u-icon class="logo"
            .lib=${logo.lib}
            .name="${logo.icon}"
            .fallback=${DEFAULT_NAV_ICON}
          ></u-icon>
        </u-link>
      `;
    }
    if (typeof logo === 'object' && 'text' in logo) {
      // 보이는 글자가 이름에 들어 있어야 한다(WCAG 2.5.3) — 제목이 품고 있으면 제목만, 아니면 앞에 붙인다.
      const title = this.config?.title ?? '';
      return html`
        <u-link class="logo-link" part="logo" .href=${logo.href} aria-label=${title.includes(logo.text) ? title : `${logo.text} ${title}`.trim()}>
          <span class="logo-text">${logo.text}</span>
        </u-link>
      `;
    }
    if (typeof logo === 'function') {
      const content = logo(this.state);
      // 이 상태에는 로고를 두지 않겠다는 뜻 — 링크까지 그리지 않는다. 빈 링크는 보이지 않는 채 Tab 순서에 남는다.
      if (content === undefined || content === null || content === nothing || content === '') return nothing;
      return html`
        <u-link class="logo-link" part="logo" aria-label=${name}>
          <span class="logo">
            <!-- html-sink: documented HTML contract — a logo function returns markup the developer writes -->
            ${typeof content === 'string' ? unsafeHTML(content) : content}
          </span>
        </u-link>
      `;
    }
    return html`
      <u-link class="logo-link" part="logo" .href=${logo.href} aria-label=${logo.alt ? nothing : name}>
        <img class="logo"
          src="${logo.src}"
          alt="${logo.alt ?? ''}"
        />
      </u-link>
    `;
  }

  /**
   * 이 레이아웃이 마지막으로 받은 화면 크기.
   *
   * 크기 «전환» 은 `screen-resize` 이벤트로 받으므로 토글도 같은 출처를 읽어야 한다.
   * 종전에는 토글이 싱글턴 `app.screen` 을 읽었는데, 그것은 `app.load()` 가 옵저버를 만들
   * 때만 존재한다 — `/react` 처럼 레이아웃과 `ScreenObserver` 를 직접 조립하면 항상 비어
   * `'large'` 로 떨어졌고, 모바일 폭에서 메뉴를 열면 데스크톱 사이드바가 펼쳐졌다.
   * `app.screen` 은 이벤트를 아직 못 받았을 때의 폴백으로만 남긴다.
   */
  private screenSize?: ScreenSize;
  /**
   * 첫 화면 크기 판독은 «바뀜» 이 아니라 출발점이다 — 그 상태로 옮겨 가는 동안 전환을 끈다. 끄지 않으면 휴대폰으로 연 앱의 첫
   * 프레임에서 데스크톱 사이드바가 위로 미끄러져 사라졌다(`default` → `mobile` 이 토글처럼 움직였다). 그 뒤의 바뀜은 움직인다.
   */
  @state() private settling = false;

  /**
   * 넓은 폭에서 사용자가 고른 «펼침 / 접힘». 폭이 정하는 상태(중간 폭의 slim · modal, 모바일)는 여기에 들지 않는다 —
   * 창을 좁혔다 넓히면 이 선택으로 돌아온다.
   */
  private wideChoice?: 'default' | 'slim';
  private storage?: BrowserStorage;
  /** 지금 `storage` 를 만든 옵션 — 설정 객체가 같은 저장 위치로 다시 오면(언어 바꿈 등) 다시 읽지 않는다. */
  private storeSignature?: string;
  /** 사용자가 접거나 편 묶음(`key` 를 가진 것만) — 값은 접힘. 지금 메뉴에 없는 묶음(권한)의 것도 남겨 둔다. */
  @state() private groupFolds: Record<string, boolean> = {};
  /** 남겨 둔 접힘을 다 읽은 때 — 그 전에 쓰면 아직 못 읽은 것을 지운다. */
  private groupFoldsRead: Promise<void> = Promise.resolve();

  private keepGroupFold(item: SidebarGroupConfig, collapsed: boolean): void {
    if (item.key === undefined) return;
    this.groupFolds = { ...this.groupFolds, [item.key]: collapsed };
    const storage = this.storage;
    if (storage) void this.groupFoldsRead.then(() => storage.set(SIDEBAR_GROUPS_STORE_KEY, JSON.stringify(this.groupFolds)));
  }

  /**
   * `config.store` 를 잇고 남겨 둔 선택을 되살린다. `localStorage` 읽기는 마이크로태스크 안에서 끝나므로 첫 그림 전에
   * 자리를 잡는다. 읽는 사이에 사용자가 이미 골랐으면 그 선택이 이긴다.
   */
  private connectStore(): void {
    const options = this.config?.store || undefined;
    const signature = options && JSON.stringify(options);
    if (signature === this.storeSignature) return;
    this.storeSignature = signature;
    this.storage = undefined;
    if (!options) return;
    try {
      this.storage = new BrowserStorage(options);
    } catch (error) {
      console.warn('[@iyulab/modern-app] <u-sidebar-layout>: the sidebar choice is not kept:', error);
      return;
    }
    const storage = this.storage;
    void storage.get(SIDEBAR_STORE_KEY).then((saved) => {
      if (storage !== this.storage || this.config?.slim === false || this.wideChoice || (saved !== 'slim' && saved !== 'default')) return;
      this.wideChoice = saved;
      if ((this.screenSize ?? app.screen) === 'large') this.state = saved;
    });
    this.groupFoldsRead = storage.get(SIDEBAR_GROUPS_STORE_KEY).then((saved) => {
      if (storage === this.storage) this.groupFolds = { ...parseGroupFolds(saved), ...this.groupFolds };
    });
  }

  /** 사이드바 토글 핸들러 */
  private handleToggleButtonClick = () => {
    const size = this.screenSize ?? app.screen ?? 'large';
    if (size === 'large') {
      this.state = this.state === 'default' ? 'slim' : 'default';
      this.wideChoice = this.state === 'slim' ? 'slim' : 'default';
      void this.storage?.set(SIDEBAR_STORE_KEY, this.wideChoice);
    } else if (size === 'medium') {
      this.state = this.state === 'slim' ? 'modal' : 'slim';
    } else if (size === 'small') {
      this.state = this.state === 'mobile' ? 'mobile-open' : 'mobile';
    } else {
      console.warn('[@iyulab/modern-app] unknown screen size:', size);
    }
  }

  /** 
   * 모달 상태에서 사이드바 닫기
   */
  private handleBackdropClick = () => {
    this.state = 'slim';
  }

  /** 라우트 변경 시작 핸들러 */
  private handleRouteBegin = (event: RouteBeginEvent) => {
    this.endRouteLoading();
    this.routeLoading = true;
    this.progressBarEl.value = 0;
    if (this.state === 'modal') {
      this.state = 'slim';
    }
    if (this.state === 'mobile-open') {
      this.state = 'mobile';
    }
    this.currentPath = event.context.path;
  }

  /** 라우트 변경 진행 핸들러 */
  private handleRouteProgress = (event: RouteProgressEvent) => {
    this.progressBarEl.value = event.progress;
  }

  /** 막대를 채우고, 채워진 것이 보인 뒤 걷는다. */
  private endRouteLoadingSoon(): void {
    this.progressBarEl.value = 100;
    clearTimeout(this.routeLoadingTimer);
    this.routeLoadingTimer = setTimeout(() => this.endRouteLoading(), 300);
  }

  private endRouteLoading(): void {
    clearTimeout(this.routeLoadingTimer);
    this.routeLoading = false;
    // 첫 렌더 전에는 막대가 없다.
    if (this.progressBarEl) this.progressBarEl.status = 'default';
  }

  /** 라우트 변경 완료 핸들러 */
  private handleRouteDone = (event: RouteDoneEvent) => {
    this.immersive = event.context.metadata?.shell === 'hidden';
    // 화면이 자기 바탕을 정한다(`metadata.theme`) — 선호는 건드리지 않고(Theme.override), 떠나면 걷는다.
    const theme = event.context.metadata?.theme;
    const wanted = theme === 'dark' || theme === 'light' ? theme : null;
    if (wanted || this.routeTheme) Theme.override(wanted);
    this.routeTheme = wanted !== null;
    this.endRouteLoadingSoon();
    const main = this.shadowRoot?.querySelector<HTMLElement>('.main');
    if (main) {
      this.config?.scrollBehavior?.(event.context, main);
      void this.focusRoute(main);
      requestAnimationFrame(this.syncMainTabStop);
    }
  }

  /**
   * 본문과 그 내용의 크기가 바뀌면(넘침 · 내용이 그려짐) 탭 정지를 다시 판정한다. 본문이 처음 그려질 때 한 번 건다.
   * ⚠`.main-content` 는 `display: contents` 라 상자가 없다 — 관찰 대상은 슬롯에 배정된 요소들이고, 배정이 바뀔 때마다 다시 건다.
   */
  private observeMainSize(): void {
    if (this.mainSizeObserver || typeof ResizeObserver === 'undefined') return;
    const main = this.shadowRoot?.querySelector<HTMLElement>('.main');
    if (!main) return;
    this.mainSizeObserver = new ResizeObserver(() => {
      this.syncMainTabStop();
      this.syncPageInsets();
    });
    this.mainSizeObserver.observe(main);
    this.observeContentSize();
  }

  /**
   * 본문 스크롤 상자의 안쪽 여백을 그 안의 화면에 알린다(`--u-page-inset-block-end` · `-inline-start` · `-inline-end`) —
   * 스크롤 상자의 가장자리까지 닿아야 하는 것(`u-action-bar docked`)이 그만큼을 되돌린다. 화면은 셸의 여백을 알 수 없고
   * (`--app-main-padding` 은 축약 한 값이라 CSS 로 쪼갤 수 없다) 셸만 안다. 값이 같으면 쓰지 않는다.
   */
  private syncPageInsets(): void {
    const main = this.shadowRoot?.querySelector<HTMLElement>('.main');
    if (!main) return;
    const computed = getComputedStyle(main);
    const insets = {
      '--u-page-inset-block-end': computed.paddingBlockEnd,
      '--u-page-inset-inline-start': computed.paddingInlineStart,
      '--u-page-inset-inline-end': computed.paddingInlineEnd,
    };
    for (const [name, value] of Object.entries(insets)) {
      if (main.style.getPropertyValue(name) !== value) main.style.setProperty(name, value);
    }
  }

  /** 머리 줄과 하단 막대의 높이를 따라간다 — 패널이 그 사이에 선다. 막대는 설정 · 상태에 따라 생기고 사라지므로 그때마다 다시 건다. */
  private observeMobileChrome(): void {
    if (typeof ResizeObserver === 'undefined') return;
    const header = this.shadowRoot?.querySelector<HTMLElement>('.mobile-header');
    if (!header) return;
    if (!this.mobileChromeObserver) {
      this.mobileChromeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const size = entry.borderBoxSize?.[0]?.blockSize ?? entry.target.getBoundingClientRect().height;
          if (entry.target === this.observedBar) {
            this.mobileBarBlockSize = size;
            this.publishInset('bottom', entry.target, size);
          } else if (entry.target === header) {
            this.mobileHeaderBlockSize = size;
            this.publishInset('top', entry.target, size);
          }
        }
      });
      this.mobileChromeObserver.observe(header);
    }
    const bar = this.shadowRoot?.querySelector<HTMLElement>('.mobile-bar') ?? null;
    if (bar === this.observedBar) return;
    if (this.observedBar) this.mobileChromeObserver.unobserve(this.observedBar);
    this.observedBar = bar;
    if (bar) this.mobileChromeObserver.observe(bar);
    else this.clearInset('bottom');
  }

  private readonly publishedInsets = new Set<ViewportEdge>();

  /**
   * 화면에 떠 있는 알림(`Toast`)이 머리 줄 · 막대를 덮지 않게 그 높이를 문서에 알린다. 알림은 셸 밖(body)에 서므로 셸 안쪽 값으로는
   * 닿지 않는다. 화면 끝에 닿은 것만 알린다 — 화면의 일부에 그린 셸(미리 보기)의 것은 알림의 자리와 무관하다. 넓은 화면 · 전체 화면
   * 라우트 · 인쇄에서 사라지면 크기가 0 이 되어 걷힌다.
   */
  private publishInset(edge: ViewportEdge, el: Element, size: number): void {
    const box = el.getBoundingClientRect();
    const docked = edge === 'top' ? box.top <= 1 : box.bottom >= window.innerHeight - 1;
    if (size <= 0 || !docked) {
      this.clearInset(edge);
      return;
    }
    document.documentElement.style.setProperty(VIEWPORT_INSET[edge], `${size}px`);
    this.publishedInsets.add(edge);
  }

  private clearInset(edge: ViewportEdge): void {
    if (this.publishedInsets.delete(edge)) document.documentElement.style.removeProperty(VIEWPORT_INSET[edge]);
  }

  private observedContent: Element[] = [];

  private observeContentSize(): void {
    const observer = this.mainSizeObserver;
    if (!observer) return;
    for (const el of this.observedContent) observer.unobserve(el);
    this.observedContent = [...this.noticeContent(), ...this.routeContent()];
    for (const el of this.observedContent) observer.observe(el);
  }

  private handleMainSlotChange = (): void => {
    this.observeContentSize();
    this.syncMainTabStop();
  };

  private syncMainTabStop = (): void => {
    const main = this.shadowRoot?.querySelector<HTMLElement>('.main');
    if (!main) return;
    const overflows = main.scrollHeight > main.clientHeight + 1 || main.scrollWidth > main.clientWidth + 1;
    const reachable = overflows && !!querySelectorDeep(
      [...this.noticeContent(), ...this.routeContent()],
      '*',
      (el) => isFocusCandidate(el) && el.tabIndex >= 0,
    );
    this.mainTabStop = overflows && !reachable;
  };

  /** 공지 슬롯에 배정된 요소들 */
  private noticeContent(): Element[] {
    const slot = this.shadowRoot?.querySelector<HTMLSlotElement>('slot[name="notice"]');
    return slot?.assignedElements({ flatten: true }) ?? [];
  }

  /** 라우트 본문(기본 슬롯)에 배정된 요소들 */
  private routeContent(): Element[] {
    const slot = this.shadowRoot?.querySelector<HTMLSlotElement>('.main-content > slot:not([name])');
    return slot?.assignedElements({ flatten: true }) ?? [];
  }

  /**
   * 라우트 완료 후 포커스 — 오버레이 패널과 같은 규칙이다.
   * ① 화면이 이미 본문 안으로 옮겨 두었으면 건드리지 않는다
   * ② 본문 안의 `[autofocus]`(섀도 경계 안쪽까지)
   * ③ 그 밖에는 `.main` — 마우스 없이 키보드로 스크롤할 수 있고, 새 화면의 시작이 된다.
   * 오버레이가 열려 있으면 아무것도 하지 않는다 — 아래 라우트는 inert 이고 사용자의 포커스는 패널에 있다.
   *
   * 판정은 본문 요소들의 첫 렌더를 기다린 뒤에 한다 — `route-done` 은 화면이 자기 템플릿을
   * 그리기 전에 올 수 있고, 그때 찾으면 `[autofocus]` 가 아직 없다.
   */
  private async focusRoute(main: HTMLElement): Promise<void> {
    const content = this.routeContent();
    await Promise.all(content.map(el => (el as { updateComplete?: Promise<unknown> }).updateComplete));
    if (this.hasOverlay || !main.isConnected) return;

    const active = deepActiveElement();
    if (active && content.some(el => composedContains(el, active))) return;

    this.focusContentStart(content, main);
  }

  /** 본문의 시작으로 포커스 — 화면이 선언한 `[autofocus]`, 없으면 본문(`main`) 자체. */
  private focusContentStart(content: Element[], main: HTMLElement): void {
    const declared = querySelectorDeep(content, '[autofocus]', isFocusCandidate);
    declared?.focus();
    const now = deepActiveElement();
    if (declared && now && composedContains(declared, now)) return;
    main.focus({ preventScroll: true });
  }

  /** «본문 바로가기» — 라우트 완료와 같은 규칙으로 본문의 시작에 포커스를 둔다(`#517`). */
  private handleSkipLinkClick = (e: Event) => {
    e.preventDefault();
    const main = this.shadowRoot?.querySelector<HTMLElement>('.main');
    if (main) this.focusContentStart(this.hasOverlay ? [] : this.routeContent(), main);
  };

  /** 라우트 에러 핸들러 */
  private handleRouteError = (_: RouteDoneEvent) => {
    // u-progress-bar 가 제공하는 status 를 쓴다. 종전에는 API 에 없는 `error` 속성을
    // 세우고 색을 자체 CSS 로 덮었는데, 그러면 컴포넌트의 위험색 규약(--u-danger-color)
    // 대신 다른 명도 단이 칠해지고 버퍼 색은 정정되지 않은 채 남는다.
    this.progressBarEl.status = 'error';
    this.endRouteLoadingSoon();
  }

  private handleOverlaySlotChange = (e: Event) => {
    const open = slotHasContent(e.target as HTMLSlotElement);
    if (open && !this.hasOverlay) {
      const active = deepActiveElement();
      this.overlayTrigger = active && active !== document.body ? active : null;
    }
    this.hasOverlay = open;
  };

  private handleNoticeSlotChange = (e: Event) => {
    this.hasNotice = slotHasContent(e.target as HTMLSlotElement);
    this.handleMainSlotChange();
  };

  private handleMobileActionsSlotChange = (e: Event) => {
    this.hasMobileActions = slotHasContent(e.target as HTMLSlotElement);
  };

  /** 자리를 옮기면 떼어낸 쪽 슬롯도 «비었다» 는 slotchange 를 낸다 — 지금 서 있는 슬롯의 말만 듣는다. */
  private handleActionsSlotChange = (e: Event) => {
    const slot = e.target as HTMLSlotElement;
    if (slot.isConnected) this.hasActions = slotHasContent(slot);
  };

  private handleSidebarFooterSlotChange = (e: Event) => {
    this.hasSidebarFooter = slotHasContent(e.target as HTMLSlotElement);
  };

  /** 오버레이 패널에 배정된 요소들 */
  private overlayPanels(): Element[] {
    const slot = this.shadowRoot?.querySelector<HTMLSlotElement>('slot[name="overlay"]');
    return slot?.assignedElements({ flatten: true }) ?? [];
  }

  /**
   * 열린 패널로 포커스를 옮긴다 — 순서는 `UOverlayElement` 와 같다:
   * `[autofocus]` → 첫 입력 컨트롤 → (없으면) 셸의 닫기 버튼.
   * 닫기 버튼으로 떨어지는 것은 의도다 — 포커스가 `<body>` 에 남는 것보다 항상 낫고,
   * 셸이 늘 가진 유일한 컨트롤이다. 소비자가 이미 패널 안으로 옮겨 두었으면 건드리지 않는다.
   * 탐색은 섀도 경계 안쪽까지 한다 — 패널이 컴포넌트면 컨트롤은 그 섀도 루트에 있다.
   */
  private async focusOverlay(): Promise<void> {
    const panels = this.overlayPanels();
    // 패널이 컴포넌트면 그 템플릿이 그려진 뒤에 찾는다 — 슬롯 배정은 첫 렌더보다 먼저 온다.
    await Promise.all(panels.map(p => (p as { updateComplete?: Promise<unknown> }).updateComplete));
    if (!this.hasOverlay) return;
    const active = deepActiveElement();
    if (active && panels.some(p => composedContains(p, active))) return;

    const target = querySelectorDeep(panels, '[autofocus]', isFocusCandidate)
      ?? querySelectorDeep(panels, 'input, select, textarea, u-input, u-textarea, u-select, u-checkbox, u-radio, u-switch, u-slider', isFocusCandidate)
      ?? this.shadowRoot?.querySelector<HTMLElement>('.overlay-close');
    target?.focus();
  }

  /**
   * 닫힌 뒤 포커스를 연 컨트롤로 되돌린다. 포커스가 `<body>` 로 떨어졌을 때만 —
   * 소비자가 닫으며 다른 곳으로 옮겼다면 그것을 존중한다.
   * 연 컨트롤이 없으면(프로그램이 연 경우) 메인 스크롤러로 — 라우트 완료 때와 같은 자리다.
   */
  private restoreOverlayFocus(): void {
    const trigger = this.overlayTrigger;
    this.overlayTrigger = null;
    const active = deepActiveElement();
    if (active && active !== document.body) return;
    if (trigger?.isConnected) trigger.focus();
    else this.mainElement?.focus({ preventScroll: true });
  }

  /**
   * 패널 안의 Escape 는 닫기 버튼과 같은 `overlay-close` 를 낸다.
   *
   * 패널은 components 의 층 스택(`OverlayManager.openLayer`)에 선 한 층이다 — 층은 여는 순서로 쌓이고
   * Escape 한 번은 가장 위 층 하나만 닫으므로, 패널 «안» 에서 나중에 연 서랍·대화상자·팝오버가 먼저
   * 닫힌다. 종전에는 셸이 window 에서 직접 받아 «등록 순서» 가 층 순서를 거슬렀고, 그것을 다음
   * 태스크로 미룬 판정으로 메웠다 — 이제 순서는 한 곳이 정한다.
   * 비모달 패널이라 **포커스가 패널 안일 때만** 닫는다(사이드바에서 누른 Escape 는 거절 — 소비하지 않는다).
   */
  private handleOverlayEscape = (e: KeyboardEvent): boolean => {
    const overlay = this.shadowRoot?.querySelector('.overlay');
    if (!this.hasOverlay || !overlay || !e.composedPath().includes(overlay)) return false;
    this.handleOverlayClose();
    return true;
  };

  private handleOverlayClose = () => {
    this.fire('overlay-close', { cancelable: false });
  };

  /** .main 키보드 스크롤 핸들러 (WCAG 2.1 SC 2.1.1) */
  private _handleMainKeydown = (e: KeyboardEvent) => {
    // 편집 가능한 요소(input/textarea/select/contenteditable/ARIA textbox 등)에서의
    // Space·화살표·Home/End·PageUp/Down은 그 요소의 텍스트 입력·커서 이동이다.
    // 스크롤 단축키로 가로채면 입력 자체가 막히므로(예: 폼 필드에서 띄어쓰기 불가) 건너뛴다.
    // web component shadow DOM 내부의 native input까지 잡기 위해, retarget된 e.target 대신
    // composedPath()[0](조합 경로상 실제 발신 요소)을 검사한다.
    // 안쪽 위젯이 이미 쓴 키(트리·메뉴·라디오·그리드의 화살표 등)는 그 위젯의 것이다 — 함께 굴리지 않는다.
    if (e.defaultPrevented) return;
    const origin = e.composedPath()[0];
    if (origin instanceof HTMLElement && isEditableElement(origin)) return;
    // 버튼·링크 위의 Space 는 누르기다.
    if (e.key === ' ' && origin instanceof HTMLElement && isActivatable(origin)) return;

    const main = this.shadowRoot?.querySelector<HTMLElement>('.main');
    if (!main) return;
    if (!isMainTheScrollTarget(e.composedPath(), main)) return;
    const page = main.clientHeight;
    const step = 80;
    switch (e.key) {
      case ' ':
      case 'PageDown': main.scrollTop += e.shiftKey ? -page : page; break;
      case 'PageUp':   main.scrollTop -= page; break;
      case 'End':      main.scrollTop = main.scrollHeight; break;
      case 'Home':     main.scrollTop = 0; break;
      case 'ArrowDown': main.scrollTop += step; break;
      case 'ArrowUp':   main.scrollTop -= step; break;
      default: return;
    }
    e.preventDefault();
  }

  /** 화면 크기 변경에 따른 사이드바 상태 업데이트 */
  private handleScreenResize = (event: ScreenResizeEvent) => this.applyScreenSize(event.detail.size);

  private applyScreenSize(size: ScreenSize) {
    if (this.screenSize === undefined) {
      this.settling = true;
      // 새 상태가 전환 없이 그려진 뒤(두 프레임) 전환을 되돌린다 — 값이 이미 도착해 있으니 되돌려도 움직이지 않는다.
      void this.updateComplete.then(() => requestAnimationFrame(() => requestAnimationFrame(() => { this.settling = false; })));
    }
    this.screenSize = size;
    if (size === 'large') {
      this.state = this.config?.slim === false ? 'default' : (this.wideChoice ?? 'default');
    } else if (size === 'medium') {
      this.state = this.config?.slim === false ? 'default' : 'slim';
    } else if (size === 'small') {
      this.state = 'mobile';
    } else {
      console.warn('[@iyulab/modern-app] unknown screen size:', size);
    }
  }
}

/** Events `<u-sidebar-layout>` dispatches — bubbling and composed. */
export interface SidebarLayoutEventMap {
  /** The overlay's close button was pressed, or Escape with focus inside the panel. Emptying the `overlay` slot is yours. */
  'overlay-close': CustomEvent<null>;
}

/** Typed listeners for {@link SidebarLayoutEventMap} — element-scoped, the DOM's own pattern (`HTMLMediaElementEventMap`). */
// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging -- typed event listeners (the DOM's own `HTMLMediaElementEventMap` pattern): the merged addEventListener/removeEventListener overloads are implemented by EventTarget
export interface SidebarLayout {
  addEventListener<K extends keyof SidebarLayoutEventMap>(type: K, listener: (this: SidebarLayout, ev: SidebarLayoutEventMap[K]) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: SidebarLayout, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;
  removeEventListener<K extends keyof SidebarLayoutEventMap>(type: K, listener: (this: SidebarLayout, ev: SidebarLayoutEventMap[K]) => unknown, options?: boolean | EventListenerOptions): void;
  removeEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: SidebarLayout, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | EventListenerOptions): void;
  removeEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions): void;
}

declare global {
  interface HTMLElementTagNameMap {
    'u-sidebar-layout': SidebarLayout;
  }
}
