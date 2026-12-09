import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import '../../src/components/AttentionList.js';
import type { AttentionList, AttentionItem } from '../../src/components/AttentionList.js';

/**
 * `u-attention-list` with `group`, `measure` and `level` — a work queue read by how urgent each line is: lines under
 * headed groups, the urgency said in words where the count stands, and a thin bar of how far along it is.
 */

const ITEMS: AttentionItem[] = [
  { group: 'Overdue', title: 'Returns overdue', description: '5 records are past their return date', count: 5, tone: 'negative', measure: '9 days over', level: 1, remark: 'Send reminders' },
  { group: 'Overdue', title: 'Import stopped', count: 4, tone: 'negative', measure: '4 rows failed', level: 1, remark: 'Fix rows' },
  { group: 'Due today', title: 'Approve checkout', count: 3, tone: 'warning', measure: '2 h waiting', level: 0.66, remark: 'Approve' },
  { group: 'Waiting on others', title: 'Confirm transfer', count: 1, tone: 'info', measure: 'Arrives 14:00', level: 0.3, remark: 'Confirm arrival' },
];
const many = (n: number): AttentionItem[] => Array.from({ length: n }, (_, i) => ({ ...ITEMS[i < n / 2 ? 0 : 2], title: `Line ${i}` }));

const mount = async (items = ITEMS, attrs = 'selectable appearance="lead"', style = 'width:560px'): Promise<AttentionList> => {
  document.body.innerHTML = `<button id="before">before</button><div id="frame" style="${style}"><u-attention-list label="To do" ${attrs}></u-attention-list></div>`;
  const el = document.querySelector('u-attention-list') as AttentionList;
  el.items = items;
  await el.updateComplete;
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  return el;
};
const all = (el: AttentionList, s: string) => [...el.shadowRoot!.querySelectorAll(s)] as HTMLElement[];
const box = (e: Element) => e.getBoundingClientRect();

afterEach(() => { document.body.innerHTML = ''; });

describe('u-attention-list — groups, measure, level', () => {
  it('stands consecutive lines of one group under a head that says the name and how many lines; the list of each group is named by its head', async () => {
    const el = await mount();
    const heads = all(el, '.group-head');
    expect(heads.map((h) => h.textContent!.replace(/\s+/g, ' ').trim())).toEqual(['Overdue 2', 'Due today 1', 'Waiting on others 1']);
    const lists = all(el, '.group-items');
    expect(lists.map((l) => l.querySelectorAll('.item').length)).toEqual([2, 1, 1]);
    for (const [i, l] of lists.entries()) expect(l.getAttribute('aria-labelledby')).toBe(heads[i].id);
    // A head spans the row, above its first line.
    expect(box(heads[0]).width).toBeGreaterThan(box(el).width - 2);
    expect(box(heads[1]).bottom).toBeLessThanOrEqual(box(lists[1]).top + 0.5);
  });

  it('keeps one column grid across groups: the measures and the texts line up from group to group', async () => {
    const el = await mount();
    expect(new Set(all(el, '.text').map((t) => Math.round(box(t).left))).size).toBe(1);
    expect(new Set(all(el, '.count').map((t) => Math.round(box(t).left))).size).toBe(1);
  });

  it('writes the measure where the count stands, at text size, with a bar under it filled to the level in the urgency colour', async () => {
    const el = await mount();
    const counts = all(el, '.count');
    expect(counts[0].textContent!.trim()).toBe('9 days over');
    expect(parseFloat(getComputedStyle(counts[0]).fontSize)).toBeLessThan(16);
    // The words carry the urgency: each tone its own colour, none of them the plain text colour of a neutral line.
    const inks = counts.map((c) => getComputedStyle(c).color);
    expect(new Set([inks[0], inks[2], inks[3]]).size).toBe(3);
    expect(inks).not.toContain(getComputedStyle(all(el, '.title')[0]).color);
    const bars = all(el, '.level');
    expect(bars.length).toBe(4);
    expect(bars[2].getAttribute('aria-hidden')).toBe('true');
    expect(box(bars[2]).top).toBeGreaterThanOrEqual(box(counts[2]).top + 10);
    // The fill ends at the level: sample the colour left and right of it through the computed gradient stops.
    expect(bars[2].style.getPropertyValue('--_level')).toBe('0.66');
    expect(getComputedStyle(bars[2]).backgroundImage).toContain('66%');
    expect(getComputedStyle(bars[0]).backgroundImage).not.toBe(getComputedStyle(bars[3]).backgroundImage);
    // A level outside 0–1 is held to the ends.
    el.items = [{ ...ITEMS[0], level: 4 }, { ...ITEMS[1], level: -2 }];
    await el.updateComplete;
    expect(all(el, '.level').map((b) => b.style.getPropertyValue('--_level'))).toEqual(['1', '0']);
  });

  it('without group, measure or level nothing changes: no head, no bar, the number in the count', async () => {
    const el = await mount([{ title: 'Late', count: 14, tone: 'negative' }, { title: 'Soon', count: 8 }]);
    expect(all(el, '.group-head').length).toBe(0);
    expect(all(el, '.level').length).toBe(0);
    expect(all(el, '.base > .item').length).toBe(2);
    expect(all(el, '.count')[0].textContent!.trim()).toBe('14');
    expect(all(el, '.count')[0].hasAttribute('data-measure')).toBe(false);
  });

  it('the selected line takes --attention-selected-bg when the page gives one', async () => {
    const el = await mount();
    el.selected = 2;
    await el.updateComplete;
    const row = () => getComputedStyle(all(el, '.item[data-selected] .row')[0]).backgroundColor;
    const before = row();
    el.style.setProperty('--attention-selected-bg', 'rgb(1, 2, 3)');
    expect(before).not.toBe('rgb(1, 2, 3)');
    expect(row()).toBe('rgb(1, 2, 3)');
  });

  it('arrow keys walk the lines across groups, and the index counts from the first line of the list', async () => {
    const el = await mount();
    const seen: number[] = [];
    el.addEventListener('item-select', (e) => seen.push(e.detail.index));
    document.getElementById('before')!.focus();
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    await el.updateComplete;
    expect(seen).toEqual([1, 2, 3]);
    expect(el.selected).toBe(3);
    expect((el.shadowRoot!.activeElement as HTMLElement).textContent).toContain('Confirm transfer');
  });

  it('a head stays at the top of a scrolling frame while its lines pass under it', async () => {
    const el = await mount(many(60), 'selectable appearance="lead"', 'width:560px;height:300px;overflow:auto');
    const frame = document.getElementById('frame')!;
    const heads = all(el, '.group-head');
    expect(heads.length).toBe(2);
    frame.scrollTop = 400;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    expect(Math.abs(box(heads[0]).top - box(frame).top)).toBeLessThanOrEqual(1);
    // The line under the head is hidden by it, not drawn through it.
    const mid = box(heads[0]);
    const hit = el.shadowRoot!.elementFromPoint(mid.left + 40, mid.top + mid.height / 2);
    expect(hit?.closest('.group-head')).toBe(heads[0]);
    frame.scrollTop = 0;
  });

  it('taking the chosen line away leaves the next line chosen at the same index, and focus stays in the list', async () => {
    const el = await mount();
    document.getElementById('before')!.focus();
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    expect(el.selected).toBe(1);
    el.items = ITEMS.filter((_, i) => i !== 1);
    await el.updateComplete;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const chosen = all(el, '.item[data-selected] .title');
    expect(chosen.map((t) => t.textContent)).toEqual(['Approve checkout']);
    expect(document.activeElement).toBe(el);
    expect((el.shadowRoot!.activeElement as HTMLElement | null)?.textContent ?? '').toContain('Approve checkout');
  });
});

describe('u-attention-list — lead, stacked when narrow', () => {
  it('below stack-below the measure and its bar take a line of their own and the text runs under them at full width', async () => {
    const el = await mount(ITEMS, 'selectable appearance="lead" stack-below="480"', 'width:330px');
    const row = all(el, '.item')[0];
    const [count, text, bar, chev] = ['.count', '.text', '.level', '.chevron'].map((s) => row.querySelector(s)!);
    expect(box(count).bottom).toBeLessThanOrEqual(box(text).top + 0.5);
    expect(Math.abs(box(count).left - box(text).left)).toBeLessThanOrEqual(13);
    // The bar stands beside the words, not under them.
    expect(box(bar).left).toBeGreaterThan(box(count).left + 40);
    expect(box(text).right).toBeLessThanOrEqual(box(chev).left);
    expect(box(text).width).toBeGreaterThan(240);
  });

  it('at or above stack-below, and without it, the measure stays in its own column before the text', async () => {
    for (const attrs of ['selectable appearance="lead" stack-below="480"', 'selectable appearance="lead"']) {
      const el = await mount(ITEMS, attrs, attrs.includes('stack') ? 'width:560px' : 'width:330px');
      const row = all(el, '.item')[0];
      expect(box(row.querySelector('.count')!).right).toBeLessThanOrEqual(box(row.querySelector('.text')!).left);
      document.body.innerHTML = '';
    }
  });
});
