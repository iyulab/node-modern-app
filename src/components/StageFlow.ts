import { html, nothing } from 'lit';
import { property, customElement, state } from 'lit/decorators.js';
import { formatNumber } from '@iyulab/components/utilities/format';
import { enumeratedValues } from '@iyulab/components/utilities/enumerated';
import '@iyulab/components/unit-chart';
import type { UnitChartGroup } from '@iyulab/components/unit-chart';

import { StyledElement } from '../internals/StyledElement.js';
import { styles } from './StageFlow.styles.js';

type ElementParts = 'host' | 'base' | 'stage' | 'count' | 'bar' | 'pile' | 'label' | 'description' | 'note' | 'remark';

/** 단계 안의 한 묶음 — 같은 색으로 그리는 건수(`u-unit-chart` 의 묶음). */
export type StageFlowGroup = UnitChartGroup;
/** 모양 — `bars`: 막대로 견준다(기본) · `cells`: 칸마다 이름 · 수 · 그림이 위에서 아래로, 칸 사이는 선. */
export type StageFlowAppearance = 'bars' | 'cells';
/** `cells` 에서 보조 줄이 서는 자리 — `below`: 수 아래 제 줄(기본) · `beside`: 수와 같은 줄. */
export type StageFlowDescriptionPlacement = 'below' | 'beside';
/** `stage-change` 의 내용. */
export interface StageFlowChangeDetail {
  /** 고른 단계의 자리(0부터). */
  index: number;
  /** 고른 단계. */
  item: StageFlowItem;
}

/** 단계의 톤 — `warning` 은 «밀리기 시작», `negative` 는 «병목» 같은 막힘. */
export type StageFlowTone = 'neutral' | 'warning' | 'negative';

/** 흐름의 한 단계. */
export interface StageFlowItem {
  /** 단계 이름. */
  label: string;
  /** 그 단계에 머문 건수 — 막대 높이가 된다. */
  count: number;
  /** 수 아래 보조 줄(그 단계에 묶인 금액 등). */
  description?: string;
  /** 누르면 갈 곳 — 주면 단계 전체가 링크가 된다(이름 = 단계 이름 + 수 + 보조 줄). */
  href?: string;
  /** 단계의 톤. 기본 `neutral`. */
  tone?: StageFlowTone;
  /** 톤을 준 이유 — 단계 아래 알약으로 그리고 이름에도 싣는다(색만으로 전하지 않게). */
  note?: string;
  /** 알약만의 톤 — 비우면 `tone`. 수와 막대는 그대로 두고 까닭만 물들일 때 준다. */
  noteTone?: StageFlowTone;
  /** 짧은 덧말(`'+58 since yesterday'`) — `cells` 에서는 이름 줄 끝, `bars` 에서는 알약 아래에 선다. */
  remark?: string;
  /** 덧말의 톤. 기본 `neutral`(옅은 글자). */
  remarkTone?: StageFlowTone;
  /** 건수를 묶음으로 가른 것 — 주면 막대 대신 표의 더미로 그린다(표 하나 = `per` 건, 묶음마다 색). */
  groups?: StageFlowGroup[];
}

/**
 * 단계 흐름 — 순서가 있는 단계마다 «지금 몇 건이 머물러 있나» 를 막대로 견주고, 막힌 단계를 짚는다.
 *
 * 주문 · 작업 · 결재처럼 일이 정해진 단계를 차례로 지나가는 화면의 첫 줄이다. 단계를 독립된 KPI 타일로 늘어놓으면
 * «순서» 와 «상대 규모» 가 사라져 어디가 막혔는지 숫자를 하나씩 견줘야 한다 — 이 요소는 그 둘을 모양으로 준다:
 * 막대 높이는 가장 많은 단계에 대한 비율이고, 단계 사이에는 흐름 표시가 놓인다.
 *
 * `u-steps` 는 «한 레코드가 어디까지 왔나» 이고, 이것은 «여러 레코드가 단계마다 몇 건 쌓였나» 다.
 *
 * ```html
 * <u-stage-flow label="Order flow" unit="orders" .items=${[
 *   { label: 'Received', count: 403, description: '$626k', href: '/orders?stage=0' },
 *   { label: 'Billing', count: 669, description: '$187k', tone: 'negative', note: '2.1× usual', href: '/orders?stage=5' },
 * ]}></u-stage-flow>
 * ```
 *
 * 좁은 폭에서는 단계가 다음 줄로 넘어간다(각 단계의 최소 폭은 `--stage-flow-min-width`).
 *
 * @csspart base - 단계 목록(`<ol>`)
 * @csspart stage - 한 단계(링크면 `<a>`, 아니면 `<div>`)
 * @csspart count - 건수
 * @csspart bar - 상대 규모 막대
 * @csspart pile - 묶음을 준 단계의 표 더미(`u-unit-chart`)
 * @csspart label - 단계 이름(번호 포함)
 * @csspart description - 보조 줄
 * @csspart note - 톤을 준 이유 알약
 * @csspart remark - 짧은 덧말
 * @slot stage-N - N번째(0부터) 단계의 끝에 싣는 내용 — 머문 날 · 들어옴/나감 같은 그 단계의 덧말. 누를 수 있는 것은 넣지 않는다
 * @event stage-change - `selectable` 에서 고른 단계가 바뀌었다(`{ index, item }`)
 * @cssprop --stage-flow-bar-height - 막대 칸의 높이(기본 `6.5rem`). `cells` 에서 `0px` 이면 그림과 그 여백이 접힌다(읽히는 이름은 남는다)
 * @cssprop --stage-flow-min-width - 한 단계의 최소 폭(기본 `7rem`) — 이보다 좁아지면 다음 줄로 넘어간다
 */
@customElement('u-stage-flow')
// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging -- typed event listeners (the DOM's own `HTMLMediaElementEventMap` pattern): the merged addEventListener/removeEventListener overloads
export class StageFlow extends StyledElement<ElementParts> {
  /** 목록 밖의 값은 조용히 기본 모양이 된다 — 개발 모드에서 한 번 알린다(`UElement.enumerated`). */
  static override enumerated = {
    ...super.enumerated,
    appearance: enumeratedValues<StageFlowAppearance>()(['bars', 'cells']),
    descriptionPlacement: enumeratedValues<StageFlowDescriptionPlacement>()(['below', 'beside']),
  };

  static styles = [super.styles, styles];

  /** 단계들 — 흐름 순서대로. 속성으로만 준다. */
  @property({ attribute: false }) items: StageFlowItem[] = [];
  /** 건수 뒤의 단위(예: `'건'`). */
  @property({ type: String }) unit = '';
  /** 목록의 접근 가능한 이름(예: `'주문 흐름'`). */
  @property({ type: String }) label = '';
  /** 단계 이름 앞에 순번(01, 02 …)을 붙인다 — 순서 자체가 정보일 때. */
  @property({ type: Boolean, reflect: true }) numbered = false;
  /** 막대 비율의 기준값 — 비우면 가장 많은 단계. 여러 흐름을 같은 눈금으로 견줄 때 준다. */
  @property({ type: Number }) max?: number;
  /** 모양. `cells` 는 칸마다 이름 · 수 · 그림 순서로 싣고 칸 사이에 선을 둔다. */
  @property({ type: String, reflect: true }) appearance: StageFlowAppearance = 'bars';
  /** `cells` 에서 보조 줄의 자리. `beside` 면 수 옆에 서서 칸이 한 줄 낮아진다. */
  @property({ type: String, reflect: true, attribute: 'description-placement' }) descriptionPlacement: StageFlowDescriptionPlacement = 'below';
  /** 묶음을 준 단계에서 표 하나가 뜻하는 건수. */
  @property({ type: Number }) per = 1;
  /** 단계를 고를 수 있게 한다 — 단계가 누름 단추가 되고(`href` 는 쓰지 않는다) 좌우 키로 옮긴다. */
  @property({ type: Boolean, reflect: true }) selectable = false;
  /** 고른 단계의 자리(0부터). */
  @property({ type: Number }) selected?: number;
  /** `cells` 에서 요소가 이 폭(px)보다 좁으면 칸이 세로 줄이 된다 — 이름 · 보조 줄이 왼쪽, 수가 오른쪽, 더미는 그 아래 가로로. */
  @property({ type: Number, attribute: 'stack-below' }) stackBelow?: number;

  @state() private stacked = false;
  private resizeObserver?: ResizeObserver;

  connectedCallback(): void {
    super.connectedCallback();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver ??= new ResizeObserver(() => this.measure());
      this.resizeObserver.observe(this);
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resizeObserver?.disconnect();
  }

  protected willUpdate(): void {
    this.measure();
  }

  private measure(): void {
    this.stacked = this.appearance === 'cells' && this.stackBelow !== undefined
      && this.getBoundingClientRect().width < this.stackBelow;
  }

  private ratio(count: number, max: number): number {
    if (!(max > 0) || !(count > 0)) return 0;
    return Math.min(1, count / max);
  }

  /** 단계를 고르고 알린다 — 이미 고른 단계면 아무 일도 없다. */
  private select(index: number): void {
    const item = this.items?.[index];
    if (!item || index === this.selected) return;
    this.selected = index;
    this.fire<StageFlowChangeDetail>('stage-change', { detail: { index, item }, cancelable: false });
  }

  /** 좌우 · Home · End 로 단계를 옮긴다(고름이 초점을 따라간다). */
  private onKey(event: KeyboardEvent, index: number): void {
    const last = (this.items?.length ?? 0) - 1;
    const rtl = getComputedStyle(this).direction === 'rtl';
    const step = event.key === 'ArrowRight' ? (rtl ? -1 : 1) : event.key === 'ArrowLeft' ? (rtl ? 1 : -1)
      : this.stacked && event.key === 'ArrowDown' ? 1 : this.stacked && event.key === 'ArrowUp' ? -1 : 0;
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? last : step ? Math.max(0, Math.min(last, index + step)) : -1;
    if (next < 0) return;
    event.preventDefault();
    this.select(next);
    void this.updateComplete.then(() => this.renderRoot.querySelectorAll<HTMLElement>('button.stage')[next]?.focus());
  }

  render() {
    const items = this.items ?? [];
    const max = this.max ?? Math.max(0, ...items.map((i) => i.count));
    const beside = this.appearance === 'cells' && this.descriptionPlacement === 'beside';
    const width = String(items.length).length < 2 ? 2 : String(items.length).length;

    return html`
      <ol class="base" part="base" ?data-stacked=${this.stacked} aria-label=${this.label || nothing}>
        ${items.map((item, i) => {
          const tone = item.tone ?? 'neutral';
          const count = formatNumber(item.count);
          const ratio = this.ratio(item.count, max);
          const groups = item.groups?.length ? item.groups : undefined;
          const figure = html`<span class="count" part="count"><span class="figure">${count}</span>${this.unit ? html`<span class="unit">${this.unit}</span>` : nothing}</span>`;
          const description = item.description ? html`<span class="description" part="description">${item.description}</span>` : nothing;
          const body = html`
            <span class="label" part="label">${this.numbered
              ? html`<span class="index" aria-hidden="true">${String(i + 1).padStart(width, '0')}</span>`
              : nothing}${item.label}</span>
            ${beside ? html`<span class="figures">${figure}${description}</span>` : figure}
            <span class="well" ?data-pile=${!!groups} aria-hidden=${groups ? nothing : 'true'}>
              ${groups
                ? html`<u-unit-chart class="pile" part="pile" flow=${this.stacked ? 'row' : 'up'} .groups=${groups} .per=${this.per}></u-unit-chart>`
                : html`<span class="bar" part="bar" .style=${`--_ratio:${ratio}`} ?data-empty=${ratio === 0}></span>`}
            </span>
            ${beside ? nothing : description}
            ${item.note ? html`<span class="note" part="note" data-tone=${item.noteTone ?? tone}>${item.note}</span>` : nothing}
            ${item.remark ? html`<span class="remark" part="remark" data-tone=${item.remarkTone ?? 'neutral'}>${item.remark}</span>` : nothing}
            <span class="extra"><slot name="stage-${i}"></slot></span>
          `;
          if (this.selectable) {
            const on = i === this.selected;
            const tabbable = this.selected == null || !items[this.selected] ? i === 0 : on;
            return html`
              <li class="item" data-tone=${tone} ?data-remark=${!!item.remark} ?data-selected=${on} ?data-empty=${item.count === 0}>
                <button class="stage" part="stage" type="button" aria-pressed=${on ? 'true' : 'false'}
                  tabindex=${tabbable ? 0 : -1} @click=${() => this.select(i)} @keydown=${(e: KeyboardEvent) => this.onKey(e, i)}>${body}</button>
              </li>
            `;
          }
          return html`
            <li class="item" data-tone=${tone} ?data-remark=${!!item.remark} ?data-empty=${item.count === 0}>
              ${item.href
                ? html`<a class="stage" part="stage" href=${item.href}>${body}</a>`
                : html`<div class="stage" part="stage">${body}</div>`}
            </li>
          `;
        })}
      </ol>
    `;
  }
}

/** Events `<u-stage-flow>` dispatches — bubbling and composed. */
export interface StageFlowEventMap {
  /** A different stage was selected (`selectable`). */
  'stage-change': CustomEvent<StageFlowChangeDetail>;
}

/** Typed listeners for {@link StageFlowEventMap} — element-scoped, the DOM's own pattern (`HTMLMediaElementEventMap`). */
// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging -- typed event listeners (the DOM's own `HTMLMediaElementEventMap` pattern): the merged addEventListener/removeEventListener overloads
export interface StageFlow {
  addEventListener<K extends keyof StageFlowEventMap>(type: K, listener: (this: StageFlow, ev: StageFlowEventMap[K]) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: StageFlow, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;
  removeEventListener<K extends keyof StageFlowEventMap>(type: K, listener: (this: StageFlow, ev: StageFlowEventMap[K]) => unknown, options?: boolean | EventListenerOptions): void;
  removeEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: StageFlow, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | EventListenerOptions): void;
  removeEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions): void;
}

declare global {
  interface HTMLElementTagNameMap {
    'u-stage-flow': StageFlow;
  }
}
