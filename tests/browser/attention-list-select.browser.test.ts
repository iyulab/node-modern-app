import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import '../../src/components/AttentionList.js';
import type { AttentionList, AttentionItem, AttentionActionDetail } from '../../src/components/AttentionList.js';

/** `u-attention-list selectable` — each line is a button; the chosen line is handled in a detail beside the list. */

const ITEMS: AttentionItem[] = [
  { title: 'Late', description: 'Past the promised date', count: 8, tone: 'negative', remark: '5 customers', href: '#late', action: 'Open' },
  { title: 'Due soon', description: 'Ships today or it is late', count: 10, tone: 'warning' },
  { title: 'Prices missing', count: 23 },
];

const mount = async (attrs = 'selectable'): Promise<AttentionList> => {
  document.body.innerHTML = `<button id="before">before</button><div style="width:520px"><u-attention-list label="Needs a person" ${attrs}></u-attention-list></div>`;
  const el = document.querySelector('u-attention-list') as AttentionList;
  el.items = ITEMS;
  await el.updateComplete;
  return el;
};
const rows = (el: AttentionList) => [...el.shadowRoot!.querySelectorAll('button.row')] as HTMLButtonElement[];
const box = (e: Element) => e.getBoundingClientRect();

afterEach(() => { document.body.innerHTML = ''; });

describe('u-attention-list — selectable', () => {
  it('makes each line one button across the row, with the remark and no action button', async () => {
    const el = await mount();
    const [first] = rows(el);
    expect(rows(el)).toHaveLength(3);
    expect(el.shadowRoot!.querySelectorAll('u-button')).toHaveLength(0);
    expect(box(first).width).toBeGreaterThan(500);
    expect(first.querySelector('[part="remark"]')!.textContent).toBe('5 customers');
    // the columns are still shared: counts end on one line
    const ends = rows(el).map((r) => Math.round(box(r.querySelector('.count')!).right));
    expect(new Set(ends).size).toBe(1);
    expect(box(first.querySelector('.text')!).right).toBeLessThanOrEqual(box(first.querySelector('.count')!).left + 0.5);
  });

  it('selects on click, says which line, and does not repeat for the same line', async () => {
    const el = await mount();
    const seen: AttentionActionDetail[] = [];
    el.addEventListener('item-select', (e) => seen.push(e.detail));
    await userEvent.click(rows(el)[1]);
    await userEvent.click(rows(el)[1]);
    expect(seen.map((d) => d.index)).toEqual([1]);
    expect(seen[0].item.title).toBe('Due soon');
    expect(rows(el).map((r) => r.getAttribute('aria-pressed'))).toEqual(['false', 'true', 'false']);
    expect(getComputedStyle(rows(el)[1]).backgroundColor).not.toBe(getComputedStyle(rows(el)[2]).backgroundColor);
  });

  it('is one Tab stop; arrows, Home and End move the selection and the focus', async () => {
    const el = await mount('selectable');
    el.selected = 1;
    await el.updateComplete;
    (document.querySelector('#before') as HTMLElement).focus();
    await userEvent.tab();
    expect(el.shadowRoot!.activeElement).toBe(rows(el)[1]);
    await userEvent.keyboard('{ArrowDown}');
    await el.updateComplete;
    expect(el.selected).toBe(2);
    expect(el.shadowRoot!.activeElement).toBe(rows(el)[2]);
    await userEvent.keyboard('{Home}');
    await el.updateComplete;
    expect(el.selected).toBe(0);
    await userEvent.keyboard('{ArrowUp}');
    expect(el.selected).toBe(0);
    await userEvent.tab();
    expect(el.shadowRoot!.activeElement).toBeNull();
  });

  it('lead: the count stands first in the urgency colour, without a rail, and the chosen line has an accent edge', async () => {
    const el = await mount('selectable appearance="lead"');
    el.selected = 0;
    await el.updateComplete;
    const [first, second] = rows(el);
    expect(box(first.querySelector('.count')!).right).toBeLessThanOrEqual(box(first.querySelector('.text')!).left);
    expect(getComputedStyle(first.querySelector('.rail')!).display).toBe('none');
    expect(getComputedStyle(first.querySelector('.count')!).color).not.toBe(getComputedStyle(rows(el)[2].querySelector('.count')!).color);
    expect(getComputedStyle(first).boxShadow).toContain('inset');
    expect(getComputedStyle(second).boxShadow).toBe('none');
  });

  it('without selectable the lines are not buttons', async () => {
    const el = await mount('');
    expect(rows(el)).toHaveLength(0);
    expect(el.shadowRoot!.querySelectorAll('u-button')).toHaveLength(1);
  });
});
