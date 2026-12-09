import { describe, it, expect, afterEach } from 'vitest';
import '@iyulab/components/styles/tokens.css';
import '../../src/components/MasterDetailLayout.js';
import type { MasterDetailLayout } from '../../src/components/MasterDetailLayout.js';

/**
 * `detail-fit="master"` — the detail pane is never taller than the list beside it, so the pane's footer (its action)
 * is in view whenever the list is. Measured where the container has no height of its own (the page scrolls).
 */

const frames = async (n = 3) => {
  for (let i = 0; i < n; i++) await new Promise((r) => requestAnimationFrame(() => r(null)));
  await new Promise((r) => setTimeout(r, 60));
};
const part = (el: Element, name: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`)!;
const box = (e: Element) => e.getBoundingClientRect();

async function mount(list: number, record: number, attrs = 'detail-fit="master"', width = 1000) {
  document.body.innerHTML = `
    <div style="width:${width}px">
      <u-master-detail-layout detail-size="300px" ${attrs} style="height:auto">
        <div id="list" style="height:${list}px">list</div>
        <div slot="detail-header" style="height:40px">head</div>
        <div slot="detail" style="height:${record}px">record</div>
        <div slot="detail-footer" id="foot" style="height:50px">foot</div>
      </u-master-detail-layout>
    </div>`;
  const el = document.querySelector('u-master-detail-layout') as MasterDetailLayout;
  await el.updateComplete;
  await frames();
  return el;
}

afterEach(() => { document.body.innerHTML = ''; window.scrollTo(0, 0); });

describe('u-master-detail-layout — detail-fit', () => {
  it('master: a record longer than the list scrolls in the body; the pane is as tall as the list and its footer stands at the list\'s bottom', async () => {
    const el = await mount(400, 1200);
    const list = box(document.getElementById('list')!), pane = box(part(el, 'detail')), foot = box(document.getElementById('foot')!);
    expect(Math.round(box(el).height)).toBe(400);
    expect(Math.abs(pane.height - 400)).toBeLessThanOrEqual(1);
    expect(Math.abs(foot.bottom - list.bottom)).toBeLessThanOrEqual(1);
    const body = part(el, 'detail-body');
    expect(body.scrollHeight).toBeGreaterThan(body.clientHeight + 500);
  });

  it('master: a short record still fills the list\'s height, footer at the bottom', async () => {
    const el = await mount(400, 60);
    expect(Math.abs(box(part(el, 'detail')).height - 400)).toBeLessThanOrEqual(1);
    expect(Math.abs(box(document.getElementById('foot')!).bottom - box(document.getElementById('list')!).bottom)).toBeLessThanOrEqual(1);
  });

  it('master: beside a very short list the pane keeps a floor — 20rem, or --detail-min-height', async () => {
    const el = await mount(40, 1200);
    expect(Math.abs(box(part(el, 'detail')).height - 320)).toBeLessThanOrEqual(1);
    el.style.setProperty('--detail-min-height', '200px');
    await frames();
    expect(Math.abs(box(part(el, 'detail')).height - 200)).toBeLessThanOrEqual(1);
  });

  it('content (the default): the pane is as tall as its record and makes the row taller than the list', async () => {
    for (const attrs of ['', 'detail-fit="content"']) {
      const el = await mount(200, 300, attrs);
      expect(Math.round(box(part(el, 'detail')).height)).toBe(390);
      expect(Math.round(box(el).height)).toBe(390);
    }
  });

  it('master means nothing while the pane overlays the list', async () => {
    const el = await mount(400, 1200, 'detail-fit="master"', 500);
    expect(el.hasAttribute('overlay')).toBe(true);
    expect(getComputedStyle(part(el, 'detail')).contain).not.toContain('size');
  });
});
