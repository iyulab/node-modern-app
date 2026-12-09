import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import '../../src/components/AttentionList.js';
import type { AttentionList, AttentionItem, AttentionActionDetail } from '../../src/components/AttentionList.js';

/**
 * `u-attention-list appearance="breakdown"` — a total read in parts: the count first, a bar of its shares, what it is,
 * and an action done in place.
 */

const ITEMS: AttentionItem[] = [
  { title: 'Second address has no items', description: 'Attach items to print labels', count: 75, action: 'Assign 75',
    shares: [{ count: 4, tone: 'danger', label: 'Overdue' }, { count: 5, tone: 'warning', label: 'Due soon' }, { count: 66 }] },
  { title: 'Packed, waiting for pickup', count: 20, href: '#pickup', action: 'Open', shares: [{ count: 4, tone: 'danger', label: 'Overdue' }, { count: 16 }] },
  { title: 'Out for finishing', count: 7, remark: 'Waiting', shares: [{ count: 7 }] },
  { title: 'Nothing held', count: 0, action: 'Open' },
];

const mount = async (attrs = 'appearance="breakdown"', items = ITEMS): Promise<AttentionList> => {
  document.body.innerHTML = `<div style="width:720px"><u-attention-list label="Why it piled up" ${attrs}></u-attention-list></div>`;
  const el = document.querySelector('u-attention-list') as AttentionList;
  el.items = items;
  await el.updateComplete;
  return el;
};
const all = (el: AttentionList, sel: string) => [...el.shadowRoot!.querySelectorAll(sel)] as HTMLElement[];
const box = (e: Element) => e.getBoundingClientRect();

afterEach(() => { document.body.innerHTML = ''; });

describe('u-attention-list — breakdown', () => {
  it('puts the count first, then the share bar, the text and the action, in shared columns', async () => {
    const el = await mount();
    const row = all(el, '.item')[0];
    const [count, mix, text, action] = ['.count', '.mix', '.text', '.action-cell'].map((s) => row.querySelector(s)!);
    expect(box(count).right).toBeLessThanOrEqual(box(mix).left);
    expect(box(mix).right).toBeLessThanOrEqual(box(text).left);
    expect(box(text).right).toBeLessThanOrEqual(box(action).left + 0.5);
    expect(getComputedStyle(row.querySelector('.rail')!).display).toBe('none');
    const lefts = all(el, '.text').map((t) => box(t).left);
    expect(new Set(lefts.map((x) => Math.round(x))).size).toBe(1);
  });

  it('sizes each share by its count and writes the named shares under the bar', async () => {
    const el = await mount();
    const shares = all(el, '.item')[0].querySelectorAll('.share');
    const [late, soon, rest] = [...shares].map((s) => box(s).width);
    expect(late / soon).toBeCloseTo(4 / 5, 1);
    expect(rest / late).toBeCloseTo(66 / 4, 0);
    expect(getComputedStyle(shares[0]).backgroundColor).not.toBe(getComputedStyle(shares[2]).backgroundColor);
    expect(all(el, '.mix-note')[0].textContent).toBe('Overdue 4 · Due soon 5');
    expect(all(el, '.item')[2].querySelector('.mix-note')).toBeNull();
    el.items = [{ ...ITEMS[2], sharesNote: 'Nothing urgent' }];
    await el.updateComplete;
    expect(all(el, '.mix-note')[0].textContent).toBe('Nothing urgent');
  });

  it('fires item-action for an action without href, keeps a link a link, and writes a remark where there is no action', async () => {
    const el = await mount();
    const seen: AttentionActionDetail[] = [];
    el.addEventListener('item-action', (e) => seen.push(e.detail));
    const buttons = all(el, 'u-button');
    expect(buttons).toHaveLength(2); // the idle row draws no action
    expect(buttons[1].getAttribute('href')).toBe('#pickup');
    await userEvent.click(buttons[0]);
    expect(seen).toHaveLength(1);
    expect(seen[0].index).toBe(0);
    expect(seen[0].item.title).toBe('Second address has no items');
    expect(all(el, '[part="remark"]').map((r) => r.textContent)).toEqual(['Waiting']);
  });

  it('does not fire again while the row is busy', async () => {
    const el = await mount('appearance="breakdown"', [{ ...ITEMS[0], busy: true }]);
    let fired = 0;
    el.addEventListener('item-action', () => fired++);
    const button = all(el, 'u-button')[0];
    expect(button.hasAttribute('loading')).toBe(true);
    button.click();
    expect(fired).toBe(0);
  });

  it('leaves the default list as it was: a rail, no bar, the count before the action', async () => {
    const el = await mount('');
    const row = all(el, '.item')[0];
    expect(row.querySelector('.mix')).toBeNull();
    expect(getComputedStyle(row.querySelector('.rail')!).display).not.toBe('none');
    expect(box(row.querySelector('.text')!).right).toBeLessThanOrEqual(box(row.querySelector('.count')!).left + 0.5);
  });
});
