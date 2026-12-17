import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import '../../src/components/StageFlow.js';
import type { StageFlow, StageFlowItem, StageFlowChangeDetail } from '../../src/components/StageFlow.js';

/**
 * `u-stage-flow` beyond bars — a pile of marks per stage, the cell layout, and stages that are selected in place
 * (click, arrow keys) instead of leading somewhere.
 */

const ITEMS: StageFlowItem[] = [
  { label: 'Received', count: 23, description: '$23k', groups: [{ count: 2, tone: 'danger', label: 'Overdue' }, { count: 21, label: 'On time' }] },
  { label: 'Proof sent', count: 0, description: 'none waiting', groups: [] },
  { label: 'Shipping', count: 102, tone: 'negative', note: 'Bottleneck', href: '#never',
    groups: [{ count: 9, tone: 'danger', label: 'Overdue' }, { count: 9, tone: 'warning', label: 'Due in 3 days' }, { count: 84, label: 'On time' }] },
  { label: 'Paid', count: 42 },
];

const mount = async (attrs = '', items = ITEMS): Promise<StageFlow> => {
  document.body.innerHTML = `<button id="before">before</button><div style="width:960px"><u-stage-flow label="Order flow" ${attrs}><span slot="stage-2" id="extra">6.4 days here</span></u-stage-flow></div>`;
  const el = document.querySelector('u-stage-flow') as StageFlow;
  el.items = items;
  await el.updateComplete;
  return el;
};
const all = (el: StageFlow, sel: string) => [...el.shadowRoot!.querySelectorAll(sel)] as HTMLElement[];
const box = (e: Element) => e.getBoundingClientRect();
const active = (el: StageFlow) => el.shadowRoot!.activeElement as HTMLElement | null;
/** Relative luminance of an `rgb()`/`rgba()` colour — 0 black, 1 white. */
const lum = (c: string) => {
  const [r, g, b] = (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number).map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

beforeEach(() => { window.scrollTo(0, 0); });
afterEach(() => { document.body.innerHTML = ''; });

describe('u-stage-flow — piles, cells and selection', () => {
  it('reads an empty stage, a reason and the selected cell at a glance: faint zero, soft toned note, tinted selection', async () => {
    const el = await mount('appearance="cells" selectable');
    el.selected = 2;
    await el.updateComplete;
    const counts = all(el, '.count');
    // the zero is fainter than a stage with orders
    expect(lum(getComputedStyle(counts[1]).color)).toBeGreaterThan(lum(getComputedStyle(counts[0]).color) + 0.05);
    // the note: tone-coloured words on a pale tone ground — not the solid ink the bar is painted with
    const note = el.shadowRoot!.querySelector('[part="note"]') as HTMLElement;
    expect(getComputedStyle(note).color).toBe(getComputedStyle(counts[2]).color);
    expect(lum(getComputedStyle(note).backgroundColor)).toBeGreaterThan(0.6);
    // the selected cell stands on its own ground, not the panel's
    const stages = all(el, 'button.stage');
    const ground = getComputedStyle(stages[2]).backgroundColor;
    expect(ground).not.toBe('rgba(0, 0, 0, 0)');
    expect(ground).not.toBe('rgb(255, 255, 255)');
  });

  it('draws a pile of marks for a stage with groups, and the bar for a stage without', async () => {
    const el = await mount();
    const piles = all(el, 'u-unit-chart');
    expect(piles).toHaveLength(2); // an empty groups array is no pile
    await (piles[1] as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;
    expect(piles[1].shadowRoot!.querySelectorAll('[part="mark"]')).toHaveLength(102);
    expect(piles[1].getAttribute('aria-label')).toBe('102, Overdue 9, Due in 3 days 9, On time 84');
    expect(all(el, '.bar')).toHaveLength(2);
    // same height as the bar well, piled from its floor
    expect(box(piles[0]).height).toBeCloseTo(box(piles[1]).height, 0);
    const marks = [...piles[0].shadowRoot!.querySelectorAll('[part="mark"]')];
    expect(box(marks[0]).bottom).toBeCloseTo(box(piles[0]).bottom, 0);
  });

  it('passes `per` on, so one mark can stand for several', async () => {
    const el = await mount('per="10"');
    const pile = all(el, 'u-unit-chart')[1] as HTMLElement & { updateComplete: Promise<unknown> };
    await pile.updateComplete;
    expect(pile.shadowRoot!.querySelectorAll('[part="mark"]')).toHaveLength(1 + 1 + 8);
  });

  it('is unchanged without the new attributes: links stay links, no button, bars layout', async () => {
    const el = await mount('', ITEMS.map(({ groups: _g, ...rest }) => rest));
    expect(all(el, 'button')).toHaveLength(0);
    expect(all(el, 'a.stage')).toHaveLength(1);
    expect(all(el, 'u-unit-chart')).toHaveLength(0);
    const stage = all(el, '.stage')[0];
    expect(box(stage.querySelector('.count')!).top).toBeLessThan(box(stage.querySelector('.label')!).top);
  });

  it('cells put the name first and a rule between cells, and fill the slot of a stage', async () => {
    const el = await mount('appearance="cells"');
    const stage = all(el, '.stage')[2];
    expect(box(stage.querySelector('.label')!).top).toBeLessThan(box(stage.querySelector('.count')!).top);
    expect(box(stage.querySelector('.count')!).top).toBeLessThan(box(stage.querySelector('.well')!).top);
    expect(getComputedStyle(all(el, '.item')[1]).borderInlineStartWidth).toBe('1px');
    // the toned stage's note sits on the name line, so every cell's picture stands on the same floor and clears the text above it
    const wells = all(el, '.well');
    expect(box(wells[0]).bottom).toBeCloseTo(box(wells[2]).bottom, 0);
    expect(box(stage.querySelector('.note')!).top).toBeLessThan(box(stage.querySelector('.count')!).top);
    const first = all(el, '.stage')[0];
    expect(box(first.querySelector('.description')!).bottom).toBeLessThanOrEqual(box(first.querySelector('u-unit-chart')!).top);
    expect(box(stage.querySelector('u-unit-chart')!).height).toBeCloseTo(104, 0);
    const extra = document.getElementById('extra')!;
    expect(box(extra).top).toBeGreaterThanOrEqual(box(stage.querySelector('.well')!).bottom);
    expect(box(extra).left).toBeGreaterThan(box(all(el, '.item')[2]).left);
    expect(box(extra).right).toBeLessThan(box(all(el, '.item')[2]).right);
  });

  it('selects a stage on click, says so once, and ignores href while selectable', async () => {
    const el = await mount('selectable appearance="cells"');
    const seen: StageFlowChangeDetail[] = [];
    el.addEventListener('stage-change', (e) => seen.push(e.detail));
    expect(all(el, 'a')).toHaveLength(0);
    const buttons = all(el, 'button.stage');
    expect(buttons.map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'false', 'false', 'false']);
    await userEvent.click(buttons[2]);
    await el.updateComplete;
    expect(el.selected).toBe(2);
    expect(seen).toHaveLength(1);
    expect(seen[0].index).toBe(2);
    expect(seen[0].item.label).toBe('Shipping');
    expect(all(el, 'button.stage').map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'false', 'true', 'false']);
    expect(getComputedStyle(buttons[2]).borderBlockStartColor).not.toBe(getComputedStyle(buttons[0]).borderBlockStartColor);
    await userEvent.click(buttons[2]);
    expect(seen).toHaveLength(1);
  });

  it('is one tab stop, and the arrow keys, Home and End move the selection with the focus', async () => {
    const el = await mount('selectable');
    el.selected = 2;
    await el.updateComplete;
    const seen: number[] = [];
    el.addEventListener('stage-change', (e) => seen.push(e.detail.index));
    document.getElementById('before')!.focus();
    await userEvent.tab();
    expect(active(el)).toBe(all(el, 'button.stage')[2]);
    await userEvent.keyboard('{ArrowRight}');
    await el.updateComplete;
    expect(active(el)).toBe(all(el, 'button.stage')[3]);
    await userEvent.keyboard('{ArrowRight}'); // already at the end
    await userEvent.keyboard('{Home}');
    await el.updateComplete;
    expect(active(el)).toBe(all(el, 'button.stage')[0]);
    await userEvent.keyboard('{End}{ArrowLeft}');
    await el.updateComplete;
    expect(seen).toEqual([3, 0, 3, 2]);
    expect(all(el, 'button.stage').map((b) => b.tabIndex)).toEqual([-1, -1, 0, -1]);
  });
});

describe('u-stage-flow — cells in a narrow place', () => {
  const narrow = async (width: string) => {
    const el = await mount('appearance="cells" selectable stack-below="520"');
    (el.parentElement as HTMLElement).style.width = width;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await el.updateComplete;
    return el;
  };

  it('stays side by side at or above stack-below', async () => {
    const el = await narrow('960px');
    const [a, b] = all(el, '.item');
    expect(box(b).left).toBeGreaterThan(box(a).left);
    expect(box(b).top).toBeCloseTo(box(a).top, 0);
  });

  it('becomes rows below it: name left, count right, the pile across underneath from the top', async () => {
    const el = await narrow('390px');
    const [a, b] = all(el, '.item');
    expect(box(b).top).toBeGreaterThanOrEqual(box(a).bottom - 1);
    expect(box(b).left).toBeCloseTo(box(a).left, 0);
    const stage = all(el, '.stage')[2];
    const [label, count, pile] = ['.label', '.count', 'u-unit-chart'].map((s) => stage.querySelector(s)!);
    expect(box(count).left).toBeGreaterThan(box(label).right);
    expect(box(pile).top).toBeGreaterThanOrEqual(box(label).bottom);
    expect(pile.getAttribute('flow')).toBe('row');
    await (pile as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;
    const marks = [...pile.shadowRoot!.querySelectorAll('[part="mark"]')];
    expect(marks).toHaveLength(102); // nothing is cut off: the pile is as tall as its rows
    expect(box(marks[101]).bottom).toBeLessThanOrEqual(box(pile).bottom + 0.5);
    expect(box(marks[0]).width).toBe(6);
  });

  it('puts the slot of a stage beside its second line when it is rows, above the pile', async () => {
    const el = await narrow('390px');
    const stage = document.getElementById('extra')!.assignedSlot!.closest('.stage')!;
    const extra = box(document.getElementById('extra')!), pile = box(stage.querySelector('u-unit-chart')!);
    expect(extra.bottom).toBeLessThanOrEqual(pile.top + 0.5);
    expect(extra.top).toBeGreaterThanOrEqual(box(stage.querySelector('.label')!).bottom - 0.5);
    expect(extra.right).toBeLessThanOrEqual(box(stage.querySelector('.count')!).left);
    expect(el.shadowRoot!.querySelector('.base')!.hasAttribute('data-stacked')).toBe(true);
  });

  it('moves the selection with the up and down keys as well when it is rows', async () => {
    const el = await narrow('390px');
    el.selected = 0;
    await el.updateComplete;
    all(el, 'button.stage')[0].focus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}');
    await el.updateComplete;
    expect(el.selected).toBe(1);
  });
});

describe('u-stage-flow — what else a cell says', () => {
  const SAID: StageFlowItem[] = [
    { label: 'Cutting', count: 78, description: '32,330 pcs', note: 'Longest pile', noteTone: 'warning', remark: '+58 today', remarkTone: 'warning', groups: [{ count: 78, label: 'On time' }] },
    { label: 'Folding', count: 20, description: '9,100 pcs', remark: '-4 today', groups: [{ count: 20, label: 'On time' }] },
    { label: 'Binding', count: 12, description: '4,000 pcs', note: 'Waiting', groups: [{ count: 12, label: 'On time' }] },
  ];
  const at = (el: StageFlow, i: number, sel: string) => all(el, '.item')[i].querySelector(sel) as HTMLElement;

  it('colours the note alone: the count stays the colour of its neighbours', async () => {
    const el = await mount('appearance="cells"', SAID);
    expect(getComputedStyle(at(el, 0, '.count')).color).toBe(getComputedStyle(at(el, 1, '.count')).color);
    expect(getComputedStyle(at(el, 0, '.note')).backgroundColor).not.toBe(getComputedStyle(at(el, 2, '.note')).backgroundColor);
  });

  it('sets the remark at the end of the name line and the note beside the name, at the same height in every cell', async () => {
    const el = await mount('appearance="cells"', SAID);
    const stage = box(at(el, 0, '.stage')), label = box(at(el, 0, '.label')), note = box(at(el, 0, '.note')), remark = box(at(el, 0, '.remark'));
    expect(note.left).toBeGreaterThanOrEqual(label.right);
    expect(note.left - label.right).toBeLessThan(12);
    expect(remark.left).toBeGreaterThanOrEqual(note.right);
    expect(remark.right).toBeCloseTo(stage.right - 16, 0);
    expect(Math.abs(remark.top + remark.height / 2 - (label.top + label.height / 2))).toBeLessThan(1);
    expect(box(at(el, 1, '.count')).top).toBeCloseTo(box(at(el, 0, '.count')).top, 0);
    // Without a remark the note keeps the end of the line.
    expect(box(at(el, 2, '.note')).right).toBeCloseTo(box(at(el, 2, '.stage')).right - 16, 0);
  });

  it('keeps the name on one line when the slot is wider than the cell', async () => {
    const el = await mount('appearance="cells"', [SAID[1], SAID[2], SAID[0]]);
    const one = box(at(el, 2, '.label')).height;
    const extra = document.getElementById('extra')!;
    extra.style.cssText = 'display:block;white-space:nowrap';
    extra.textContent = 'A line that is longer than the cell it stands in. '.repeat(3);
    await el.updateComplete;
    expect(box(at(el, 2, '.label')).height).toBe(one);
    expect(one).toBeLessThan(24);
  });

  it('keeps the supporting line under the count unless told to set it beside', async () => {
    const el = await mount('appearance="cells"', SAID);
    expect(box(at(el, 0, '.description')).top).toBeGreaterThanOrEqual(box(at(el, 0, '.count')).bottom - 0.5);
    const tall = box(at(el, 0, '.stage')).height;
    el.descriptionPlacement = 'beside';
    await el.updateComplete;
    const count = box(at(el, 0, '.count')), description = box(at(el, 0, '.description'));
    expect(description.left).toBeGreaterThanOrEqual(count.right);
    expect(description.bottom).toBeLessThanOrEqual(count.bottom + 0.5);
    expect(box(at(el, 0, '.stage')).height).toBeLessThan(tall - 12);
  });

  it.each(['', 'stack-below="2000"'])('folds the picture and its margins at height 0px, and keeps the name of the pile (%s)', async (attrs) => {
    const el = await mount('appearance="cells" ' + attrs, SAID);
    el.style.setProperty('--stage-flow-bar-height', '0px');
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.base')!.hasAttribute('data-stacked')).toBe(!!attrs);
    const well = at(el, 0, '.well');
    const cs = getComputedStyle(well);
    expect([box(well).height, parseFloat(cs.marginTop), parseFloat(cs.marginBottom)]).toEqual([0, 0, 0]);
    const pile = at(el, 0, '.pile');
    expect(getComputedStyle(pile).clipPath).toMatch(/^inset\((100%|calc\(100%)/);
    expect(getComputedStyle(pile).display).not.toBe('none');
    expect(getComputedStyle(pile).visibility).toBe('visible');
  });

  it('cuts nothing off the pile at any height above zero', async () => {
    const el = await mount('appearance="cells"', SAID);
    expect(getComputedStyle(at(el, 0, '.pile')).clipPath).toMatch(/100% - [\d.]+(e\+\d+|\d{4,})px/);
  });
});
