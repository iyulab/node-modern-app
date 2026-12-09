import { readShortcut } from './internals/shortcut.js';
import { fromEditable } from './internals/commands.js';

/** A key's handler. The event's default action is already prevented when it runs. */
export type KeyHandler = (event: KeyboardEvent) => void;

export interface KeyBindingOptions {
  /** Where to listen. Defaults to `document`. */
  target?: EventTarget;
  /** Checked on every key: `false` leaves the key alone (a dialog is open, the list is loading). */
  when?: () => boolean;
}

/**
 * Screen-level keys — `j`/`k` through a list, `a` to act, `/` to search — bound in one call, with the guards such
 * keys need written once: a plain key is left alone while the person types in a field, while an input method is
 * composing, and when something else already handled it.
 *
 * Keys are written like the shell's shortcut (`'j'`, `'shift+x'`, `'mod+enter'`, `'/'`, `'escape'`). A key with
 * `mod`/`ctrl`/`meta` also works from inside a field; a plain one does not. A character that needs Shift on some
 * keyboards (`'?'`, `'/'`) matches by the character alone.
 *
 * Returns the function that unbinds — call it when the screen leaves (`disconnectedCallback`).
 *
 * ```ts
 * connectedCallback() { super.connectedCallback(); this.unbind = bindKeys({ j: () => this.move(1), k: () => this.move(-1), a: () => this.act() }); }
 * disconnectedCallback() { super.disconnectedCallback(); this.unbind?.(); }
 * ```
 */
export function bindKeys(map: Record<string, KeyHandler>, options: KeyBindingOptions = {}): () => void {
  const bindings = Object.entries(map).flatMap(([spec, run]) => {
    const want = readShortcut(spec);
    return want ? [{ want, run, symbol: want.key.length === 1 && !/[a-z0-9]/.test(want.key) }] : [];
  });
  const onKey = (event: Event): void => {
    const e = event as KeyboardEvent;
    if (e.defaultPrevented || e.isComposing || typeof e.key !== 'string') return;
    const key = e.key.toLowerCase();
    const hit = bindings.find(({ want, symbol }) => key === want.key && e.ctrlKey === want.ctrl && e.metaKey === want.meta
      && e.altKey === want.alt && (symbol || e.shiftKey === want.shift));
    if (!hit) return;
    if (!hit.want.ctrl && !hit.want.meta && fromEditable(e)) return;
    if (options.when && !options.when()) return;
    e.preventDefault();
    hit.run(e);
  };
  const target = options.target ?? document;
  target.addEventListener('keydown', onKey);
  return () => target.removeEventListener('keydown', onKey);
}
