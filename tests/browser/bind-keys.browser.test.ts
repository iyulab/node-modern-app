import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import { bindKeys } from '../../src/keys.js';

/** `bindKeys` — screen-level keys with the guards written once. Real key presses, not synthetic events. */

let unbind: (() => void) | undefined;
const mount = () => {
  document.body.innerHTML = `<button id="b">b</button><input id="i"><input id="c" type="checkbox"><textarea id="t"></textarea><div id="e" contenteditable="true">x</div>`;
  (document.getElementById('b') as HTMLElement).focus();
};
afterEach(() => { unbind?.(); unbind = undefined; document.body.innerHTML = ''; });

describe('bindKeys', () => {
  it('runs a plain key from the page and prevents its default', async () => {
    mount();
    const seen: string[] = [];
    let prevented = false;
    unbind = bindKeys({ j: (e) => { seen.push('j'); prevented = e.defaultPrevented; }, K: () => seen.push('k'), '/': () => seen.push('/'), escape: () => seen.push('esc') });
    await userEvent.keyboard('jk/{Escape}');
    expect(seen).toEqual(['j', 'k', '/', 'esc']);
    expect(prevented).toBe(true);
  });

  it('leaves a plain key alone while typing — in an input, a textarea, an editable — and the character lands in the field', async () => {
    mount();
    const seen: string[] = [];
    unbind = bindKeys({ j: () => seen.push('j') });
    for (const id of ['i', 't', 'e']) {
      (document.getElementById(id) as HTMLElement).focus();
      await userEvent.keyboard('j');
    }
    expect(seen).toEqual([]);
    expect((document.getElementById('i') as HTMLInputElement).value).toBe('j');
    // A checkbox is not a place to type.
    (document.getElementById('c') as HTMLElement).focus();
    await userEvent.keyboard('j');
    expect(seen).toEqual(['j']);
  });

  it('a plain key does not answer with a modifier held; a key written with a modifier does, also from a field', async () => {
    mount();
    const seen: string[] = [];
    unbind = bindKeys({ a: () => seen.push('a'), 'shift+x': () => seen.push('X'), 'ctrl+enter': () => seen.push('send') });
    await userEvent.keyboard('{Control>}a{/Control}{Alt>}a{/Alt}x');
    expect(seen).toEqual([]);
    await userEvent.keyboard('{Shift>}x{/Shift}');
    (document.getElementById('t') as HTMLElement).focus();
    await userEvent.keyboard('{Control>}{Enter}{/Control}');
    expect(seen).toEqual(['X', 'send']);
  });

  it('a symbol matches by the character whatever Shift it took', async () => {
    mount();
    const seen: string[] = [];
    unbind = bindKeys({ '?': () => seen.push('?') });
    await userEvent.keyboard('{Shift>}?{/Shift}');
    expect(seen).toEqual(['?']);
  });

  it('stays out of the way when `when` says no, when the key was already handled, and after unbinding', async () => {
    mount();
    const seen: string[] = [];
    let open = false;
    unbind = bindKeys({ j: () => seen.push('j') }, { when: () => !open });
    open = true;
    await userEvent.keyboard('j');
    open = false;
    const b = document.getElementById('b')!;
    const eat = (e: Event) => e.preventDefault();
    b.addEventListener('keydown', eat);
    await userEvent.keyboard('j');
    b.removeEventListener('keydown', eat);
    expect(seen).toEqual([]);
    await userEvent.keyboard('j');
    unbind();
    await userEvent.keyboard('j');
    expect(seen).toEqual(['j']);
  });
});
