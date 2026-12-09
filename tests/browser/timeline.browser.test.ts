import { describe, it, expect, afterEach } from 'vitest';
import '@iyulab/components/styles/tokens.css';
import '../../src/components/Timeline.js';
import type { TimelineItem } from '../../src/components/TimelineItem.js';

/**
 * `u-timeline` layout — what happy-dom cannot answer: the marker sits on the heading's first line, the
 * line runs from one marker down to the next, the last entry has none, and a coloured marker is drawn
 * with its fill, the colour on it, and a strong edge (a yellow fill alone barely shows on the page).
 */
const hosts: HTMLElement[] = [];
afterEach(() => { for (const h of hosts.splice(0)) h.remove(); });

async function mount(markup: string) {
  const host = document.createElement('div');
  host.style.cssText = 'width:480px;padding:16px;';
  host.innerHTML = markup;
  document.body.append(host);
  hosts.push(host);
  const items = [...host.querySelectorAll('u-timeline-item')] as TimelineItem[];
  await Promise.all(items.map((i) => i.updateComplete));
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  return items;
}
const part = (i: TimelineItem, name: string) => i.shadowRoot!.querySelector(`[part="${name}"]`) as HTMLElement;

describe('u-timeline layout', () => {
  it('the marker is centred on the heading\'s first line; the line reaches the next marker; the last entry has no line', async () => {
    const items = await mount(`
      <u-timeline>
        <u-timeline-item heading="Paid" datetime="2026-10-06T09:30" color="success">Bank transfer received. A longer note that wraps onto a second line inside a narrow column to make the entry taller than its heading.</u-timeline-item>
        <u-timeline-item heading="Ordered" datetime="2026-10-05"></u-timeline-item>
      </u-timeline>`);
    const marker = part(items[0], 'marker').getBoundingClientRect();
    const heading = part(items[0], 'heading').getBoundingClientRect();
    const lineHeight = parseFloat(getComputedStyle(part(items[0], 'heading')).lineHeight);
    const firstLineCentre = heading.top + lineHeight / 2;
    expect(Math.abs(marker.top + marker.height / 2 - firstLineCentre), 'marker centre vs first line centre').toBeLessThanOrEqual(1);

    const line = part(items[0], 'line').getBoundingClientRect();
    const nextMarker = part(items[1], 'marker').getBoundingClientRect();
    expect(line.height, 'the line has length').toBeGreaterThan(0);
    expect(Math.abs(line.bottom - nextMarker.top), 'the line ends where the next marker begins').toBeLessThanOrEqual(lineHeight);
    expect(Math.abs((line.left + line.right) / 2 - (marker.left + marker.right) / 2), 'line and marker share a centre').toBeLessThanOrEqual(1);

    expect(getComputedStyle(part(items[1], 'line')).display).toBe('none');
  });

  it('a coloured marker uses the role pair and a strong edge', async () => {
    const [item] = await mount('<u-timeline><u-timeline-item heading="Due soon" color="warning" icon="clock"></u-timeline-item></u-timeline>');
    const style = getComputedStyle(part(item, 'marker'));
    const sheet = getComputedStyle(document.documentElement);
    const resolve = (name: string) => {
      const probe = document.createElement('span');
      probe.style.color = `var(${name})`;
      document.body.append(probe);
      const c = getComputedStyle(probe).color;
      probe.remove();
      return c;
    };
    expect(sheet.getPropertyValue('--u-warning-color').trim(), 'token sheet loaded').not.toBe('');
    expect(style.backgroundColor).toBe(resolve('--u-warning-color'));
    expect(style.color).toBe(resolve('--u-warning-txt-color'));
    expect(style.borderTopColor).toBe(resolve('--u-warning-color-strong'));
    // With an icon the marker grows to the rail width.
    expect(part(item, 'marker').getBoundingClientRect().width).toBeGreaterThan(20);
  });

  it('time-position="start": the times stand in a column before the rail, on the heading\'s line; the line still reaches the next marker', async () => {
    const items = await mount(`
      <u-timeline time-position="start">
        <u-timeline-item heading="Shelved at the second level" color="success"><span slot="time">Oct 22</span>D. Lee</u-timeline-item>
        <u-timeline-item heading="Registered at the intake desk"><span slot="time">Oct 21</span></u-timeline-item>
      </u-timeline>`);
    const box = (i: TimelineItem, name: string) => part(i, name).getBoundingClientRect();
    for (const item of items) {
      expect(item.getAttribute('time-position')).toBe('start');
      const time = box(item, 'time'), marker = box(item, 'marker'), heading = box(item, 'heading');
      expect(time.right, 'time ends before the marker').toBeLessThanOrEqual(marker.left);
      expect(marker.right, 'marker before the heading').toBeLessThanOrEqual(heading.left);
      expect(Math.abs((time.top + time.bottom) / 2 - (heading.top + heading.bottom) / 2), 'time on the heading line').toBeLessThanOrEqual(1);
    }
    // The two time boxes share one right edge — a column, not two widths.
    expect(Math.abs(box(items[0], 'time').right - box(items[1], 'time').right)).toBeLessThanOrEqual(0.5);
    // The body sits under its heading, not under the time.
    expect(Math.abs(box(items[0], 'body').left - box(items[0], 'heading').left)).toBeLessThanOrEqual(0.5);
    expect(box(items[0], 'body').top).toBeGreaterThanOrEqual(box(items[0], 'heading').bottom - 0.5);
    const gap = box(items[1], 'marker').top - box(items[0], 'line').bottom;
    expect(gap, 'line bottom to next marker').toBeGreaterThanOrEqual(0);
    expect(gap).toBeLessThanOrEqual(8);
    // An entry added later is told too; going back to inline puts the time beside the heading again.
    const list = items[0].parentElement as HTMLElement & { timePosition: string; updateComplete: Promise<unknown> };
    const late = document.createElement('u-timeline-item') as TimelineItem;
    late.heading = 'Sealed'; list.append(late);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    expect(late.getAttribute('time-position')).toBe('start');
    list.timePosition = 'inline';
    await list.updateComplete; await items[0].updateComplete;
    expect(box(items[0], 'time').left).toBeGreaterThanOrEqual(box(items[0], 'heading').right);
  });
});
