import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import '../../src/components/DecisionList.js';
import type { DecisionList, DecisionItem } from '../../src/components/DecisionList.js';

/** `u-decision-list` — one question per cause, answered in its line; the element reports, the app keeps the answers. */

const ITEMS = (): DecisionItem[] => [
  { title: 'No department called HR', description: 'The closest one is People.', measure: '9 rows', action: 'See the 9 rows',
    options: [{ label: 'Use People', note: 'remembered' }, { label: 'Leave them out' }] },
  { title: 'Dates read two ways', description: 'Others put the day first.', measure: '6 rows', options: [{ label: 'Day first' }, { label: 'Month first' }] },
  { title: 'IDs already taken', measure: '5 rows', settled: 'New IDs given' },
];
let log: string[];
const mount = async (over: Partial<DecisionList> = {}): Promise<DecisionList> => {
  document.body.innerHTML = '<button id="before">before</button><div style="width:420px"><u-decision-list label="Things to decide"></u-decision-list></div>';
  const el = document.querySelector('u-decision-list')!;
  Object.assign(el, { items: ITEMS(), selected: 0 }, over);
  log = [];
  el.addEventListener('item-select', (e) => log.push(`select ${e.detail.index}`));
  el.addEventListener('item-choose', (e) => log.push(`choose ${e.detail.index}.${e.detail.option} ${e.detail.item.title}`));
  el.addEventListener('item-undo', (e) => log.push(`undo ${e.detail.index}`));
  el.addEventListener('item-action', (e) => log.push(`action ${e.detail.index}`));
  await el.updateComplete;
  return el;
};
const all = (el: DecisionList, q: string) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(q)];

afterEach(() => { document.body.innerHTML = ''; });

describe('u-decision-list', () => {
  it('opens the answers in the selected line only, and folds a settled one', async () => {
    const el = await mount();
    const [a, b, c] = all(el, '.item');
    expect(a.querySelectorAll('.option')).toHaveLength(2);
    expect(b.querySelectorAll('.option')).toHaveLength(0);
    expect(b.querySelector('.description')).not.toBeNull();
    expect(c.querySelector('.settled')!.textContent).toContain('New IDs given');
    expect(c.querySelector('.undo')).not.toBeNull();
    el.items = ITEMS().map((x) => ({ ...x, settled: x.settled ?? 'Done', final: true }));
    await el.updateComplete;
    expect(all(el, '.undo, .option, .description')).toHaveLength(0);
  });

  it('selects by a click anywhere in the line, answers and undoes by its buttons', async () => {
    const el = await mount();
    await userEvent.click(all(el, '.description')[1], { force: true });
    expect(log).toEqual(['select 1']);
    await el.updateComplete;
    await userEvent.click(all(el, '.option')[1]);
    await userEvent.click(all(el, '.undo')[0]);
    await userEvent.click(all(el, '.action')[0]);
    expect(log).toEqual(['select 1', 'choose 1.1 Dates read two ways', 'undo 2', 'action 0']);
    expect(el.selected).toBe(1);
  });

  it('moves with the arrows and answers with a number, once, though the page binds the same number', async () => {
    const el = await mount();
    const page: string[] = [];
    const onKey = (e: KeyboardEvent) => page.push(e.key);
    document.addEventListener('keydown', onKey);
    try {
      all(el, '.head')[0].focus();
      await userEvent.keyboard('{ArrowDown}');
      expect(el.selected).toBe(1);
      await expect.poll(() => el.shadowRoot!.activeElement).toBe(all(el, '.head')[1]);
      await userEvent.keyboard('2');
      expect(log).toEqual(['select 1', 'choose 1.1 Dates read two ways']);
      expect(page).not.toContain('2');
      await userEvent.keyboard('{End}3');
      expect(log.at(-1)).toBe('select 2');
      expect(page).toContain('3'); // nothing to answer in a settled line — the key stays the page's
    } finally { document.removeEventListener('keydown', onKey); }
  });

  it('keeps focus in the list when the chosen answer goes away', async () => {
    const el = await mount();
    el.addEventListener('item-choose', (e) => {
      el.items = el.items.map((x, i) => (i === e.detail.index ? { ...x, settled: 'HR is now People' } : x));
      el.selected = 1;
    });
    all(el, '.option')[0].focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => el.shadowRoot!.activeElement).toBe(all(el, '.head')[1]);
    expect(all(el, '.option')).toHaveLength(2);
  });

  it('scrolls the line selected from outside into view', async () => {
    const el = await mount();
    const box = el.parentElement!;
    box.style.cssText = 'width:420px;height:90px;overflow:auto';
    el.selected = 2;
    await el.updateComplete;
    await expect.poll(() => box.scrollTop).toBeGreaterThan(0);
  });

  it('names the undo button by its line, and marks the current one', async () => {
    const el = await mount();
    expect(all(el, '.undo')[0].getAttribute('aria-label')).toBe('Undo — IDs already taken');
    expect(all(el, '.head').map((h) => h.getAttribute('aria-current'))).toEqual(['true', null, null]);
    expect(all(el, '.head').map((h) => h.tabIndex)).toEqual([0, -1, -1]);
  });

  describe('appearance="open"', () => {
    const settle = (el: DecisionList) => {
      el.addEventListener('item-choose', (e) => { el.items = el.items.map((x, i) => (i === e.detail.index ? { ...x, settled: 'Done' } : x)); });
      el.addEventListener('item-undo', (e) => { el.items = el.items.map((x, i) => (i === e.detail.index ? ITEMS()[0] : x)); });
    };

    it('shows the answers of every open question, and only the outcome of a settled one', async () => {
      const el = await mount({ appearance: 'open' });
      expect(all(el, '.item').map((l) => l.querySelectorAll('.option').length)).toEqual([2, 2, 0]);
      expect(all(el, '.head, kbd')).toHaveLength(0);
      expect(all(el, '.item')[2].textContent).not.toContain('IDs already taken');
      expect(all(el, '.undo')[0].getAttribute('aria-label')).toBe('Change — IDs already taken');
      await userEvent.click(all(el, '.option')[3]);
      expect(log).toEqual(['choose 1.1 Dates read two ways']);
      await userEvent.keyboard('1');
      expect(log).toHaveLength(1); // no selected line, so a number answers nothing
    });

    it('puts the answers beside the text, and below it where they do not fit', async () => {
      const el = await mount({ appearance: 'open' });
      const line = () => { const l = all(el, '.item')[0]; return [l.querySelector('.text')!, l.querySelector('.options')!].map((x) => x.getBoundingClientRect()); };
      el.parentElement!.style.width = '900px';
      let [text, options] = line();
      expect(options.left).toBeGreaterThanOrEqual(text.right);
      el.parentElement!.style.width = '360px';
      [text, options] = line();
      expect(options.top).toBeGreaterThanOrEqual(text.bottom);
    });

    it('leaves focus where the app put it after the last answer', async () => {
      const el = await mount({ appearance: 'open', items: ITEMS().slice(0, 1) });
      settle(el);
      const next = document.querySelector<HTMLElement>('#before')!;
      el.addEventListener('item-choose', () => void el.updateComplete.then(() => next.focus()));
      all(el, '.option')[0].focus();
      await userEvent.keyboard('{Enter}');
      await el.updateComplete;
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      expect(document.activeElement).toBe(next);
    });

    it('moves focus to the next open question, then to Change, and back to the answers of the one opened again', async () => {
      const el = await mount({ appearance: 'open' });
      settle(el);
      all(el, '.option')[2].focus();
      await userEvent.keyboard('{Enter}');
      await expect.poll(() => el.shadowRoot!.activeElement?.textContent).toContain('Use People');
      await userEvent.keyboard('{Enter}');
      await expect.poll(() => el.shadowRoot!.activeElement).toBe(all(el, '.undo')[0]);
      await userEvent.keyboard('{Enter}');
      await expect.poll(() => el.shadowRoot!.activeElement).toBe(all(el, '.option')[0]);
    });
  });
});
