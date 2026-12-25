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

  it('colours the count of a warning line only when asked, and only in lead', async () => {
    const el = await mount('appearance="lead"');
    const counts = () => [...el.shadowRoot!.querySelectorAll('.count')].map((c) => getComputedStyle(c).color);
    const [, soon, plain] = counts();
    expect(soon).toBe(plain);
    el.style.setProperty('--attention-warning-count-color', 'rgb(1, 2, 3)');
    expect(counts()[1]).toBe('rgb(1, 2, 3)');
    expect(counts()[2]).toBe(plain);
    el.setAttribute('appearance', 'actions');
    expect(counts()[1]).not.toBe('rgb(1, 2, 3)');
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

  // The selected face is darker (lighter in a dark theme) than the page, so a tone that just passes on the page misses on it.
  for (const [theme, vars] of [
    ['light', '--attention-selected-bg:#E6EDF9;--u-txt-color:#1B1F26;--u-warning-color-strong:#A15C00;--u-danger-color-strong:#C62828'],
    ['dark', '--attention-selected-bg:#1C2B45;--u-txt-color:#E8EAED;--u-warning-color-strong:#B07A20;--u-danger-color-strong:#DE6A5D'],
  ]) {
    it(`keeps 4.5:1 for the toned words of the selected line (${theme})`, async () => {
      const el = await mount(`selectable style="${vars}"`);
      el.items = [{ title: 'a', tone: 'warning', measure: '3 h left', count: 1 }, { title: 'b', tone: 'negative', count: 2 }];
      for (const index of [0, 1]) {
        el.selected = index;
        await el.updateComplete;
        const row = rows(el)[index];
        const ratio = contrast(getComputedStyle(row.querySelector('.count')!).color, getComputedStyle(row).backgroundColor);
        expect(ratio, `line ${index}`).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
});

/** WCAG contrast of two computed colours — resolved to sRGB through a canvas (a `color-mix()` computes to `oklab()`). */
function contrast(a: string, b: string): number {
  const ctx = document.createElement('canvas').getContext('2d')!;
  const luminance = (color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, bl] = [...ctx.getImageData(0, 0, 1, 1).data].map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
