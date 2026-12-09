import { describe, it, expect, afterEach } from 'vitest';
import '@iyulab/components/styles/tokens.css';
import '../../src/components/AttentionList.js';
import type { AttentionList, AttentionItem } from '../../src/components/AttentionList.js';

/** `AttentionItem.trend` — a short series drawn as small bars over the line's closing remark. */

const ITEMS: AttentionItem[] = [
  { title: 'Late', description: 'Past the promised date', count: 4, tone: 'negative', remark: '3 customers', trend: [8, 4, 2, 0] },
  { title: 'Prices missing', count: 23, remark: 'Settles on the 30th' },
  { title: 'Returns', count: 2, trend: [1, 1] },
];

const mount = async (attrs = ''): Promise<AttentionList> => {
  document.body.innerHTML = `<div style="width:640px"><u-attention-list label="Needs a person" ${attrs}></u-attention-list></div>`;
  const el = document.querySelector('u-attention-list') as AttentionList;
  el.items = ITEMS;
  await el.updateComplete;
  return el;
};
const items = (el: AttentionList) => [...el.shadowRoot!.querySelectorAll('.item')];
const box = (e: Element) => e.getBoundingClientRect();

afterEach(() => { document.body.innerHTML = ''; });

describe('u-attention-list — trend', () => {
  it('draws one bar per value, scaled to the largest, above the remark and in the urgency colour', async () => {
    const el = await mount('selectable appearance="lead"');
    const row = items(el)[0];
    const ticks = [...row.querySelectorAll('.tick')];
    expect(ticks).toHaveLength(4);
    const heights = ticks.map((t) => box(t).height);
    expect(heights[0]).toBeGreaterThan(heights[1]);
    expect(heights[1]).toBeGreaterThan(heights[2]);
    expect(heights[3]).toBeGreaterThan(0);
    expect(Math.abs(heights[0] - box(row.querySelector('.trend')!).height)).toBeLessThan(0.5);
    expect(box(row.querySelector('.trend')!).bottom).toBeLessThanOrEqual(box(row.querySelector('.remark')!).top + 0.5);
    const rail = getComputedStyle(row).getPropertyValue('--_tone').trim();
    expect(rail).not.toBe('');
    expect(Math.abs(box(row.querySelector('.trend')!).right - box(row.querySelector('.remark')!).right)).toBeLessThan(0.5);
  });

  it('is decoration: hidden from assistive technology, the remark carries the meaning', async () => {
    const el = await mount();
    expect(items(el)[0].querySelector('.trend')!.getAttribute('aria-hidden')).toBe('true');
    expect(items(el)[0].querySelector('.remark')!.textContent).toBe('3 customers');
  });

  it('draws nothing without the field, and stands alone without a remark', async () => {
    const el = await mount();
    expect(items(el)[1].querySelector('.trend')).toBeNull();
    expect(items(el)[1].querySelector('.remark')!.textContent).toBe('Settles on the 30th');
    expect(items(el)[2].querySelectorAll('.tick')).toHaveLength(2);
    expect(items(el)[2].querySelector('.remark')).toBeNull();
  });
});
