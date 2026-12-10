import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { server } from 'vitest/browser';
import '@iyulab/components/styles/tokens.css';
import '../../src/components/MasterDetailLayout.js';
import type { MasterDetailLayout } from '../../src/components/MasterDetailLayout.js';
import { axTree, axString } from './ax.js';

/**
 * The detail pane has three layers: a header and a footer that stay put, and a body that scrolls alone.
 *
 * Measured in both height models — a container with a height of its own (the pane fills it) and a
 * container without one (the page scrolls; the pane sticks and is capped at the visible height).
 */

let scroller: HTMLDivElement;

beforeEach(() => {
  scroller = document.createElement('div');
  scroller.style.cssText = 'height: 500px; width: 1000px; overflow: auto;';
  document.body.appendChild(scroller);
});
afterEach(() => scroller.remove());

const frames = async (n = 3) => {
  for (let i = 0; i < n; i++) await new Promise(r => requestAnimationFrame(() => r(null)));
  await new Promise(r => setTimeout(r, 60));
};

const part = (el: Element, name: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`)!;

function mount({ fixed, body, label = '' }: { fixed: boolean; body: number; label?: string }) {
  scroller.innerHTML = `
    <div style="${fixed ? 'height: 500px' : ''}">
      <u-master-detail-layout detail-size="300px" ${label ? `detail-label="${label}"` : ''}>
        <div style="height: ${fixed ? 300 : 1500}px">list</div>
        <div slot="detail-header" style="height: 40px">head</div>
        <div slot="detail" style="height: ${body}px">record</div>
        <div slot="detail-footer" style="height: 50px">foot</div>
      </u-master-detail-layout>
    </div>`;
  return scroller.querySelector('u-master-detail-layout') as MasterDetailLayout;
}

for (const fixed of [true, false]) {
  describe(`u-master-detail-layout — detail layers, ${fixed ? 'container with a height' : 'page scrolls'}`, () => {
    it('a long body scrolls alone: the header stays at the top and the footer at the bottom of the pane', async () => {
      const el = mount({ fixed, body: 2000 });
      await frames();
      const pane = part(el, 'detail').getBoundingClientRect();
      const body = part(el, 'detail-body');
      expect(Math.round(pane.height)).toBe(500);
      expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
      body.scrollTop = 900;
      await frames(1);
      expect(Math.round(part(el, 'detail-header').getBoundingClientRect().top)).toBe(Math.round(pane.top));
      expect(Math.round(part(el, 'detail-footer').getBoundingClientRect().bottom)).toBe(Math.round(pane.bottom));
      expect(part(el, 'detail').scrollTop, 'the pane itself does not scroll').toBe(0);
    });

    it('a short body leaves the footer at the bottom of the pane, not under the body', async () => {
      const el = mount({ fixed, body: 60 });
      await frames();
      const pane = part(el, 'detail').getBoundingClientRect();
      const foot = part(el, 'detail-footer').getBoundingClientRect();
      // With no height to fill, the pane is as tall as its three layers.
      expect(Math.round(pane.height)).toBe(fixed ? 500 : 150);
      expect(Math.round(foot.bottom)).toBe(Math.round(pane.bottom));
    });
  });
}

describe('u-master-detail-layout — detail layers, the rest', () => {
  it('an empty header and footer take no room', async () => {
    scroller.innerHTML = `<div style="height: 500px"><u-master-detail-layout detail-size="300px">
      <div>list</div><div slot="detail" style="height: 100px">record</div></u-master-detail-layout></div>`;
    const el = scroller.querySelector('u-master-detail-layout') as MasterDetailLayout;
    await frames();
    expect(part(el, 'detail-header').getBoundingClientRect().height).toBe(0);
    expect(part(el, 'detail-footer').getBoundingClientRect().height).toBe(0);
    expect(Math.round(part(el, 'detail-body').getBoundingClientRect().height)).toBe(500);
  });

  // 접근성 트리는 CDP 로 읽는다 — Chromium 에서만 열린다(WebKit 표본에서는 건너뛴다).
  it.skipIf(server.browser !== 'chromium')('detail-label names the pane as one complementary region; without it there is no such region', async () => {
    const el = mount({ fixed: true, body: 60, label: 'Order preview' });
    await frames();
    const named = (await axTree()).filter(n => !n.ignored && n.role?.value === 'complementary');
    expect(named.map(n => axString(n.name?.value))).toEqual(['Order preview']);
    el.detailLabel = '';
    await frames();
    expect((await axTree()).filter(n => !n.ignored && n.role?.value === 'complementary')).toEqual([]);
  });

  it('overlay-change tells each crossing of the breakpoint, and the overlay property holds the state', async () => {
    const el = mount({ fixed: true, body: 60 });
    const seen: boolean[] = [];
    el.addEventListener('overlay-change', e => seen.push(e.detail.overlay));
    await frames();
    expect(el.overlay).toBe(false);
    expect(seen, 'wide from the start: nothing changed').toEqual([]);
    scroller.style.width = '500px';
    await frames();
    expect(el.overlay).toBe(true);
    scroller.style.width = '520px';
    await frames();
    scroller.style.width = '1000px';
    await frames();
    expect(el.overlay).toBe(false);
    expect(seen).toEqual([true, false]);
  });

  it('a layout that starts narrow says so once', async () => {
    scroller.style.width = '500px';
    scroller.innerHTML = '<div style="height: 500px"></div>';
    const el = document.createElement('u-master-detail-layout') as MasterDetailLayout;
    const seen: boolean[] = [];
    el.addEventListener('overlay-change', e => seen.push(e.detail.overlay));
    scroller.firstElementChild!.appendChild(el);
    await frames();
    expect(seen).toEqual([true]);
  });
});
