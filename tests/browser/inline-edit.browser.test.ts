import { describe, it, expect, afterEach } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import '@iyulab/components/select';
import '@iyulab/components/input';
import '../../src/components/InlineEdit.js';
import type { InlineEdit } from '../../src/components/InlineEdit.js';

/** `u-inline-edit` — the value reads as text and becomes the app's editor in place; the element reports, the app keeps the value. */

let log: string[];
const mount = async (over: Partial<InlineEdit> = {}, editor = '<input slot="editor" value="30">', width = 560): Promise<InlineEdit> => {
  document.body.innerHTML = `<button id="before">before</button><div style="width:${width}px"><u-inline-edit label="Terms" value="30 days">${editor}<span slot="meta">Jun 2</span></u-inline-edit></div><button id="after">after</button><p id="text">text</p>`;
  const el = document.querySelector('u-inline-edit')!;
  Object.assign(el, over);
  log = [];
  for (const type of ['edit-start', 'edit-commit', 'edit-cancel', 'edit-revert'] as const) el.addEventListener(type, () => log.push(type.slice(5)));
  await el.updateComplete;
  return el;
};
const $ = (el: InlineEdit, q: string) => el.shadowRoot!.querySelector<HTMLElement>(q)!;
const open = async (el: InlineEdit): Promise<HTMLInputElement> => {
  await userEvent.click($(el, 'button.value'));
  const input = el.querySelector<HTMLInputElement>('input')!;
  await expect.poll(() => document.activeElement).toBe(input);
  return input;
};

afterEach(() => { document.body.innerHTML = ''; });

describe('u-inline-edit', () => {
  it('opens on a press with the text selected and the field named, and Enter settles with the editor still there', async () => {
    const el = await mount();
    let read = '';
    el.addEventListener('edit-commit', () => { read = el.querySelector('input')!.checkVisibility() ? el.querySelector('input')!.value : 'gone'; });
    const input = await open(el);
    expect(input.getAttribute('aria-label')).toBe('Terms');
    await userEvent.keyboard('45{Enter}');
    expect(read).toBe('45');
    expect(log).toEqual(['start', 'commit']);
    await expect.poll(() => el.shadowRoot!.activeElement).toBe($(el, 'button.value'));
  });

  it('gives up on Escape, and focus comes back to the value', async () => {
    const el = await mount();
    await open(el);
    await userEvent.keyboard('9{Escape}');
    expect(log).toEqual(['start', 'cancel']);
    await expect.poll(() => el.shadowRoot!.activeElement).toBe($(el, 'button.value'));
  });

  it('settles before the thing pressed elsewhere reacts, and leaves focus there', async () => {
    const el = await mount();
    const after = document.querySelector<HTMLElement>('#after')!;
    after.addEventListener('click', () => log.push('save'));
    await open(el);
    await userEvent.click(after);
    expect(log).toEqual(['start', 'commit', 'save']);
    await el.updateComplete;
    expect(document.activeElement === after || document.activeElement === document.body).toBe(true);
  });

  it('does not move what is being pressed: the line grows only once the press has ended', async () => {
    const el = await mount();
    const after = document.querySelector<HTMLElement>('#after')!;
    after.style.cssText = 'display:block;height:14px;min-height:0;padding:0;font-size:9px';
    after.addEventListener('click', () => log.push('save'));
    el.addEventListener('edit-commit', () => { el.invalid = 'From 0 to 90'; });
    await open(el);
    const top = after.getBoundingClientRect().top;
    await userEvent.click(after, { delay: 80 } as never);
    expect(log).toEqual(['start', 'commit', 'save']);
    await el.updateComplete;
    expect(after.getBoundingClientRect().top).toBeGreaterThan(top + 14);
  });

  it('settles on a press on plain text, but not on a press inside its own editor', async () => {
    const el = await mount({}, '<span slot="editor"><input value="30"><b id="unit">days</b></span>');
    await open(el);
    await userEvent.click(document.querySelector('#unit')!);
    expect(el.editing).toBe(true);
    await userEvent.click(document.querySelector('#text')!);
    expect(log).toEqual(['start', 'commit']);
  });

  it('settles when Tab leaves the line, once, and does not pull focus back', async () => {
    const el = await mount();
    await open(el);
    document.querySelector<HTMLElement>('#after')!.focus();
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 30));
    expect(log).toEqual(['start', 'commit']);
    expect(document.activeElement?.id).toBe('after');
  });

  it('focuses an editor that is rendered only after edit-start', async () => {
    const el = await mount({}, '');
    el.addEventListener('edit-start', () => setTimeout(() => { el.insertAdjacentHTML('beforeend', '<u-input slot="editor" value="30"></u-input>'); }, 20));
    await userEvent.click($(el, 'button.value'));
    await expect.poll(() => document.activeElement?.localName).toBe('u-input');
  });

  it('leaves Enter to a textarea, a button, a composition and a select that uses it', async () => {
    const el = await mount({}, '<span slot="editor"><textarea></textarea><button>Mon</button></span>');
    await userEvent.click($(el, 'button.value'));
    await expect.poll(() => document.activeElement?.localName).toBe('textarea');
    await userEvent.keyboard('a{Enter}');
    document.querySelector<HTMLElement>('u-inline-edit button')!.focus();
    await userEvent.keyboard('{Enter}');
    expect(el.editing).toBe(true);

    const one = await mount();
    const input = await open(one);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, composed: true }));
    expect(one.editing).toBe(true);

    const two = await mount({}, '<u-select slot="editor" value="a"><u-option value="a">A</u-option><u-option value="b">B</u-option></u-select>');
    two.querySelector('u-select')!.addEventListener('change', () => two.commit());
    await userEvent.click($(two, 'button.value'));
    await expect.poll(() => document.activeElement?.localName).toBe('u-select');
    await userEvent.keyboard('{Enter}');
    expect(two.editing).toBe(true);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect.poll(() => log).toEqual(['start', 'commit']);
  });

  it('stays closed or open when the app prevents the start or the commit', async () => {
    const el = await mount();
    const stop = (e: Event) => e.preventDefault();
    el.addEventListener('edit-start', stop);
    await userEvent.click($(el, 'button.value'));
    expect(el.editing).toBe(false);
    el.removeEventListener('edit-start', stop);
    el.addEventListener('edit-commit', stop);
    await open(el);
    await userEvent.keyboard('{Enter}');
    expect(el.editing).toBe(true);
  });

  it('shows was → now with Revert in place of the note, and says the old value', async () => {
    const el = await mount({ was: '30 days', value: '45 days' });
    expect($(el, '.was').textContent).toBe('30 days');
    expect(el.shadowRoot!.querySelector('slot[name="meta"]')).toBeNull();
    expect($(el, '#note').textContent!.trim()).toBe('was 30 days');
    el.addEventListener('edit-revert', () => { el.was = undefined; el.value = '30 days'; });
    await userEvent.click($(el, '.revert'));
    expect(log).toEqual(['revert']);
    await expect.poll(() => el.shadowRoot!.activeElement).toBe($(el, 'button.value'));
    expect($(el, 'slot[name="meta"]')).not.toBeNull();
  });

  it('draws the value when the markup only breaks lines, and what is slotted when something is', async () => {
    const el = await mount({}, '\n  <input slot="editor" value="30">\n  ');
    expect($(el, '.now').innerText.trim()).toBe('30 days');
    el.insertAdjacentHTML('beforeend', '<b>thirty</b>');
    await expect.poll(() => $(el, '.now').innerText.trim()).toBe('');
    expect(el.querySelector('b')!.checkVisibility()).toBe(true);
    el.querySelector('b')!.remove();
    await expect.poll(() => $(el, '.now').innerText.trim()).toBe('30 days');
  });

  it('is text, not a button, when readonly — and an empty value says so', async () => {
    const el = await mount({ readonly: true, value: '', placeholder: 'Not set' });
    expect($(el, 'button')).toBeNull();
    expect($(el, '.value').innerText.trim()).toBe('Not set');
    el.edit();
    expect(el.editing).toBe(false);
  });

  it('puts the value under the label in a narrow place, without spilling', async () => {
    const wide = await mount();
    expect($(wide, '.value').getBoundingClientRect().top).toBeLessThan($(wide, '.label').getBoundingClientRect().bottom);
    const el = await mount({ invalid: 'From 0 to 90', was: 'a'.repeat(80) }, undefined, 280);
    expect($(el, '.value').getBoundingClientRect().top).toBeGreaterThanOrEqual($(el, '.label').getBoundingClientRect().bottom);
    expect($(el, '.base').scrollWidth).toBeLessThanOrEqual($(el, '.base').clientWidth);
    await expect.element(page.getByText('From 0 to 90').last()).toBeVisible();
  });
});
