import { html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { DirectiveResult } from 'lit/directive.js';

import '@iyulab/components/icon';
// `<u-link>` 의 등록 — 셸이 먼저 라우터를 싣는 것에 기대지 않는다(이 요소만 쓰면 정의되지 않은 채 남았다).
import '@iyulab/router';
import { DEFAULT_NAV_ICON } from '../internals/nav-icon.js';
import { getLocaleStrings } from '../internals/locale.js';
import { countMark, countMarkStyles, renderCountMark } from '../internals/navCount.js';
import { StyledElement, StyleMap } from '../internals/StyledElement.js';
import type { SidebarPermissionGuard } from '../layouts/SidebarPermission.js';
import { styles } from './SidebarLink.styles.js';
import { enumeratedValues } from "@iyulab/components/utilities/enumerated";

type ElementParts = 'host' | 'base' | 'icon' | 'label' | 'count' | 'count-mark';

/** 링크 항목 디폴트 타입 */
export interface SidebarLinkConfig extends SidebarPermissionGuard {
  type: 'link';
  icon?: string;
  lib?: string;
  label: string | DirectiveResult;
  href: string;
  pattern?: string | URLPattern;
  styles?: StyleMap<ElementParts>;

  /**
   * 라우터가 가로채지 않고 브라우저의 문서 이동에 맡긴다 — 같은 오리진의 비-SPA 경로용.
   *
   * 실무 앱의 메뉴에는 SPA 화면만 서지 않는다: 도움말/문서 사이트, 리포트 출력 엔드포인트,
   * 관리 콘솔, 레거시 페이지가 같은 목록에 선다. 종전에는 그것을 **표현할 수 없어서**
   * 메뉴에 걸면 라우터가 클릭을 가로채 not-found 로 떨어졌다.
   *
   * ```ts
   * { type: 'link', label: '도움말', href: '/help/', navigate: 'document' }
   * ```
   */
  navigate?: 'router' | 'document';

  /**
   * 앵커 `target`. 새 탭으로 열 때 쓴다.
   *
   * ⚠**`navigate` 를 대신하지 못한다** — `_blank` 는 **새 탭을 강제**하므로 「같은 탭에서
   * 다른 문서로」를 표현할 수 없다. 그것이 종전에 유일한 탈출구였고, 그래서 부족했다.
   */
  target?: '_self' | '_blank';

  /**
   * A count shown at the end of the item — work waiting behind it (items to review, unpaid
   * invoices). Omit it, or pass `undefined`, for items with nothing waiting; show numbers only
   * where they ask for action, or the sidebar turns into a dashboard. While the sidebar shows icons only it is a small
   * mark on the icon (`99+` above 99, a dot for a word longer than three letters, nothing for 0).
   *
   * The value can also be set later without rebuilding the layout: `app.setNavCount(href, n)`.
   */
  count?: number | string;

  /**
   * How urgent the count is. `neutral` (default) is a quiet number; `warning` and `negative` draw it as a
   * filled pill — the one place in the sidebar where work has piled up past what is normal. Say why on the
   * screen it leads to; the pill only points there. Live: `app.setNavCount(href, n, tone)`.
   */
  countTone?: SidebarCountTone;

  /**
   * Whether this link stands in the bar at the bottom of the screen on a phone. Without any choice the shell takes
   * the first links of the menu. `true` — or `{ label, icon, lib }` with a shorter name and an icon for the narrow cell — chooses: once one
   * link is chosen, only chosen links stand in the bar, in menu order, up to four beside the menu button. `false`
   * keeps a link out of the automatic pick. Has no effect until the layout turns the bar on (`mobileBar: true`).
   *
   * `pattern` is the area the cell stands for, when that is wider than the menu row: on an address it matches the cell is
   * the current one, while the menu still marks the row of that screen. Without it the cell follows the link's own
   * `pattern`, or its `href`.
   */
  mobileBar?: boolean | { label?: string | DirectiveResult; icon?: string; lib?: string; pattern?: string | URLPattern };
}

/** 사이드바 건수의 톤 — `neutral` 조용한 숫자 · `warning`·`negative` 채운 알약(밀린 일). */
export type SidebarCountTone = 'neutral' | 'warning' | 'negative';

/**
 * SidebarLink 컴포넌트는 계층형 네비게이션 아이템을 표시합니다.
 * 아이콘, 레이블, 하위 아이템을 지원합니다.
 */
@customElement('u-sidebar-link')
export class SidebarLink extends StyledElement<ElementParts> {
  /** 목록 밖의 값은 어떤 규칙에도 안 걸려 조용히 기본 모양이 된다 — 개발 모드에서 한 번 알린다(`UElement.enumerated`). */
  static override enumerated = {
    ...super.enumerated,
    navigate: enumeratedValues<'router' | 'document'>()(['router', 'document']),
    target: enumeratedValues<'_self' | '_blank'>()(['_self', '_blank']),
    countTone: enumeratedValues<SidebarCountTone>()(['neutral', 'warning', 'negative']),
  };

  static styles = [ super.styles, styles, countMarkStyles ];

  /** selected 상태. `true`면 내부 `<u-link>`에 `aria-current="page"`도 함께 세팅한다. */
  @property({ type: Boolean, reflect: true }) selected = false;
  /** 콤팩트 모드 여부 */
  @property({ type: Boolean }) compact = false;
  /** 네비게이션 아이템 데이터 */
  @property({ type: String }) icon?: string;
  /** `icon`을 해석할 등록 라이브러리 이름 */
  @property({ type: String }) lib?: string;
  /** 네비게이션 아이템 데이터 */
  @property({ type: String }) label?: string | DirectiveResult;
  /** 네비게이션 링크 */
  @property({ type: String }) href?: string;
  /** 네비게이션 패턴 매칭 */
  @property({ type: String }) pattern?: string | URLPattern;
  /** 라우터가 가로채지 않고 브라우저 문서 이동에 맡긴다 (같은 오리진의 비-SPA 경로) */
  @property({ type: String }) navigate?: 'router' | 'document';
  /** 앵커 target — 새 탭으로 열 때 */
  @property({ type: String }) target?: '_self' | '_blank';
  /** 항목 끝의 건수 — 처리할 일이 있을 때만. `undefined`·빈 문자열이면 그리지 않는다. */
  @property() count?: number | string;
  /** 건수의 톤 — `warning`·`negative` 면 채운 알약으로 그린다(밀린 일). 기본 `neutral`. */
  @property({ type: String, attribute: 'count-tone', reflect: true }) countTone?: SidebarCountTone;

  /**
   * 묶음(`u-sidebar-group`) 안의 링크인가. 기본 아이콘은 사이드바가 접혀 라벨이 숨을 때 항목이 빈 줄이 되지 않게 하는
   * 것인데, 묶음 안 링크는 접히면 묶음 머리가 대신 남는다 — 그래서 아이콘을 주지 않은 묶음 안 링크에는 폴백을 그리지 않는다.
   */
  @state() private nested = false;

  connectedCallback() {
    super.connectedCallback();
    this.nested = this.parentElement?.matches('u-sidebar-group, .group-list') ?? false;
  }

  /** 포커스는 안쪽 링크로 — 호스트는 포커스를 받지 않는다. */
  override focus(options?: FocusOptions): void {
    super.focus(options); // 대기 중인 렌더(방금 붙었으면 첫 렌더)를 끝낸다 — 초점 받을 것이 그때 생긴다.
    this.renderRoot.querySelector('u-link')?.shadowRoot?.querySelector('a')?.focus(options);
  }

  render() {
    // ⚠**앵커를 유지하는 것이 요점이다.** 이것이 표현되지 않으면 소비앱은 `type: 'button'` +
    //   `location.assign()` 으로 우회하게 되는데, 그러면 가운데 클릭·주소 복사·상태바 미리보기·
    //   스크린리더의 «링크» 역할·`pattern` 기반 선택 표시를 전부 잃고, 섹션·그룹이 `button` 을
    //   받지 않아 **메뉴 최상위로 밀려난다.**
    // ⚠**콤팩트 상태에서 라벨이 숨는 것과 접근 가능한 이름이 사라지는 것은 다르다** —
    //   라벨은 `compact` 속성으로 **시각적으로만** 숨긴다(스타일의 visually-hidden). `hidden` 은
    //   접근성 트리에서도 빼므로 이름 없는 링크가 됐고, 종전 대책(문자열일 때만 `aria-label`
    //   승격)은 번역 디렉티브 라벨을 구하지 못했다 — 내용이 곧 이름이면 라벨 타입을 가리지 않는다.
    return html`
      <u-link
        .href=${this.href || '#'}
        .navigate=${this.navigate}
        .target=${this.target}
        aria-current=${this.selected ? 'page' : nothing}
      >
        <div class="container" part="base" ?compact=${this.compact}>
          ${this.icon || !this.nested
            ? html`<u-icon part="icon"
                .lib=${this.lib}
                .name=${this.icon}
                .fallback=${DEFAULT_NAV_ICON}
              ></u-icon>`
            : nothing}
          <span part="label" ?compact=${this.compact}>
            ${this.label}
          </span>
          ${this.count === undefined || this.count === null || this.count === ''
            ? nothing
            : html`<span class="count" part="count" ?compact=${this.compact}>${this.count}</span>`}
          ${this.compact ? renderCountMark(countMark(this.count), this.countTone) : nothing}
          ${this.target === '_blank'
            ? html`<span class="new-tab-hint">${getLocaleStrings().opensInNewTab}</span>`
            : nothing}
        </div>
      </u-link>
    `;
  }
}