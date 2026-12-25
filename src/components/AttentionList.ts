import { html, nothing } from 'lit';
import { property, customElement, state } from 'lit/decorators.js';
import { formatNumber } from '@iyulab/components/utilities/format';
import '@iyulab/components/button';
import '@iyulab/components/icon';
import { enumeratedValues } from '@iyulab/components/utilities/enumerated';

import { StyledElement } from '../internals/StyledElement.js';
import { styles } from './AttentionList.styles.js';

type ElementParts = 'host' | 'base' | 'item' | 'rail' | 'title' | 'description' | 'count' | 'action' | 'mix' | 'remark' | 'trend' | 'group' | 'level';

/** 모양 — `rail`: 긴급도 띠 · 글 · 건수 · 행동(기본) · `breakdown`: 건수가 앞에 서고 그 건수의 속을 몫 막대로 — 합을 나눠 읽는 줄 · `lead`: 건수가 긴급도 색으로 앞에 선다(띠 없음) — 수를 먼저 읽는 목록. */
export type AttentionAppearance = 'rail' | 'breakdown' | 'lead';
/** 건수의 한 몫 — 몫 막대의 한 토막. */
export interface AttentionShare {
  /** 이 몫의 건수. */
  count: number;
  /** 토막의 색. 없으면 중립. */
  tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
  /** 막대 아래와 이름에 건수와 함께 적는 이름. 없으면 토막만 그린다. */
  label?: string;
}
/** `item-action` 의 내용. */
export interface AttentionActionDetail {
  /** 줄의 자리(0부터). */
  index: number;
  /** 그 줄. */
  item: AttentionItem;
}

/** 줄의 긴급도 — `negative` 지금 어긋남(지연) · `warning` 곧 어긋남(임박) · `info` 확인할 것 · `neutral` 참고. */
export type AttentionTone = 'negative' | 'warning' | 'info' | 'neutral';

/** 사람이 봐야 하는 일 한 줄. */
export interface AttentionItem {
  /** 무엇인가(예: «납기 지연»). */
  title: string;
  /** 왜 · 기준(예: «약속한 날을 넘긴 주문 — 가장 오래된 것 39일»). */
  description?: string;
  /** 해당 건수. `0` 이면 줄이 물러서고 행동을 그리지 않는다 — 할 일이 없다. */
  count: number;
  /** 긴급도. 기본 `neutral`. */
  tone?: AttentionTone;
  /** 행동이 갈 곳. `action` 과 함께 주면 줄 끝에 그 버튼을 그린다. */
  href?: string;
  /** 행동 이름(예: «처리하기», «대조하기»). `href` 없이 주면 그 자리에서 하는 행동이다 — 누르면 `item-action` 이 난다. */
  action?: string;
  /** 건수를 몫으로 가른 것 — `breakdown` 모양에서 건수 옆 몫 막대가 된다. */
  shares?: AttentionShare[];
  /** 몫 막대 아래의 글. 없으면 이름 있는 몫을 건수와 함께 적는다 — 적을 몫이 없을 때의 말(예: «급한 것 없음»)을 여기에. */
  sharesNote?: string;
  /** 행동이 없는 줄의 끝에 적는 말(예: «기다리는 중»). */
  remark?: string;
  /** 끝말 위에 그리는 짧은 수열(예: 줄에 든 건마다 며칠 늦었나) — 긴급도 색의 작은 막대. 뜻은 `remark` 가 말한다(막대는 읽어 주지 않는다). */
  trend?: number[];
  /** 그 자리 행동이 진행 중이다 — 버튼이 돌고 다시 눌리지 않는다. */
  busy?: boolean;
  /** 묶음 이름(예: «Overdue»). 같은 이름이 이어진 줄들이 한 머리(이름 + 줄 수) 아래 선다 — 머리는 스크롤에 붙는다. */
  group?: string;
  /** 건수 자리에 적는 말(예: «9 days over», «Due 17:00») — 얼마나 급한지를 수 대신 말로. `count` 는 그대로 «할 일이 있는가» 를 가른다. */
  measure?: string;
  /** `0`–`1`: 건수(또는 `measure`) 아래의 가는 막대 — 허락된 시간이 얼마나 찼는가. 긴급도 색. 뜻은 글이 말한다(막대는 읽어 주지 않는다). */
  level?: number;
}

/**
 * 주의 목록 — 자동으로 넘어가지 못하고 사람을 기다리는 일을 한 줄씩: 긴급도 띠 · 무엇과 왜 · 건수 · 그 일로 가는 행동.
 *
 * 업무 앱의 첫 화면이 «오늘 사람이 손대야 할 것» 을 모을 때 같은 줄을 매번 손으로 짰다 — 태그 · 설명 · 숫자 · 버튼의 칸 폭과
 * 정렬이 화면마다 달라진다. 이 요소가 그 줄의 모양을 정한다. 긴급도는 띠의 색과 함께 `title` 의 말로 전한다(색만으로 전하지 않는다).
 *
 * ```html
 * <u-attention-list label="Needs a person" .items=${[
 *   { title: 'Late', description: 'Past the promised date — oldest 39 days', count: 14, tone: 'negative', href: '/orders?view=late', action: 'Open' },
 *   { title: 'Due in 3 days', count: 8, tone: 'warning', href: '/orders?view=soon', action: 'Open' },
 *   { title: 'Partner requests', description: 'Nothing new', count: 0 },
 * ]}></u-attention-list>
 * ```
 *
 * @csspart base - 목록(`<ul>`)
 * @csspart item - 한 줄
 * @csspart rail - 긴급도 띠
 * @csspart title - 무엇인가
 * @csspart description - 왜 · 기준
 * @csspart count - 건수
 * @csspart action - 행동 버튼(`u-button`)
 * @csspart mix - 몫 막대(`breakdown`)
 * @csspart remark - 행동이 없는 줄의 끝말
 * @csspart trend - 끝말 위의 작은 막대들
 * @csspart group - 묶음 머리(이름 + 줄 수)
 * @csspart level - 건수 아래의 가는 막대
 * @event item-action - `href` 없는 행동을 눌렀다(`{ index, item }`)
 * @event item-select - `selectable` 에서 고른 줄이 바뀌었다(`{ index, item }`)
 * @cssprop --attention-mix-width - 몫 막대 칸의 폭(기본 `7.5rem`)
 * @cssprop --attention-warning-count-color - `lead` 에서 `warning` 줄의 건수 색(기본 본문색)
 * @cssprop --attention-selected-bg - 고른 줄의 면(기본 hover 면)
 */
@customElement('u-attention-list')
// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging -- typed event listeners (the DOM's own `HTMLMediaElementEventMap` pattern): the merged addEventListener/removeEventListener overloads
export class AttentionList extends StyledElement<ElementParts> {
  /** 목록 밖의 값은 조용히 기본 모양이 된다 — 개발 모드에서 한 번 알린다(`UElement.enumerated`). */
  static override enumerated = {
    ...super.enumerated,
    appearance: enumeratedValues<AttentionAppearance>()(['rail', 'breakdown', 'lead']),
  };

  static styles = [super.styles, styles];

  /** 모양. */
  @property({ type: String, reflect: true }) appearance: AttentionAppearance = 'rail';
  /** 줄들 — 급한 것부터. 속성으로만 준다. */
  @property({ attribute: false }) items: AttentionItem[] = [];
  /** 목록의 접근 가능한 이름(예: `'사람이 봐야 하는 것'`). */
  @property({ type: String }) label = '';
  /** 줄을 고를 수 있다 — 줄 전체가 단추가 되고(행동 단추 대신 끝말과 화살표), 고른 줄을 `selected` 로 든다. 처리는 옆의 상세에서. */
  @property({ type: Boolean, reflect: true }) selectable = false;
  /** 고른 줄의 자리(0부터). 없으면 `-1`. */
  @property({ type: Number }) selected = -1;
  /** `breakdown` · `lead` 에서 요소가 이 폭(px)보다 좁으면 줄이 쌓인다 — `breakdown`: 건수 옆에 글, 그 아래 몫 막대, 그 아래 행동 · `lead`: 건수(또는 말과 막대)가 위, 글이 그 아래 온 폭으로. */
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

  /** 다시 그리기 직전에 초점이 줄 위에 있었는가 — 그 줄이 사라져도 초점은 목록에 남아야 한다. */
  private heldFocus = false;

  protected willUpdate(): void {
    this.measure();
    this.heldFocus = Boolean((this.renderRoot as ShadowRoot | undefined)?.activeElement?.closest?.('button.row'));
  }

  protected updated(): void {
    // 고른 줄을 처리해 목록에서 빼면 그 단추가 사라진다 — 초점을 문서로 흘리지 않고 지금 Tab 이 닿는 줄(고른 줄)로 옮긴다.
    if (this.heldFocus && !(this.renderRoot as ShadowRoot).activeElement) {
      this.renderRoot.querySelector<HTMLElement>('button.row[tabindex="0"]')?.focus();
    }
  }

  private measure(): void {
    this.stacked = this.appearance !== 'rail' && this.stackBelow !== undefined
      && this.getBoundingClientRect().width < this.stackBelow;
  }

  /** 줄을 고른다 — 같은 줄이면 알리지 않는다. */
  private select(index: number): void {
    const item = this.items?.[index];
    if (!item || index === this.selected) return;
    this.selected = index;
    this.fire<AttentionActionDetail>('item-select', { detail: { index, item }, cancelable: false });
  }

  private onKey(event: KeyboardEvent, index: number): void {
    const last = (this.items?.length ?? 0) - 1;
    const next = event.key === 'ArrowDown' ? Math.min(last, index + 1) : event.key === 'ArrowUp' ? Math.max(0, index - 1)
      : event.key === 'Home' ? 0 : event.key === 'End' ? last : -1;
    if (next < 0) return;
    event.preventDefault();
    this.select(next);
    void this.updateComplete.then(() => this.renderRoot.querySelectorAll<HTMLElement>('button.row')[next]?.focus());
  }

  private act(index: number, item: AttentionItem): void {
    if (item.busy) return;
    this.fire<AttentionActionDetail>('item-action', { detail: { index, item }, cancelable: false });
  }

  /** 몫 막대 — 토막의 폭이 몫의 비율이고, 아래에 이름 있는 몫을 적는다. 보조기기에는 그 글이 간다. */
  private renderMix(item: AttentionItem) {
    const shares = (item.shares ?? []).filter((s) => s.count > 0);
    const named = item.sharesNote ?? shares.filter((s) => s.label).map((s) => `${s.label} ${formatNumber(s.count)}`).join(' · ');
    return html`
      <span class="mix-cell">
        ${shares.length ? html`<span class="mix" part="mix" aria-hidden="true">${shares.map((s) =>
          html`<span class="share" data-tone=${s.tone ?? 'neutral'} .style=${`flex-grow:${s.count}`}></span>`)}</span>` : nothing}
        ${named ? html`<span class="mix-note">${named}</span>` : nothing}
      </span>
    `;
  }

  /** 줄의 끝 — 작은 막대들(있으면)과 끝말. */
  private renderEnd(item: AttentionItem) {
    const trend = item.trend?.length ? item.trend : undefined;
    if (!trend && !item.remark) return nothing;
    const top = trend ? Math.max(...trend, 0) : 0;
    return html`
      <span class="end">
        ${trend ? html`<span class="trend" part="trend" aria-hidden="true">${trend.map((v) =>
          html`<span class="tick" .style=${`--_v:${top > 0 ? Math.max(0, v) / top : 0}`}></span>`)}</span>` : nothing}
        ${item.remark ? html`<span class="remark" part="remark">${item.remark}</span>` : nothing}
      </span>
    `;
  }

  /** 건수 칸 — 수, 또는 그 자리의 말(`measure`), 그 아래 가는 막대(`level`). */
  private renderCount(item: AttentionItem) {
    const level = typeof item.level === 'number' ? Math.max(0, Math.min(1, item.level)) : undefined;
    return html`
      <span class="count" part="count" ?data-measure=${item.measure !== undefined}>
        ${item.measure ?? formatNumber(item.count)}
        ${level === undefined ? nothing : html`<span class="level" part="level" aria-hidden="true" .style=${`--_level:${level}`}></span>`}
      </span>
    `;
  }

  private renderItem(item: AttentionItem, index: number) {
    const idle = !(item.count > 0);
    const tone = idle ? 'neutral' : (item.tone ?? 'neutral');
    const text = html`
      <span class="text">
        <span class="title" part="title">${item.title}</span>
        ${item.description ? html`<span class="description" part="description">${item.description}</span>` : nothing}
      </span>
    `;
    if (this.selectable) {
      const on = index === this.selected;
      const tabbable = on || (this.selected < 0 && index === 0) || (this.selected >= (this.items?.length ?? 0) && index === 0);
      return html`
        <li class="item" part="item" data-tone=${tone} ?data-idle=${idle} ?data-selected=${on}>
          <button class="row" type="button" aria-pressed=${on ? 'true' : 'false'} tabindex=${tabbable ? 0 : -1}
            @click=${() => this.select(index)} @keydown=${(e: KeyboardEvent) => this.onKey(e, index)}>
            <span class="rail" part="rail" aria-hidden="true"></span>
            ${this.appearance === 'breakdown' ? this.renderMix(item) : nothing}
            ${text}
            ${this.renderCount(item)}
            <span class="action-cell">
              ${this.renderEnd(item)}
              <u-icon class="chevron" lib="internal" name="chevron-right" aria-hidden="true"></u-icon>
            </span>
          </button>
        </li>
      `;
    }
    return html`
      <li class="item" part="item" data-tone=${tone} ?data-idle=${idle}>
        <span class="rail" part="rail" aria-hidden="true"></span>
        ${this.appearance === 'breakdown' ? this.renderMix(item) : nothing}
        ${text}
        ${this.renderCount(item)}
        <span class="action-cell">
          ${!idle && item.href && item.action
            ? html`<u-button part="action" appearance="outlined" size="sm" href=${item.href}>${item.action}</u-button>`
            : !idle && item.action
              ? html`<u-button part="action" appearance="outlined" size="sm" ?loading=${!!item.busy}
                  @click=${() => this.act(index, item)}>${item.action}</u-button>`
              : this.renderEnd(item)}
        </span>
      </li>
    `;
  }

  render() {
    const items = this.items ?? [];
    if (!items.some((item) => item.group)) {
      return html`
        <ul class="base" part="base" ?data-stacked=${this.stacked} aria-label=${this.label || nothing}>
          ${items.map((item, index) => this.renderItem(item, index))}
        </ul>
      `;
    }
    // 같은 이름이 이어진 줄들이 한 묶음 — 줄의 자리(index)는 묶음과 무관하게 처음부터 센다.
    const groups: { name: string; from: number; rows: AttentionItem[] }[] = [];
    items.forEach((item, index) => {
      const name = item.group ?? '';
      const last = groups[groups.length - 1];
      if (last && last.name === name) last.rows.push(item);
      else groups.push({ name, from: index, rows: [item] });
    });
    return html`
      <ul class="base" part="base" ?data-stacked=${this.stacked} aria-label=${this.label || nothing}>
        ${groups.map((g, gi) => html`
          <li class="group">
            ${g.name ? html`
              <div class="group-head" part="group" id="group-${gi}">
                <span class="group-name">${g.name}</span>
                <span class="group-count">${formatNumber(g.rows.length)}</span>
              </div>` : nothing}
            <ul class="group-items" aria-labelledby=${g.name ? `group-${gi}` : nothing}>
              ${g.rows.map((item, k) => this.renderItem(item, g.from + k))}
            </ul>
          </li>
        `)}
      </ul>
    `;
  }
}

/** Events `<u-attention-list>` dispatches — bubbling and composed. */
export interface AttentionListEventMap {
  /** An action without `href` was pressed. */
  'item-action': CustomEvent<AttentionActionDetail>;
  /** A different line was selected (`selectable`). */
  'item-select': CustomEvent<AttentionActionDetail>;
}

/** Typed listeners for {@link AttentionListEventMap} — element-scoped, the DOM's own pattern (`HTMLMediaElementEventMap`). */
// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging -- typed event listeners (the DOM's own `HTMLMediaElementEventMap` pattern): the merged addEventListener/removeEventListener overloads
export interface AttentionList {
  addEventListener<K extends keyof AttentionListEventMap>(type: K, listener: (this: AttentionList, ev: AttentionListEventMap[K]) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: AttentionList, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;
  removeEventListener<K extends keyof AttentionListEventMap>(type: K, listener: (this: AttentionList, ev: AttentionListEventMap[K]) => unknown, options?: boolean | EventListenerOptions): void;
  removeEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: AttentionList, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | EventListenerOptions): void;
  removeEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions): void;
}

declare global {
  interface HTMLElementTagNameMap {
    'u-attention-list': AttentionList;
  }
}
