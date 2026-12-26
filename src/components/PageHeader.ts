import { html, nothing, type PropertyValues } from 'lit';
import { property, state, customElement } from 'lit/decorators.js';

import '@iyulab/components/skeleton';

import { StyledElement } from '../internals/StyledElement.js';
import { getLocaleStrings } from '../internals/locale.js';
import { slotHasContent } from '../internals/slotted.js';
import { styles } from './PageHeader.styles.js';

type ElementParts = 'host' | 'back' | 'heading' | 'eyebrow' | 'title' | 'subtitle' | 'subtitle-toggle' | 'status' | 'actions';

/**
 * 페이지 헤더 — 모든 LOB 화면 최상단의 같은 골격.
 *
 * ★**왜 이것이 라이브러리에 있나**: 이 골격은 화면마다 손으로 다시 짜인다. 손으로 짜면
 *   ⑴제목 크기가 화면마다 달라지고 ⑵액션 정렬이 미묘하게 어긋나고 ⑶좁은 화면 규칙이
 *   빠진다. 셋 다 개별로는 사소해 보이지만, 화면을 옮겨 다니는 사용자에게는 *"제품이
 *   하나로 만들어지지 않았다"* 로 읽힌다.
 *
 * ```html
 * <u-page-header eyebrow="주문 관리" title="주문 G-2026-I-0629" subtitle="2026-02-24 접수" back="/orders">
 *   <span slot="status"><!-- 배지 --></span>
 *   <span slot="actions"><!-- 버튼 --></span>
 * </u-page-header>
 * ```
 *
 * 오버라이드: `part`(host·back·heading·eyebrow·title·subtitle·subtitle-toggle·status·actions) + slot 치환.
 * 값은 전부 토큰을 경유한다 — 리터럴을 두면 소비자가 밀도를 바꿀 수 없다.
 */
@customElement('u-page-header')
export class PageHeader extends StyledElement<ElementParts> {
  static styles = [super.styles, styles];

  /** 페이지 제목. 타입 스케일의 `display` 단을 쓴다. */
  @property({ type: String }) title = '';
  /**
   * 제목 아래 한 줄 설명 — 이 화면이 무엇을 하는지, 숫자가 무엇을 기준으로 하는지. 없으면 렌더하지 않는다.
   * 길면 좁은 머리에서 여러 줄이 된다 — `--app-page-header-subtitle-lines: 2` 를 주면 머리가 640px 보다 좁을 때 그 줄 수로
   * 접고, 잘린 글이 있을 때만 «더 보기» 단추를 둔다(상속되는 변수라 앱 루트에 한 번이면 모든 화면에 걸린다).
   * 본문 단(`body`)을 한 단 옅은 색으로 쓴다 — 캡션 단이면 설명이 아니라 각주로 읽힌다.
   */
  @property({ type: String }) subtitle?: string;

  /**
   * 제목 위 위치 표시 — 메뉴 그룹 이름이나 상위 경로. `overline` 단.
   * 링크가 필요하면(브레드크럼) 같은 이름의 슬롯(`slot="eyebrow"`)을 쓴다 — 슬롯이 이 문자열을 대신한다.
   */
  @property({ type: String }) eyebrow?: string;
  /**
   * 뒤로가기 링크 주소. 주면 제목 왼쪽에 `← 목록` 형태로 나온다.
   * ⚠텍스트는 `backLabel` 또는 locale 레지스트리로 바꾼다.
   */
  @property({ type: String }) back?: string;
  /**
   * 뒤로가기 링크 문구. 비우면 locale 레지스트리 값, 그것도 없으면 **영어**(`Back`).
   * ⚠이 패키지는 범용 층이라 특정 언어를 기본값으로 가질 수 없다 —
   * 한국어 표는 내장돼 있다 — 다른 언어는 `modernAppLocale.register(lang, { back: … })` 로 소비자가 등록한다.
   */
  @property({ type: String, attribute: 'back-label' }) backLabel = '';
  /** 언어 태그 — 이 요소만 문서와 다른 언어로 쓸 때. 비우면 `Locale` 의 활성 로케일. */
  @property({ type: String }) locale = '';
  /**
   * The page is still fetching what the header says: the title, the status and the subtitle are drawn as placeholder
   * bars and the heading is marked busy. The eyebrow and the actions stay — they do not wait for the record.
   * A `title` given while loading is the heading's name for assistive technology; without one it says the page is loading.
   */
  @property({ type: Boolean, reflect: true }) loading = false;

  /**
   * 슬롯 배정 상태. ★CSS 로는 알 수 없다 — `<slot>` 자신이 자식이라 `:has(*)` 가
   * 항상 참이다(실브라우저로 확인). 빈 배지 자리가 남으면 제목 위치가 화면마다 달라진다.
   */
  @state() private hasEyebrow = false;
  @state() private hasStatus = false;
  @state() private hasActions = false;

  /** 부제를 접는 머리인가 — 줄 수 변수가 있고 폭이 액션이 아래로 내려가는 임계(640px)보다 좁다. */
  @state() private folds = false;
  /** 접은 부제에 잘린 글이 있는가 — 있을 때만 단추가 선다. */
  @state() private subtitleCut = false;
  @state() private subtitleOpen = false;
  private sizeObserver?: ResizeObserver;

  connectedCallback() {
    super.connectedCallback();
    if (typeof ResizeObserver === 'undefined') return;
    this.sizeObserver = new ResizeObserver(() => this.measureSubtitle());
    this.sizeObserver.observe(this);
  }

  disconnectedCallback() {
    this.sizeObserver?.disconnect();
    this.sizeObserver = undefined;
    super.disconnectedCallback();
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (changed.has('subtitle')) this.subtitleOpen = false;
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    // 글이 바뀌어도 접힌 상자의 크기는 같을 수 있어 크기 관찰만으로는 모자란다. 갱신이 끝난 뒤에 잰다.
    if (changed.has('subtitle') || changed.has('folds') || changed.has('subtitleOpen')) {
      void this.updateComplete.then(() => this.measureSubtitle());
    }
  }

  /** 펼친 동안은 잘림을 다시 재지 않는다 — 펼친 글은 잘리지 않아 «접기» 단추가 사라진다. */
  private measureSubtitle() {
    const width = this.getBoundingClientRect().width;
    if (width === 0) return;
    this.folds = width < 640 && getComputedStyle(this).getPropertyValue('--app-page-header-subtitle-lines').trim() !== '';
    const el = this.renderRoot.querySelector<HTMLElement>('.subtitle');
    if (!el || !this.folds) {
      this.subtitleCut = false;
      this.subtitleOpen = false;
    } else if (el.classList.contains('fold')) {
      this.subtitleCut = el.scrollHeight > el.clientHeight + 1;
    }
  }

  render() {
    const strings = getLocaleStrings(this.locale || undefined);
    return html`
      <div class="base" part="base">
        ${this.back
          ? html`<span class="back-line"><a class="back" part="back" href=${this.back}>${this.backLabel || strings.back}</a></span>`
          : nothing}
        <div class="heading" part="heading">
          <div class="eyebrow ${this.eyebrow || this.hasEyebrow ? '' : 'empty'}" part="eyebrow">
            <slot name="eyebrow"
              @slotchange=${(e: Event) => (this.hasEyebrow = slotHasContent(e.target as HTMLSlotElement))}
            >${this.eyebrow ?? nothing}</slot>
          </div>
          <div class="title-row">
            ${this.loading
              ? html`<h1 class="title" part="title" aria-busy="true" aria-label=${this.title || strings.pageLoading}><u-skeleton class="title-bar" aria-hidden="true"></u-skeleton></h1>`
              : html`<h1 class="title" part="title">${this.title}</h1>`}
            <span class="status ${this.hasStatus && !this.loading ? '' : 'empty'}" part="status">
              <slot name="status"
                @slotchange=${(e: Event) => (this.hasStatus = slotHasContent(e.target as HTMLSlotElement))}
              ></slot>
            </span>
          </div>
          ${this.loading
            ? html`<u-skeleton class="subtitle-bar" aria-hidden="true"></u-skeleton>`
            : this.subtitle
              ? html`<p class="subtitle ${this.folds && !this.subtitleOpen ? 'fold' : ''}" part="subtitle">${this.subtitle}</p>`
              : nothing}
          ${!this.loading && this.subtitle && this.subtitleCut
            ? html`<button class="subtitle-toggle" part="subtitle-toggle" type="button"
                aria-expanded=${String(this.subtitleOpen)}
                @click=${() => { this.subtitleOpen = !this.subtitleOpen; }}
              >${this.subtitleOpen ? strings.subtitleLess : strings.subtitleMore}</button>`
            : nothing}
        </div>
        <div class="actions ${this.hasActions ? '' : 'empty'}" part="actions">
          <slot name="actions"
            @slotchange=${(e: Event) => (this.hasActions = slotHasContent(e.target as HTMLSlotElement))}
          ></slot>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'u-page-header': PageHeader;
  }
}
