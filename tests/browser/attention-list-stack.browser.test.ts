import { describe, it, expect, afterEach } from 'vitest';
import '../../src/components/AttentionList.js';
import type { AttentionList, AttentionItem } from '../../src/components/AttentionList.js';

/**
 * `u-attention-list appearance="breakdown" stack-below` — in a narrow place the four columns cannot share a line:
 * the text column would shrink to a character. The row stacks instead.
 */

const ITEMS: AttentionItem[] = [
  { title: 'Second address has no items', description: 'Attach items to print the labels for it', count: 75, action: 'Assign 75 by quantity',
    shares: [{ count: 4, tone: 'danger', label: 'Overdue' }, { count: 5, tone: 'warning', label: 'Due soon' }, { count: 66 }] },
  { title: 'Out for finishing', count: 7, remark: 'Waiting', shares: [{ count: 7 }] },
];

const mount = async (width: number, attrs: string): Promise<AttentionList> => {
  document.body.innerHTML = `<div style="width:${width}px"><u-attention-list label="Why it piled up" appearance="breakdown" ${attrs}></u-attention-list></div>`;
  const el = document.querySelector('u-attention-list') as AttentionList;
  el.items = ITEMS;
  await el.updateComplete;
  await new Promise((r) => requestAnimationFrame(() => r(null)));
  await el.updateComplete;
  return el;
};
const box = (e: Element) => e.getBoundingClientRect();
const parts = (el: AttentionList, row = 0) => {
  const item = el.shadowRoot!.querySelectorAll('.item')[row];
  return { count: item.querySelector('.count')!, text: item.querySelector('.text')!, mix: item.querySelector('.mix-cell')!, end: item.querySelector('.action-cell, .remark')! };
};

afterEach(() => { document.body.innerHTML = ''; });

describe('u-attention-list — breakdown, stacked', () => {
  it('stacks below the given width: text beside the count, then the share bar, then the action, all from the text edge', async () => {
    const el = await mount(340, 'stack-below="480"');
    const { count, text, mix, end } = parts(el);
    expect(box(count).right).toBeLessThanOrEqual(box(text).left);
    expect(box(text).width).toBeGreaterThan(200);
    expect(box(mix).top).toBeGreaterThanOrEqual(box(text).bottom);
    expect(box(end).top).toBeGreaterThanOrEqual(box(mix).bottom);
    expect(Math.abs(box(mix).left - box(text).left)).toBeLessThan(1);
    expect(Math.abs(box(end).left - box(text).left)).toBeLessThan(1);
    const remark = parts(el, 1).end;
    expect(Math.abs(box(remark).left - box(text).left)).toBeLessThan(1);
  });

  it('keeps one line when it is wide enough', async () => {
    const el = await mount(720, 'stack-below="480"');
    const { text, mix, end } = parts(el);
    expect(box(mix).right).toBeLessThanOrEqual(box(text).left);
    expect(box(text).right).toBeLessThanOrEqual(box(end).left + 0.5);
  });

  it('does nothing without the attribute — the row stays on one line however narrow', async () => {
    const el = await mount(340, '');
    const { text, mix } = parts(el);
    expect(el.shadowRoot!.querySelector('.base')!.hasAttribute('data-stacked')).toBe(false);
    expect(box(mix).right).toBeLessThanOrEqual(box(text).left);
  });

  it('follows the width as it changes', async () => {
    const el = await mount(720, 'stack-below="480"');
    (el.parentElement as HTMLElement).style.width = '340px';
    await new Promise((r) => setTimeout(r, 100));
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.base')!.hasAttribute('data-stacked')).toBe(true);
  });
});
