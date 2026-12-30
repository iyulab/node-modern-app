import { html, nothing, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import '@iyulab/components/button';
import '@iyulab/components/icon';

import { StyledElement } from '../internals/StyledElement.js';
import { getLocaleStrings } from '../internals/locale.js';
import { enumeratedValues } from '@iyulab/components/utilities/enumerated';
import { styles } from './DecisionList.styles.js';

type ElementParts = 'host' | 'base' | 'item' | 'title' | 'measure' | 'description' | 'options' | 'option' | 'settled' | 'action';

/** 물음에 줄 수 있는 답 하나. */
export interface DecisionOption {
  /** 무엇을 하는가(예: «People 로 바꾸기»). */
  label: string;
  /** 그 답이 낳는 것(예: «03/04/2026 → Apr 3»). 단추의 끝에 옅게 적는다. */
  note?: string;
}

/** 정해야 할 것 하나. */
export interface DecisionItem {
  /** 무엇이 막혔는가(예: «“HR” 이라는 부서가 없습니다»). */
  title: string;
  /** 왜 · 권하는 답의 근거. 정하고 나면 접힌다. */
  description?: string;
  /** 얼마나 걸려 있는가(예: «9 rows»). 제목의 끝에 선다. */
  measure?: string;
  /** 답들 — 권하는 것부터. 고른 줄에만 그린다. */
  options?: DecisionOption[];
  /** 어떻게 정했는가(예: «HR is now People»). 주면 줄이 이 말로 접히고 답을 그리지 않는다. */
  settled?: string;
  /** 정한 것을 되돌릴 수 없다 — «되돌리기» 를 그리지 않는다. */
  final?: boolean;
  /** 줄마다의 딸린 행동(예: «See the 9 rows»). 누르면 `item-action` 이 난다. */
  action?: string;
}

/** 모양 — `focus`: 고른 줄 하나가 답을 펼친다(기본) · `open`: 줄마다 답이 곁에 다 펴져 있고, 고르는 줄이 없다. */
export type DecisionListAppearance = 'focus' | 'open';

/** 줄에서 난 일의 내용. */
export interface DecisionItemDetail {
  /** 줄의 자리(0부터). */
  index: number;
  /** 그 줄. */
  item: DecisionItem;
}
/** `item-choose` 의 내용. */
export interface DecisionChooseDetail extends DecisionItemDetail {
  /** 고른 답의 자리(0부터). */
  option: number;
}

/**
 * 정할 것의 목록 — 사람이 답해야 풀리는 물음을 까닭마다 한 줄로 묶고, 그 줄에서 바로 답하고, 되돌린다.
 *
 * 가져오기의 틀린 줄, 맞지 않는 입금, 겹치는 기록처럼 «같은 까닭이면 같은 답» 인 일에 쓴다. 고른 줄이 근거와 답을 펼치고,
 * 정한 줄은 어떻게 정했는지 한 마디와 «되돌리기» 로 접힌다. 요소는 답을 들고 있지 않는다 — `item-choose` 를 받은 앱이
 * 그 줄에 `settled` 를 적고 다음에 고를 줄을 `selected` 로 준다.
 *
 * 물음이 몇 안 되고 서로 다르면 `appearance="open"` — 답이 물음 곁에 늘 서 있고, 정한 줄은 어떻게 정했는지 한 마디만 남는다.
 *
 * 기다리는 일로 «가는» 목록은 `u-attention-list` 다.
 *
 * ```html
 * <u-decision-list label="Things to decide" .selected=${0} .items=${[
 *   { title: 'We have no department called “HR”', description: 'The closest one here is People.', measure: '9 rows',
 *     options: [{ label: 'Use People for all 9', note: 'remembered for the next file' }, { label: 'Leave these rows out' }] },
 *   { title: 'These dates can be read two ways', measure: '6 rows', settled: 'Read with the day first' },
 * ]}></u-decision-list>
 * ```
 *
 * @csspart base - 목록(`<ul>`)
 * @csspart item - 한 줄
 * @csspart title - 무엇이 막혔는가
 * @csspart measure - 얼마나 걸려 있는가
 * @csspart description - 까닭
 * @csspart options - 답들
 * @csspart option - 답 하나(`<button>`)
 * @csspart settled - 어떻게 정했는가
 * @csspart action - 딸린 행동(`u-button`)
 * @event item-select - 고른 줄이 바뀌었다(`{ index, item }`)
 * @event item-choose - 답을 골랐다(`{ index, item, option }`)
 * @event item-undo - 정한 것을 되돌리려 한다(`{ index, item }`)
 * @event item-action - 딸린 행동을 눌렀다(`{ index, item }`)
 * @cssprop --decision-padding-inline - 줄의 좌우 여백(기본 `--u-space-lg`)
 * @cssprop --decision-selected-bg - 고른 줄의 면(기본 hover 면)
 */
@customElement('u-decision-list')
// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging -- typed event listeners (the DOM's own `HTMLMediaElementEventMap` pattern): the merged addEventListener/removeEventListener overloads
export class DecisionList extends StyledElement<ElementParts> {
  static styles = [super.styles, styles];

  /** 목록 밖의 값은 조용히 기본 모양이 된다 — 개발 모드에서 한 번 알린다(`UElement.enumerated`). */
  static override enumerated = {
    ...super.enumerated,
    appearance: enumeratedValues<DecisionListAppearance>()(['focus', 'open']),
  };

  /** 정할 것들. 속성으로만 준다. */
  @property({ attribute: false }) items: DecisionItem[] = [];
  /** 목록의 접근 가능한 이름. */
  @property({ type: String }) label = '';
  /** 고른 줄의 자리(0부터). 없으면 `-1`. */
  @property({ type: Number }) selected = -1;
  /** 모양. `open` 은 물음이 몇 안 될 때 — 줄마다 답이 다 펴져 있고 `selected` 와 숫자 키를 쓰지 않는다. */
  @property({ type: String, reflect: true }) appearance: DecisionListAppearance = 'focus';

  /** 다시 그리기 직전에 초점이 어느 줄 안에 있었는가 — 답 단추는 정하는 순간 사라지므로 초점을 고른 줄로 옮긴다. */
  private heldFocus = false;
  /** 마지막으로 답하거나 되돌린 줄 — `open` 에서 사라진 단추의 초점이 갈 곳을 여기서부터 찾는다. */
  private touched = 0;

  protected willUpdate(): void {
    this.heldFocus = Boolean((this.renderRoot as ShadowRoot | undefined)?.activeElement);
  }

  protected updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (this.appearance === 'open') {
      const stop = this.heldFocus && this.focusIsLoose() ? this.nextStop() : null;
      // 되돌리기는 방금 생긴 요소라 제 그림을 마친 뒤에야 초점을 받는다.
      if (stop) void Promise.resolve((stop as HTMLElement & { updateComplete?: Promise<unknown> }).updateComplete).then(() => { if (this.focusIsLoose()) stop.focus(); });
      return;
    }
    const head = this.renderRoot.querySelector<HTMLElement>('.head[tabindex="0"]');
    if (this.heldFocus && !(this.renderRoot as ShadowRoot).activeElement) head?.focus();
    // 바깥(단축키)에서 고른 줄도 보이는 자리로 — 처음 그릴 때는 화면을 움직이지 않는다.
    const was = changed.get('selected');
    if (was !== undefined && was >= 0 && this.selected >= 0) head?.closest('.item')?.scrollIntoView({ block: 'nearest' });
  }

  /** 사라진 단추의 초점이 아직 아무 데도 없는가 — 그사이 앱이 다음 할 일(제 단추)로 옮겼으면 빼앗지 않는다. */
  private focusIsLoose(): boolean {
    const at = (this.getRootNode() as Document | ShadowRoot).activeElement;
    return !(this.renderRoot as ShadowRoot).activeElement && (!at || at === this || at === document.body);
  }

  /** `open` 에서 누른 단추가 사라진 뒤의 자리 — 그 줄이 다시 열렸으면 그 답, 아니면 다음 열린 물음의 답, 다 정했으면 그 줄의 되돌리기. */
  private nextStop(): HTMLElement | null {
    const lines = [...this.renderRoot.querySelectorAll('.item')];
    const from = [...lines.slice(this.touched), ...lines.slice(0, this.touched)];
    return from.find((line) => line.querySelector('.option'))?.querySelector<HTMLElement>('.option')
      ?? lines[this.touched]?.querySelector<HTMLElement>('.undo') ?? null;
  }

  private detail(index: number): { detail: DecisionItemDetail; cancelable: false } {
    return { detail: { index, item: this.items[index] }, cancelable: false };
  }

  private select(index: number): void {
    if (!this.items?.[index] || index === this.selected) return;
    this.selected = index;
    this.fire<DecisionItemDetail>('item-select', this.detail(index));
  }

  private choose(index: number, option: number): void {
    const item = this.items?.[index];
    if (!item || item.settled !== undefined || !item.options?.[option]) return;
    this.touched = index;
    this.fire<DecisionChooseDetail>('item-choose', { detail: { index, item, option }, cancelable: false });
  }

  private undo(index: number): void {
    this.touched = index;
    this.fire<DecisionItemDetail>('item-undo', this.detail(index));
  }

  /** 화살표 · Home · End 는 줄을 옮기고(제목에 초점이 있을 때), 숫자는 고른 줄의 답을 고른다. */
  private onKey = (event: KeyboardEvent): void => {
    if (this.appearance === 'open') return;
    if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
    if (/^[1-9]$/.test(event.key) && this.items?.[this.selected]?.options?.[Number(event.key) - 1] && this.items[this.selected].settled === undefined) {
      event.preventDefault();
      event.stopPropagation(); // 앱이 같은 숫자를 화면 단축키로 걸어 두었어도 한 번만 답한다
      this.choose(this.selected, Number(event.key) - 1);
      return;
    }
    if (!(event.target as Element).matches('.head')) return;
    const last = (this.items?.length ?? 0) - 1;
    const from = [...this.renderRoot.querySelectorAll('.head')].indexOf(event.target as Element);
    const to = event.key === 'ArrowDown' ? Math.min(last, from + 1) : event.key === 'ArrowUp' ? Math.max(0, from - 1)
      : event.key === 'Home' ? 0 : event.key === 'End' ? last : -1;
    if (to < 0) return;
    event.preventDefault();
    this.select(to);
    void this.updateComplete.then(() => this.renderRoot.querySelectorAll<HTMLElement>('.head')[to]?.focus());
  };

  private renderItem(item: DecisionItem, index: number) {
    const on = index === this.selected;
    const count = this.items.length;
    const tabbable = on || (index === 0 && !(this.selected >= 0 && this.selected < count));
    const settled = item.settled !== undefined;
    return html`
      <li class="item" part="item" ?data-selected=${on} ?data-settled=${settled}>
        <button class="head" type="button" aria-current=${on ? 'true' : nothing} tabindex=${tabbable ? 0 : -1} @click=${() => this.select(index)}>
          <span class="title" part="title">${item.title}</span>
          ${item.measure ? html`<span class="measure" part="measure">${item.measure}</span>` : nothing}
        </button>
        ${settled ? html`
          <div class="settled" part="settled">
            <u-icon lib="internal" name="check" aria-hidden="true"></u-icon><span>${item.settled}</span>
            ${item.final ? nothing : html`<u-button class="undo" appearance="link" size="sm" aria-label=${`${getLocaleStrings().decisionUndo} — ${item.title}`}
              @click=${() => this.undo(index)}>${getLocaleStrings().decisionUndo}</u-button>`}
          </div>`
        : item.description ? html`<p class="description" part="description">${item.description}</p>` : nothing}
        ${on && !settled && item.options?.length ? html`
          <div class="options" part="options" role="group" aria-label=${item.title}>
            ${item.options.map((option, k) => html`
              <button class="option" part="option" type="button" aria-keyshortcuts=${k < 9 ? String(k + 1) : nothing} @click=${() => this.choose(index, k)}>
                ${k < 9 ? html`<kbd aria-hidden="true">${k + 1}</kbd>` : nothing}
                <span class="option-label">${option.label}</span>
                ${option.note ? html`<span class="note">${option.note}</span>` : nothing}
              </button>`)}
          </div>` : nothing}
        ${item.action ? html`<u-button class="action" part="action" appearance="link" size="sm" @click=${() => this.fire<DecisionItemDetail>('item-action', this.detail(index))}>${item.action}</u-button>` : nothing}
      </li>
    `;
  }

  /** `open` 의 한 줄 — 물음과 까닭 곁에 답이 서고, 정한 줄은 그 한 마디와 «고치기» 만 남는다. */
  private renderOpenItem(item: DecisionItem, index: number) {
    const action = item.action ? html`<u-button class="action" part="action" appearance="link" size="sm" @click=${() => this.fire<DecisionItemDetail>('item-action', this.detail(index))}>${item.action}</u-button>` : nothing;
    if (item.settled !== undefined) return html`
      <li class="item" part="item" data-settled>
        <div class="settled" part="settled">
          <u-icon lib="internal" name="check" aria-hidden="true"></u-icon><span>${item.settled}</span>
          ${item.final ? nothing : html`<u-button class="undo" appearance="link" size="sm" aria-label=${`${getLocaleStrings().decisionChange} — ${item.title}`}
            @click=${() => this.undo(index)}>${getLocaleStrings().decisionChange}</u-button>`}
        </div>${action}
      </li>`;
    return html`
      <li class="item" part="item">
        <div class="text">
          <span class="title" part="title">${item.title}</span>
          ${item.measure ? html`<span class="measure" part="measure">${item.measure}</span>` : nothing}
          ${item.description ? html`<p class="description" part="description" id=${`why-${index}`}>${item.description}</p>` : nothing}
          ${action}
        </div>
        ${item.options?.length ? html`
          <div class="options" part="options" role="group" aria-label=${item.title} aria-describedby=${item.description ? `why-${index}` : nothing}>
            ${item.options.map((option, k) => html`
              <button class="option" part="option" type="button" @click=${() => this.choose(index, k)}>
                <span class="option-label">${option.label}</span>
                ${option.note ? html`<span class="note">${option.note}</span>` : nothing}
              </button>`)}
          </div>` : nothing}
      </li>`;
  }

  render() {
    const open = this.appearance === 'open';
    return html`
      <ul class="base" part="base" aria-label=${this.label || nothing} @keydown=${this.onKey}>
        ${(this.items ?? []).map((item, index) => (open ? this.renderOpenItem(item, index) : this.renderItem(item, index)))}
      </ul>
    `;
  }
}

/** Events `<u-decision-list>` dispatches — bubbling and composed. */
export interface DecisionListEventMap {
  /** A different line was selected. */
  'item-select': CustomEvent<DecisionItemDetail>;
  /** An answer was chosen. */
  'item-choose': CustomEvent<DecisionChooseDetail>;
  /** The settled line is to be opened again. */
  'item-undo': CustomEvent<DecisionItemDetail>;
  /** The line's own action was pressed. */
  'item-action': CustomEvent<DecisionItemDetail>;
}

/** Typed listeners for {@link DecisionListEventMap} — element-scoped, the DOM's own pattern (`HTMLMediaElementEventMap`). */
// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging -- typed event listeners (the DOM's own `HTMLMediaElementEventMap` pattern): the merged addEventListener/removeEventListener overloads
export interface DecisionList {
  addEventListener<K extends keyof DecisionListEventMap>(type: K, listener: (this: DecisionList, ev: DecisionListEventMap[K]) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: DecisionList, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;
  removeEventListener<K extends keyof DecisionListEventMap>(type: K, listener: (this: DecisionList, ev: DecisionListEventMap[K]) => unknown, options?: boolean | EventListenerOptions): void;
  removeEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: DecisionList, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | EventListenerOptions): void;
  removeEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions): void;
}

declare global {
  interface HTMLElementTagNameMap {
    'u-decision-list': DecisionList;
  }
}
