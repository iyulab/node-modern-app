import { html, nothing, PropertyValues } from 'lit';
import { property, state, customElement } from 'lit/decorators.js';
import '@iyulab/components/button';
import '@iyulab/components/icon';

import { StyledElement } from '../internals/StyledElement.js';
import { slotHasContent } from '../internals/slotted.js';
import { getLocaleStrings } from '../internals/locale.js';
import { styles } from './MasterDetailLayout.styles.js';
import { delegate } from '@iyulab/components/utilities/listen-in-shadow';
import { enumeratedValues } from '@iyulab/components/utilities/enumerated';
import { setCustomState } from '@iyulab/components/utilities/custom-state';

type ElementParts = 'host' | 'master' | 'divider' | 'detail' | 'detail-header' | 'detail-body' | 'detail-footer' | 'detail-close';

/** detail 이 서는 쪽(논리값). */
export type MasterDetailPlacement = 'start' | 'end';
/** detail 칸의 높이 — `content`: 제 내용만큼 · `master`: 목록의 높이를 넘지 않는다. */
export type MasterDetailFit = 'content' | 'master';

/**
 * master›detail 반응형 split-pane 셸.
 *
 * ★**Vaadin `MasterDetailLayout` 을 선례로 삼되 범위를 의도적으로 줄였다.** 드래그 가능한
 *   스플리터는 v1 스코프 아웃(`masterSize` 는 고정 prop) — "얇은 구조" 원칙상 과하다.
 *
 * 기본 슬롯 = master 영역, `slot="detail"` = detail 영역. **detail 은 채워지면 나타나고
 * 비우면 사라진다** — Vaadin 과 동일 계약. 선택 상태 관리(무엇을 detail 에 보여줄지)는
 * 이 컴포넌트가 하지 않는다 — "그릇이지 디자인이 아니다"(`lob-layers.md` §3). 소비자가
 * `u-rich-table` 의 `selection-change` 등으로 `slot="detail"` 자식을 직접 갈아끼운다.
 *
 * ```html
 * <u-master-detail-layout>
 *   <u-rich-table @selection-change=${onSelect}>…</u-rich-table>
 *   <div slot="detail">…선택된 레코드 상세…</div>
 * </u-master-detail-layout>
 * ```
 *
 * 좁은 화면(자기 폭 기준, `overlayBreakpoint` 미만)에서 detail 이 master 위 전체 오버레이로
 * 전환된다 — 오버레이 모드에서만 보이는 작은 닫기 버튼이 `detail-close` 이벤트를 낸다.
 * 이건 구조적 기능(레이아웃 역학)이라 도메인 로직이 아니므로 컴포넌트가 가져도 된다.
 *
 * ★**왜 `@container` 미디어 질의가 아니라 `ResizeObserver` 인가**: `overlayBreakpoint` 는
 *   prop 이라 인스턴스마다 다른 값을 가질 수 있는데, CSS `@container` 조건은 빌드 시점에
 *   고정된 값만 받는다(런타임 커스텀 프로퍼티를 조건절에 못 쓴다) — 그래서 자기 폭을 직접
 *   재서 `overlay` 속성을 반영한다. `masterSize`/`overlayBreakpoint` 가 고정 디자인값이
 *   아니라 소비자가 화면마다 바꿀 구조 파라미터이기 때문에 생기는 필연적 차이이지,
 *   `PageHeader`/`GroupBox`/`ActionBar` 의 고정 중단점 관행을 벗어나려는 것이 아니다.
 *
 * 상세 칸은 세 층이다 — `slot="detail-header"`(붙은 머리) · `slot="detail"`(혼자 스크롤하는 본문) ·
 * `slot="detail-footer"`(붙은 발, 동작 줄). 머리 · 발은 비우면 자리를 갖지 않는다. 내용이 짧으면 발은 칸 바닥에 선다.
 * 칸의 이름은 `detail-label` 로 준다(보조 구획 `complementary` 로 읽힌다).
 *
 * 오버라이드: `part`(host·master·divider·detail·detail-header·detail-body·detail-footer·detail-close) + slot 치환.
 *
 * detail 슬롯이 채워져 있는 동안 `:state(detail)` 커스텀 상태를 노출한다
 * (`ElementInternals.states`) — 속성으로 반사하지 않는다(`u-select:state(open)` 과 같은 관례).
 */
@customElement('u-master-detail-layout')
// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging -- typed event listeners (the DOM's own `HTMLMediaElementEventMap` pattern): the merged addEventListener/removeEventListener overloads are implemented by EventTarget
export class MasterDetailLayout extends StyledElement<ElementParts> {
  static styles = [super.styles, styles];

  /** 목록 밖의 값은 어떤 규칙에도 안 걸려 조용히 기본 모양이 된다 — 개발 모드에서 한 번 알린다(`UElement.enumerated`). */
  static override enumerated = {
    ...super.enumerated,
    detailPlacement: enumeratedValues<MasterDetailPlacement>()(['start', 'end']),
    detailFit: enumeratedValues<MasterDetailFit>()(['content', 'master']),
  };

  /** master 영역의 고정 폭(CSS 길이). detail 은 나머지 공간을 채운다. detail 이 비면 master 가 전부 쓴다. */
  @property({ type: String, attribute: 'master-size' }) masterSize = '22rem';

  /**
   * detail 영역의 고정 폭(CSS 길이) — 주면 detail 이 이 폭이고 master 가 나머지를 채운다(`masterSize` 는 쓰지 않는다).
   * 넓은 목록 곁에 레코드 요약을 붙이는 «곁 패널» 배치. 비우면 종전대로 master 가 고정 폭이다.
   */
  @property({ type: String, attribute: 'detail-size', reflect: true }) detailSize?: string;

  /**
   * detail 영역이 서는 쪽 — `end`(기본 · 목록 뒤)나 `start`(목록 앞, 사이드바 곁에 도킹하는 편집·등록 패널).
   * 논리값이라 오른쪽에서 왼쪽으로 쓰는 페이지(RTL)에서는 거울이 된다. 좁은 화면(`overlayBreakpoint` 미만)의
   * 오버레이는 어느 쪽이든 master 전체를 덮는다.
   */
  @property({ type: String, attribute: 'detail-placement', reflect: true }) detailPlacement: MasterDetailPlacement = 'end';

  /**
   * detail 칸의 높이 — `content`(기본 · 제 내용만큼, 화면의 보이는 아래 끝에서 멈춘다)나 `master`(목록의 높이를 넘지 않는다:
   * 내용이 길면 본문이 스크롤하고 발이 목록의 바닥에 선다 — 목록이 보이면 상세의 주 동작도 보인다). 목록이 아주 짧을 때의
   * 바닥 높이는 `--detail-min-height`(기본 `20rem`). 오버레이(좁은 화면)에서는 뜻이 없다.
   */
  @property({ type: String, attribute: 'detail-fit', reflect: true }) detailFit: MasterDetailFit = 'content';

  /**
   * 이 값(px, 자기 폭 기준) 미만이면 detail 이 전체 오버레이로 전환된다.
   * `masterSize` + 최소한의 읽기 가능한 detail 폭을 더한 값보다 커야 두 패널이
   * 동시에 설 자리가 있다.
   */
  @property({ type: Number, attribute: 'overlay-breakpoint' }) overlayBreakpoint = 760;

  /**
   * 상세 칸의 접근성 이름 — 주면 칸이 이름 있는 보조 구획(`complementary`)으로 읽힌다. 머리 · 본문 · 발이 한 이름 아래 묶인다.
   */
  @property({ type: String, attribute: 'detail-label' }) detailLabel = '';

  /**
   * 언어 태그 — 이 요소만 문서와 다른 언어로 쓸 때. 비우면 `Locale` 의 활성 로케일.
   * 닫기 버튼의 접근성 라벨에만 쓰인다.
   */
  @property({ type: String }) locale = '';

  /** detail 슬롯 배정 상태 — CSS `:has()` 로는 알 수 없다(`internals/slotted.ts` 참조). */
  @state() private hasDetail = false;
  /** `detail-placeholder` 슬롯 배정 상태 — detail 이 비었을 때 그 자리에 보인다. */
  @state() private hasPlaceholder = false;

  /**
   * `:state(detail)` 을 싣는 자리. 인쇄 규칙이 «한 판만 보이는가» 를 호스트에서 갈라야 해서
   * 생겼다(styles 의 인쇄 절 참조).
   * ⚠생성자에서 한 번만 붙인다 — `attachInternals()` 는 같은 인스턴스에 두 번 부르면
   *   `NotSupportedError` 이고, `connectedCallback` 은 재연결마다 다시 돈다.
   */
  private readonly internals: ElementInternals | undefined =
    typeof this.attachInternals === 'function' ? this.attachInternals() : undefined;

  private resizeObserver?: ResizeObserver;
  /** 상세 칸이 붙는 스크롤 영역 — 없으면(문서가 스크롤한다) 뷰포트. */
  private scroller: Element | null = null;
  private detailFrame = 0;
  /** 레이아웃 위에 무엇이 끼어들거나 빠지는가(늦게 온 알림 줄) — 크기만 보면 새 줄을 모른다. */
  private aboveObserver?: MutationObserver;
  /** 스크롤마다 다시 재지 않는 것 — 붙은 칸이 가질 수 있는 높이와 그릇이 허락하는 높이(`measureDetail`). */
  private detailRoom?: { stuckTop: number; height: number };

  connectedCallback(): void {
    super.connectedCallback();
    // 레이아웃이 없는 시험 환경(jsdom)에는 없다 — 잴 폭도 없으니 두 칸 그대로 둔다.
    if (typeof ResizeObserver === 'undefined') return;
    this.resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        if (entry.target === this) this.applyOverlay(entry.contentRect.width);
      }
      this.scheduleDetailMax();
    });
    this.resizeObserver.observe(this);
    this.scroller = scrollParentOf(this);
    if (this.scroller) this.resizeObserver.observe(this.scroller);
    else window.addEventListener('resize', this.scheduleDetailMax);
    this.aboveObserver = new MutationObserver(() => this.watchAbove());
    for (const el of layersOf(this, this.scroller)) {
      if (el.parentNode) this.aboveObserver.observe(el.parentNode, { childList: true });
    }
    this.watchAbove();
    (this.scroller ?? window).addEventListener('scroll', this.scheduleDetailScroll, { passive: true });
  }

  /**
   * 오버레이 판정 한 곳. **두 입력이 있고 둘 다 바뀔 수 있다** — 자기 폭과
   * `overlayBreakpoint`.
   *
   * 🔴**종전에는 이 판정이 ResizeObserver 콜백 «안에만» 있었다.** 그래서 `overlayBreakpoint`
   * 를 런타임에 바꿔도 **폭이 함께 바뀌지 않으면 아무 일도 일어나지 않았다** — prop 은
   * 새 값을 갖고 있는데 `overlay` 속성은 옛 판정 그대로다. 값에 반응하는 prop 으로
   * 선언·문서화해 놓고 실제로는 리사이즈에만 반응한 셈이라, 이 리포가 「선언 ≠ 동작」이라
   * 부르는 부류다.
   *
   * @param width 0 이면 아직 레이아웃되지 않은 과도 상태일 수 있다(예: 조상이 `display:none`)
   *   — 그 순간의 값으로 오버레이를 강제하지 않는다.
   */
  private applyOverlay(width: number): void {
    if (width === 0) return;
    const overlay = width < this.overlayBreakpoint;
    if (overlay === this.overlay) return;
    this.toggleAttribute('overlay', overlay);
    // 막을 동작이 없다(판정은 폭이 한다) — 취소 불가.
    this.fire('overlay-change', { detail: { overlay }, cancelable: false });
  }

  /**
   * 지금 좁은 폭 배치인가(자기 폭이 `overlayBreakpoint` 미만) — 호스트의 `overlay` 속성과 같은 값이다. 읽기 전용.
   * 바뀔 때 `overlay-change` 가 난다. 좁을 때 상세를 다른 그릇(아래 시트 등)에 싣는 화면은 이 값 하나로 가른다.
   */
  get overlay(): boolean {
    return this.hasAttribute('overlay');
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resizeObserver?.disconnect();
    this.aboveObserver?.disconnect();
    window.removeEventListener('resize', this.scheduleDetailMax);
    (this.scroller ?? window).removeEventListener('scroll', this.scheduleDetailScroll);
    this.detailRoom = undefined;
    cancelAnimationFrame(this.detailFrame);
    this.scroller = null;
  }

  /**
   * 상세 칸의 높이 상한 — 스크롤 영역의 보이는 아래 끝 − 칸이 지금 시작하는 자리. 레이아웃이 화면 머리 · 탭 아래에서 시작하면
   * 칸은 아직 위에 붙지(sticky) 않았고, 붙은 뒤의 높이를 주면 발(주 동작)이 화면 아래로 밀린다. 스크롤해 붙으면 그 영역의
   * 보이는 높이 − 칸의 top 이 된다. 시작하는 자리가 화면 바닥 가까이면 `--detail-min-height` 아래로는 줄지 않는다. 밖에서 정해진 그릇 높이가 그보다 낮으면 그릇 안에 머문다.
   * ⚠높이가 내용에서 나오는 그릇의 높이는 상한이 아니다 — 그 높이에는 이 칸이 들어 있어, 나중에 채워진 상세가 처음 높이에 묶인다.
   * 다음 프레임에 쓴다 — 크기 관찰 콜백 안에서 크기를 바꾸면 관찰 루프 경고가 난다.
   */
  private scheduleDetailMax = (): void => {
    cancelAnimationFrame(this.detailFrame);
    this.detailFrame = requestAnimationFrame(() => {
      const detail = this.shadowRoot?.querySelector<HTMLElement>('.detail');
      if (!detail || !this.isConnected) return;
      const viewport = this.scroller ? this.scroller.clientHeight : document.documentElement.clientHeight;
      const top = parseFloat(getComputedStyle(detail).top) || 0;
      const visible = Math.max(0, viewport - top);
      const height = Math.min(this.heightFor(visible), visible);
      this.detailRoom = { stuckTop: top, height };
      this.style.setProperty('--_detail-stuck-max', `${height}px`);
      this.placeDetail();
    });
  };

  /**
   * 위의 내용(머리 · 탭 · 알림 줄)이 커지면 레이아웃이 밀려 시작 위치가 바뀐다. 스크롤 영역도 조상도 크기가 그대로일 수 있어
   * (높이가 정해진 그릇), 층마다 앞선 형제의 크기를 본다. 관찰을 다시 걸면 첫 알림이 와 높이도 다시 잰다.
   */
  private watchAbove(): void {
    for (const el of layersOf(this, this.scroller)) {
      for (let above = el.previousElementSibling; above; above = above.previousElementSibling) this.resizeObserver?.observe(above);
    }
    this.scheduleDetailMax();
  }

  /** 스크롤은 시작 위치만 바꾼다 — 그릇 높이는 다시 재지 않는다(재려면 배치를 한 번 더 돌린다). */
  private scheduleDetailScroll = (): void => {
    if (!this.detailRoom) return;
    cancelAnimationFrame(this.detailFrame);
    this.detailFrame = requestAnimationFrame(() => { if (this.isConnected) this.placeDetail(); });
  };

  /** 지금 시작하는 자리에서 보이는 아래 끝까지 — 칸이 아니라 호스트의 위를 잰다(칸의 높이가 자기를 정하지 않게). */
  private placeDetail(): void {
    if (!this.detailRoom) return;
    const { stuckTop, height } = this.detailRoom;
    const area = this.scroller ? this.scroller.getBoundingClientRect().top + this.scroller.clientTop : 0;
    const viewport = this.scroller ? this.scroller.clientHeight : document.documentElement.clientHeight;
    const start = Math.max(stuckTop, this.getBoundingClientRect().top - area);
    const max = `${Math.max(0, Math.min(height, viewport - start))}px`;
    if (this.style.getPropertyValue('--_detail-max') !== max) this.style.setProperty('--_detail-max', max);
  }

  /**
   * 내용이 `content` 만큼 클 때 그릇이 갖는 높이 — 그 높이의 빈 상자를 넣어 한 번 재고, 그려지기 전에 걷는다.
   * 밖에서 높이가 정해졌거나 `max-height` 가 걸린 그릇은 거기서 멈추고, 내용에서 높이가 나오는 그릇은 따라 커진다.
   * ⚠«백분율 높이가 풀리는가» 로 가르지 않는다 — grid · flex 가 늘인 그릇은 높이가 내용에서 나와도 백분율이 풀린다.
   */
  private heightFor(content: number): number {
    const probe = document.createElement('div');
    probe.style.cssText = `flex: none; width: 0; height: ${content}px;`;
    this.renderRoot.appendChild(probe);
    const height = this.getBoundingClientRect().height;
    probe.remove();
    return height;
  }

  protected updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has('masterSize')) {
      this.style.setProperty('--_master-size', this.masterSize);
    }
    if (changed.has('detailSize')) {
      if (this.detailSize) this.style.setProperty('--_detail-size', this.detailSize);
      else this.style.removeProperty('--_detail-size');
    }
    if (changed.has('hasDetail')) {
      setCustomState(this.internals, 'detail', this.hasDetail);
    }
    if (changed.has('hasDetail') || changed.has('hasPlaceholder')) {
      this.scheduleDetailMax();
    }
    // 폭이 그대로여도 기준이 바뀌면 판정이 바뀐다 — 리사이즈를 기다리지 않는다.
    if (changed.has('overlayBreakpoint')) {
      this.applyOverlay(this.getBoundingClientRect().width);
    }
  }

  /**
   * 오버레이 모드의 닫기 버튼이 눌렸을 때. detail 내용을 지우는 것은 소비자 몫이라
   * 컴포넌트 내부에 취소로 막을 동작이 없다 — 그래서 취소 불가 이벤트다(`fire()` 기본값인
   * `cancelable: true` 를 명시적으로 끈다).
   */
  private handleDetailClose = () => {
    this.fire('detail-close', { cancelable: false });
  };

  private handleDetailSlotChange = (e: Event) => {
    this.hasDetail = slotHasContent(e.target as HTMLSlotElement);
  };

  private handlePlaceholderSlotChange = (e: Event) => {
    this.hasPlaceholder = slotHasContent(e.target as HTMLSlotElement);
  };

  render() {
    // 상세 자리: 채워졌으면 detail · 비었는데 자리표시가 있으면 placeholder · 둘 다 없으면 비어서 master 가 전부 쓴다.
    const pane = this.hasDetail ? '' : this.hasPlaceholder ? 'placeholder' : 'empty';
    return html`
      <div class="master ${this.hasDetail ? 'covered' : ''} ${pane === 'empty' ? 'alone' : ''}" part="master"><slot></slot></div>
      <div class="divider ${pane}" part="divider"></div>
      <div class="detail ${pane}" part="detail"
        role=${this.detailLabel ? 'complementary' : nothing} aria-label=${this.detailLabel || nothing}>
        <u-button class="detail-close" part="detail-close" appearance="plain"
          aria-label=${getLocaleStrings(this.locale || undefined).detailClose}
          ${delegate('click', this.handleDetailClose)}
        >
          <u-icon lib="internal" name="x"></u-icon>
        </u-button>
        <div class="detail-header" part="detail-header"><slot name="detail-header"></slot></div>
        <div class="detail-body" part="detail-body">
          <slot name="detail" @slotchange=${this.handleDetailSlotChange}></slot>
          <slot name="detail-placeholder" ?hidden=${this.hasDetail} @slotchange=${this.handlePlaceholderSlotChange}></slot>
        </div>
        <div class="detail-footer" part="detail-footer"><slot name="detail-footer"></slot></div>
      </div>
    `;
  }
}

/**
 * sticky 칸이 붙는 스크롤 영역 — 가장 가까운 «넘침을 가두는» 조상(섀도 경계를 넘어 찾는다).
 * 문서 자신이 스크롤하면 null(뷰포트).
 */
function scrollParentOf(el: Element): Element | null {
  for (let node = parentOf(el); node; node = parentOf(node)) {
    if (/(auto|scroll|hidden|overlay)/.test(getComputedStyle(node).overflowY)) return node;
  }
  return null;
}

/** 자신과, 스크롤 영역 앞까지의 조상. */
function layersOf(el: Element, scroller: Element | null): Element[] {
  const layers = [el];
  for (let node = parentOf(el); node && node !== scroller; node = parentOf(node)) layers.push(node);
  return layers;
}

/** 그려지는 트리의 부모 — 슬롯과 섀도 경계를 넘는다. `body` 부터는 없다(뷰포트의 일이다). */
function parentOf(el: Element): Element | null {
  const node = el.assignedSlot ?? (el.parentNode instanceof ShadowRoot ? el.parentNode.host : el.parentNode);
  return node instanceof Element && node !== document.documentElement && node !== document.body ? node : null;
}

/** Events `<u-master-detail-layout>` dispatches — bubbling and composed. */
export interface MasterDetailLayoutEventMap {
  /** The detail pane's close button was pressed (narrow width, overlay mode). Clearing the `detail` slot is yours. */
  'detail-close': CustomEvent<null>;
  /** The layout crossed `overlayBreakpoint` — `detail.overlay` is the new state (also the `overlay` property and attribute). */
  'overlay-change': CustomEvent<{ overlay: boolean }>;
}

/** Typed listeners for {@link MasterDetailLayoutEventMap} — element-scoped, the DOM's own pattern (`HTMLMediaElementEventMap`). */
// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging -- typed event listeners (the DOM's own `HTMLMediaElementEventMap` pattern): the merged addEventListener/removeEventListener overloads are implemented by EventTarget
export interface MasterDetailLayout {
  addEventListener<K extends keyof MasterDetailLayoutEventMap>(type: K, listener: (this: MasterDetailLayout, ev: MasterDetailLayoutEventMap[K]) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: MasterDetailLayout, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;
  removeEventListener<K extends keyof MasterDetailLayoutEventMap>(type: K, listener: (this: MasterDetailLayout, ev: MasterDetailLayoutEventMap[K]) => unknown, options?: boolean | EventListenerOptions): void;
  removeEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: MasterDetailLayout, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | EventListenerOptions): void;
  removeEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions): void;
}

declare global {
  interface HTMLElementTagNameMap {
    'u-master-detail-layout': MasterDetailLayout;
  }
}
