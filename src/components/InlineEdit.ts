import { html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import '@iyulab/components/button';

import { StyledElement } from '../internals/StyledElement.js';
import { getLocaleStrings } from '../internals/locale.js';
import { slotHasContent } from '../internals/slotted.js';
import { styles } from './InlineEdit.styles.js';

type ElementParts = 'host' | 'base' | 'label' | 'value' | 'was' | 'editor' | 'meta' | 'revert' | 'invalid';

/** 문서 → 섀도 안쪽까지 내려가 실제로 초점을 가진 요소. */
const deepActive = (): Element | null => {
  let at = document.activeElement;
  while (at?.shadowRoot?.activeElement) at = at.shadowRoot.activeElement;
  return at;
};

/**
 * 읽는 글이 그대로 고치는 자리가 되는 한 줄 — 이름, 값, 그리고 곁말.
 *
 * 설정이나 기준 정보처럼 수십 가지를 읽고 그 가운데 둘셋만 고치는 화면에 쓴다. 값을 누르면 그 줄만 앱이 `editor` 슬롯에
 * 준 입력이 되고, 정하면 다시 글이 된다. 바꾸기만 하고 아직 저장하지 않은 줄은 `was` 를 주면 전 → 후와 «되돌리기» 로 선다.
 *
 * 요소는 값을 들고 있지 않는다. `edit-commit` 을 받은 앱이 입력에서 값을 읽어 `value` 와 `was` 를 준다.
 *
 * - 열기: 값을 누르거나 초점을 두고 `Enter`. 입력에 초점이 가고 글이 골라진다.
 * - 정하기: `Enter`(조합 중 · 여러 줄 입력 · 단추 위에서는 아니다), 또는 줄을 떠날 때. 고르는 순간 끝나는 입력은 앱이 `commit()` 을 부른다.
 * - 그만두기: `Esc`.
 *
 * ```html
 * <u-inline-edit label="Payment terms" value="45 days" was="30 days"
 *   @edit-commit=${(e) => this.keep('terms', e.target.querySelector('input').value)}
 *   @edit-revert=${() => this.drop('terms')}>
 *   <input slot="editor" inputmode="numeric" value="45">
 *   <span slot="meta">Jun 2, 2025</span>
 * </u-inline-edit>
 * ```
 *
 * @slot - 값의 그림(배지 · 사람 · 여러 조각). 주면 `value` 를 이긴다
 * @slot editor - 고칠 때 값 자리에 서는 입력. 늘 두어도 되고 `edit-start` 를 받고 그려도 된다
 * @slot meta - 값의 곁말(마지막으로 바꾼 날, «기본값»). `was` 가 있으면 그 자리에 «되돌리기» 가 선다
 * @csspart base - 줄
 * @csspart label - 이름
 * @csspart value - 값(`<button>`, 읽기 전용이면 `<span>`)
 * @csspart was - 바꾸기 전의 값
 * @csspart editor - 입력의 자리
 * @csspart meta - 곁말의 자리
 * @csspart revert - 되돌리기(`u-button`)
 * @csspart invalid - 틀린 까닭
 * @event edit-start - 고치기 시작한다. 막으면(`preventDefault`) 열리지 않는다
 * @event edit-commit - 정했다. 입력은 아직 그 자리에 있다. 막으면 열린 채로 남는다
 * @event edit-cancel - 그만두었다
 * @event edit-revert - 바꾼 것을 되돌리려 한다
 * @cssprop --inline-edit-label-width - 이름 칸의 폭(기본 `8.5rem`)
 * @cssprop --inline-edit-padding-inline - 줄의 좌우 여백(기본 `--u-space-lg`)
 */
@customElement('u-inline-edit')
// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging -- typed event listeners (the DOM's own `HTMLMediaElementEventMap` pattern): the merged addEventListener/removeEventListener overloads
export class InlineEdit extends StyledElement<ElementParts> {
  static styles = [super.styles, styles];

  /** 무엇의 값인가. 입력에 이름이 없으면 이 글이 입력의 이름도 된다. */
  @property({ type: String }) label = '';
  /** 지금 값의 글(예: «45 days»). */
  @property({ type: String }) value = '';
  /** 값이 비었을 때 옅게 적는 글(예: «Not set»). */
  @property({ type: String }) placeholder = '—';
  /** 바꾸기 전의 값. 주면 전 → 후와 «되돌리기» 로 선다(빈 글이면 비어 있던 것이다). */
  @property({ type: String, reflect: true }) was?: string;
  /** 값이 틀린 까닭. 고치는 동안에도, 닫힌 뒤에도 값 아래에 선다. */
  @property({ type: String, reflect: true }) invalid = '';
  /** 읽기만 한다 — 값이 단추가 아니라 글이다. */
  @property({ type: Boolean, reflect: true }) readonly = false;
  /** 고치는 중인가. */
  @property({ type: Boolean, reflect: true }) editing = false;

  /** 기본 슬롯에 그림이 왔는가 — 여러 줄로 쓴 마크업의 빈 글은 그림이 아니다. */
  @state() private drawn = false;
  /** 입력에 초점을 준 적이 있는가 — 입력이 늦게 와도 한 번만 준다. */
  private entered = false;
  /** 바깥을 누르는 중이다 — 그 누름이 끝날 때 정한다(누르는 중에 줄의 키가 바뀌면 누르던 것이 비켜난다). */
  private pressingOutside = false;
  private heldFocus = false;

  connectedCallback(): void {
    super.connectedCallback();
    if (this.editing) this.listen(true);
  }

  disconnectedCallback(): void {
    this.listen(false);
    super.disconnectedCallback();
  }

  /** 값을 입력으로 바꾸고 초점을 준다. */
  public edit(): void {
    if (this.editing || this.readonly || !this.fire('edit-start', { cancelable: true })) return;
    this.editing = true;
  }

  /** 지금 입력을 정한다 — 고르는 순간 끝나는 입력(선택 · 날짜)과 저장 단축키가 부른다. */
  public commit(): void {
    if (!this.editing || !this.fire('edit-commit', { cancelable: true })) return;
    this.close();
  }

  /** 고치던 것을 그만둔다. */
  public cancel(): void {
    if (!this.editing) return;
    this.fire('edit-cancel', { cancelable: false });
    this.close();
  }

  /** 값 단추에, 고치는 중이면 입력에 초점을 준다. */
  public override focus(options?: FocusOptions): void {
    super.focus(options); // 대기 중인 렌더(방금 붙었으면 첫 렌더)를 끝낸다 — 초점 받을 것이 그때 생긴다.
    if (this.editing) { this.entered = false; void this.enter(); } else this.renderRoot.querySelector<HTMLElement>('button.value')?.focus(options);
  }

  private close(): void {
    this.heldFocus = this.matches(':focus-within');
    this.editing = false;
  }

  private revert = (): void => {
    this.heldFocus = true;
    this.fire('edit-revert', { cancelable: false });
  };

  protected willUpdate(changed: PropertyValues<this>): void {
    if (this.readonly) this.editing = false;
    if (!changed.has('editing')) return;
    this.entered = false;
    this.pressingOutside = false;
    this.listen(this.editing);
  }

  protected updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (this.editing) {
      if (changed.has('editing')) void this.enter();
      return;
    }
    if (!this.heldFocus) return;
    this.heldFocus = false;
    // 정하거나 되돌린 자리에 초점이 남아 있을 때만 — 사람이 이미 다른 곳으로 갔으면 끌어오지 않는다.
    const at = deepActive();
    if (!at || at === document.body || this.contains(at) || this.renderRoot.contains(at)) this.renderRoot.querySelector<HTMLElement>('button.value')?.focus();
  }

  private listen(on: boolean): void {
    const set = on ? 'addEventListener' : 'removeEventListener';
    for (const type of ['pointerdown', 'pointerup', 'pointercancel', 'click'] as const) document[set](type, this.onPress as EventListener, true);
  }

  private get editors(): HTMLElement[] {
    return [...this.children].filter((el): el is HTMLElement => el.slot === 'editor');
  }

  /** 입력의 첫 자리에 초점을 주고 글을 고른다. 이름 없는 입력에는 줄의 이름을 준다. */
  private enter = async (): Promise<void> => {
    if (!this.editing || this.entered) return;
    for (const root of this.editors) {
      for (const el of [root, ...root.querySelectorAll<HTMLElement>('*')]) {
        await (el as { updateComplete?: Promise<unknown> }).updateComplete;
        if (!this.editing || this.entered) return;
        if (this.matches(':focus-within') && this.contains(document.activeElement)) { this.entered = true; return; }
        el.focus();
        if (!el.matches(':focus-within')) continue;
        this.entered = true;
        if (this.label && !el.hasAttribute('aria-label') && !el.hasAttribute('aria-labelledby') && !(el as HTMLInputElement).labels?.length
          && !(el as { label?: string }).label && !el.closest('[role="group"]') && el.localName !== 'button') el.setAttribute('aria-label', this.label);
        const at = deepActive();
        if (at instanceof HTMLInputElement || at instanceof HTMLTextAreaElement) at.select();
        return;
      }
    }
  };

  private onPress = (event: PointerEvent): void => {
    if (!this.editing) return;
    const outside = !event.composedPath().includes(this);
    if (event.type === 'pointerdown') { this.pressingOutside = outside; return; }
    if (event.type === 'click') { if (outside) this.commit(); return; }
    if (!this.pressingOutside) return;
    // 누름이 click 없이 끝났다(끌기 · 굴림) — 초점이 줄을 떠났을 때만 정한다. click 이 있으면 그것이 먼저 온다.
    setTimeout(() => {
      this.pressingOutside = false;
      if (this.editing && !this.matches(':focus-within')) this.commit();
    });
  };

  private onFocusOut = (event: FocusEvent): void => {
    const to = event.relatedTarget as Node | null;
    // 갈 곳이 없는 초점(창을 떠남 · 입력 안의 빈 곳을 누름)은 줄을 떠난 것이 아니다.
    if (!to || this.pressingOutside || this.contains(to) || this.renderRoot.contains(to)) return;
    this.commit();
  };

  private onKey = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      this.cancel();
    } else if (event.key === 'Enter' && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey) {
      const at = event.composedPath()[0] as HTMLElement;
      if (at.matches('textarea, button, a[href], [role="button"]') || at.isContentEditable) return;
      event.preventDefault();
      this.commit();
    }
  };

  private renderValue() {
    const changed = this.was !== undefined && this.was !== null;
    const now = html`<slot ?hidden=${!this.drawn} @slotchange=${(e: Event) => { this.drawn = slotHasContent(e.target as HTMLSlotElement); }}></slot>${
      this.drawn ? nothing : this.value || html`<span class="none">${this.placeholder}</span>`}`;
    const body = html`
      ${changed ? html`<s class="was" part="was" aria-hidden="true"><bdi>${this.was || this.placeholder}</bdi></s>` : nothing}
      <bdi class="now" id="now">${now}</bdi>`;
    return this.readonly
      ? html`<span class="value" part="value">${body}</span>`
      : html`<button class="value" part="value" type="button" aria-labelledby="label now" aria-describedby="note" @click=${() => this.edit()}>${body}</button>`;
  }

  render() {
    const strings = getLocaleStrings();
    const changed = this.was !== undefined && this.was !== null;
    return html`
      <div class="base" part="base">
        <span class="label" part="label" id="label">${this.label}</span>
        ${this.editing
          ? html`<div class="editor" part="editor" role="group" aria-labelledby="label" aria-describedby=${this.invalid ? 'invalid' : nothing}
              @keydown=${this.onKey} @focusout=${this.onFocusOut}><slot name="editor" @slotchange=${this.enter}></slot></div>`
          : this.renderValue()}
        <span class="meta" part="meta">${changed && !this.editing && !this.readonly
          ? html`<u-button class="revert" part="revert" appearance="plain" size="sm" aria-label=${`${strings.inlineEditRevert} — ${this.label}`}
              @click=${this.revert}>${strings.inlineEditRevert}</u-button>`
          : html`<slot name="meta"></slot>`}</span>
        <span id="note" hidden>${changed ? strings.inlineEditWas(this.was || this.placeholder) : nothing} ${this.invalid}</span>
        ${this.invalid ? html`<p class="invalid" part="invalid" id="invalid" role="alert">${this.invalid}</p>` : nothing}
      </div>
    `;
  }
}

/** Events `<u-inline-edit>` dispatches — bubbling and composed. */
export interface InlineEditEventMap {
  /** Editing is about to start; `preventDefault()` keeps the value closed. */
  'edit-start': CustomEvent<unknown>;
  /** The value was settled, with the editor still in place; `preventDefault()` keeps it open. */
  'edit-commit': CustomEvent<unknown>;
  /** Editing was given up. */
  'edit-cancel': CustomEvent<unknown>;
  /** The changed value is to go back to what it was. */
  'edit-revert': CustomEvent<unknown>;
}

/** Typed listeners for {@link InlineEditEventMap} — element-scoped, the DOM's own pattern (`HTMLMediaElementEventMap`). */
// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging -- typed event listeners (the DOM's own `HTMLMediaElementEventMap` pattern): the merged addEventListener/removeEventListener overloads
export interface InlineEdit {
  addEventListener<K extends keyof InlineEditEventMap>(type: K, listener: (this: InlineEdit, ev: InlineEditEventMap[K]) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: InlineEdit, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | AddEventListenerOptions): void;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;
  removeEventListener<K extends keyof InlineEditEventMap>(type: K, listener: (this: InlineEdit, ev: InlineEditEventMap[K]) => unknown, options?: boolean | EventListenerOptions): void;
  removeEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: InlineEdit, ev: HTMLElementEventMap[K]) => unknown, options?: boolean | EventListenerOptions): void;
  removeEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions): void;
}

declare global {
  interface HTMLElementTagNameMap {
    'u-inline-edit': InlineEdit;
  }
}
