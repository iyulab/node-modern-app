import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { page } from 'vitest/browser';
import '@iyulab/components/styles/tokens.css';
import '../../src/components/MasterDetailLayout.js';
import '../../src/layouts/SidebarLayout.js';
import type { MasterDetailLayout } from '../../src/components/MasterDetailLayout.js';
import type { SidebarLayout } from '../../src/layouts/SidebarLayout.js';
import type { SidebarLayoutConfig } from '../../src/layouts/SidebarLayout.types';

/**
 * The detail pane stays where it can be seen.
 *
 * A long list usually lets its page scroll: the layout sits in a container with no height of its
 * own, so `:host` grows to the list's height. The detail pane used to stretch to that height with its
 * content at the top — pick a row far down and the detail was above the scrolled-away edge. In overlay
 * mode the covering pane was `inset: 0` over that whole height, with the same result.
 *
 * Measured against the scroll container the pane sticks to; a source read cannot tell where it ends up.
 */

let scroller: HTMLDivElement;

beforeEach(() => {
  scroller = document.createElement('div');
  scroller.style.cssText = 'height: 500px; overflow: auto;';
  document.body.appendChild(scroller);
});
afterEach(() => scroller.remove());

const frames = async (n = 3) => {
  for (let i = 0; i < n; i++) await new Promise(r => requestAnimationFrame(() => r(null)));
  await new Promise(r => setTimeout(r, 60));
};

const detailOf = (el: Element) => el.shadowRoot!.querySelector<HTMLElement>('[part="detail"]')!;

function mount({ width, height, detailHeight = 200 }: { width: number; height?: number; detailHeight?: number }) {
  scroller.style.width = `${width}px`;
  scroller.innerHTML = `
    <div style="${height ? `height: ${height}px` : ''}">
      <u-master-detail-layout detail-size="300px">
        <div style="height: 1500px">list</div>
        <div slot="detail" style="height: ${detailHeight}px">record</div>
      </u-master-detail-layout>
    </div>`;
  return scroller.querySelector('u-master-detail-layout') as MasterDetailLayout;
}

describe('u-master-detail-layout — container without a height (the page scrolls)', () => {
  it('keeps the side-by-side detail at the top of the visible area after scrolling the list', async () => {
    const el = mount({ width: 1000 });
    await frames();
    expect(el.hasAttribute('overlay')).toBe(false);
    scroller.scrollTop = 450;
    await frames();
    const top = detailOf(el).getBoundingClientRect().top - scroller.getBoundingClientRect().top;
    expect(Math.round(top)).toBe(0);
  });

  it('caps a tall detail at the visible height so its end can be scrolled to', async () => {
    const el = mount({ width: 1000, detailHeight: 2000 });
    await frames();
    const pane = detailOf(el);
    expect(Math.round(pane.getBoundingClientRect().height)).toBe(scroller.clientHeight);
    const body = pane.querySelector<HTMLElement>('[part="detail-body"]')!;
    expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
  });

  it('honours a top offset set through ::part(detail) — the cap leaves room for it', async () => {
    const style = document.createElement('style');
    style.textContent = 'u-master-detail-layout::part(detail) { top: 40px; }';
    document.head.appendChild(style);
    try {
      const el = mount({ width: 1000, detailHeight: 2000 });
      await frames();
      scroller.scrollTop = 450;
      await frames();
      const rect = detailOf(el).getBoundingClientRect();
      const box = scroller.getBoundingClientRect();
      expect(Math.round(rect.top - box.top)).toBe(40);
      expect(Math.round(rect.bottom)).toBeLessThanOrEqual(Math.round(box.top + scroller.clientHeight));
    } finally {
      style.remove();
    }
  });

  it('puts the overlay pane over the visible part of the list, not at the top of the whole list', async () => {
    const el = mount({ width: 500 });
    await frames();
    expect(el.hasAttribute('overlay')).toBe(true);
    scroller.scrollTop = 450;
    await frames();
    const rect = detailOf(el).getBoundingClientRect();
    const box = scroller.getBoundingClientRect();
    const host = el.getBoundingClientRect();
    expect(Math.round(rect.top - box.top)).toBe(0);
    expect(Math.round(rect.height)).toBe(scroller.clientHeight);
    expect(Math.round(rect.left)).toBe(Math.round(host.left));
    expect(Math.round(rect.width)).toBe(Math.round(host.width));
  });
});

describe('u-master-detail-layout — short list, container without a height, record loaded later', () => {
  async function load(width: number, loaded: number, hostStyle = '') {
    const el = mount({ width, detailHeight: 40 });
    el.style.cssText = hostStyle;
    (el.firstElementChild as HTMLElement).style.height = '100px';
    await frames();
    (el.querySelector('[slot="detail"]') as HTMLElement).style.height = `${loaded}px`;
    await frames();
    return { el, pane: detailOf(el) };
  }

  for (const [name, width] of [['beside the list', 1000], ['in overlay mode', 500]] as const) {
    it(`grows with its record ${name}`, async () => {
      const { el, pane } = await load(width, 300);
      expect(el.hasAttribute('overlay')).toBe(width === 500);
      expect(pane.scrollHeight - pane.clientHeight).toBe(0);
      expect(Math.round(pane.getBoundingClientRect().height)).toBe(300);
    });

    it(`stops at the visible height ${name}, and shrinks back to the list with a shorter record`, async () => {
      const { el, pane } = await load(width, 2000);
      expect(Math.round(pane.getBoundingClientRect().height)).toBe(scroller.clientHeight);
      (el.querySelector('[slot="detail"]') as HTMLElement).style.height = '40px';
      await frames();
      expect(Math.round(el.getBoundingClientRect().height)).toBe(100);
    });
  }

  // A grid or flex parent stretches the layout, which makes its height definite even though it still comes from the content.
  for (const [name, parent, host] of [
    ['a grid', 'display: grid', ''],
    ['a grid with the layout at its content height', 'display: grid', 'height: auto'],
    ['a row flex box', 'display: flex', 'flex: 1'],
    ['a row flex box with the layout at its content height', 'display: flex', 'flex: 1; height: auto'],
    ['a column flex box', 'display: flex; flex-direction: column', ''],
    ['a column flex box it fills', 'display: flex; flex-direction: column', 'flex: 1'],
    ['a container with a minimum height', 'min-height: 120px', ''],
    ['a grid with a minimum height', 'display: grid; min-height: 120px', ''],
  ] as const) {
    it(`grows with its record inside ${name}`, async () => {
      const el = mount({ width: 1000, detailHeight: 40 });
      el.parentElement!.style.cssText = parent;
      el.style.cssText = host;
      (el.firstElementChild as HTMLElement).style.height = '100px';
      await frames();
      (el.querySelector('[slot="detail"]') as HTMLElement).style.height = '300px';
      await frames();
      const pane = detailOf(el);
      expect(pane.scrollHeight - pane.clientHeight).toBe(0);
      expect(Math.round(pane.getBoundingClientRect().height)).toBe(300);
    });
  }

  for (const [name, parent, host] of [
    ['a grid with a height', 'display: grid; height: 240px; grid-template-rows: minmax(0, 1fr)', ''],
    ['a column flex box with a height', 'display: flex; flex-direction: column; height: 240px', 'flex: 1; min-height: 0'],
    ['a row flex box with a height', 'display: flex; height: 240px', 'flex: 1'],
  ] as const) {
    it(`stays inside ${name}`, async () => {
      const el = mount({ width: 1000, detailHeight: 2000 });
      el.parentElement!.style.cssText = parent;
      el.style.cssText = host;
      await frames();
      expect(Math.round(el.getBoundingClientRect().height)).toBe(240);
      expect(Math.round(detailOf(el).getBoundingClientRect().height)).toBe(240);
    });
  }

  it('grows with its record on a page of the app shell', async () => {
    scroller.style.width = '1300px';
    scroller.innerHTML = `
      <u-sidebar-layout style="height: 500px">
        <div>
          <u-master-detail-layout detail-size="300px">
            <div style="height: 100px">list</div>
            <div slot="detail" style="height: 40px">record</div>
          </u-master-detail-layout>
        </div>
      </u-sidebar-layout>`;
    (scroller.firstElementChild as SidebarLayout).config = { type: 'sidebar', title: 'App', main: [] } as SidebarLayoutConfig;
    const el = scroller.querySelector('u-master-detail-layout') as MasterDetailLayout;
    await frames(6);
    (el.querySelector('[slot="detail"]') as HTMLElement).style.height = '300px';
    await frames();
    const pane = detailOf(el);
    expect(el.hasAttribute('overlay')).toBe(false);
    expect(Math.round(pane.getBoundingClientRect().height)).toBe(300);
    expect(pane.scrollHeight - pane.clientHeight).toBe(0);
  });

  it('stays inside a layout whose own max-height limits it', async () => {
    const { el, pane } = await load(1000, 2000, 'max-height: 240px');
    expect(Math.round(el.getBoundingClientRect().height)).toBe(240);
    expect(Math.round(pane.getBoundingClientRect().height)).toBe(240);
  });
});

describe('u-master-detail-layout — right-to-left', () => {
  it('covers the list in overlay mode in a right-to-left document too', async () => {
    scroller.dir = 'rtl';
    const el = mount({ width: 500, height: 400 });
    await frames();
    expect(el.hasAttribute('overlay')).toBe(true);
    const rect = detailOf(el).getBoundingClientRect();
    const host = el.getBoundingClientRect();
    expect([rect.left, rect.width].map(Math.round)).toEqual([host.left, host.width].map(Math.round));
  });
});

describe('u-master-detail-layout — container with a height (unchanged shape)', () => {
  it('fills the full height beside the list even when the record is short', async () => {
    const el = mount({ width: 1000, height: 400 });
    await frames();
    expect(Math.round(detailOf(el).getBoundingClientRect().height)).toBe(400);
  });

  it('keeps a tall record inside the layout, scrolling within the pane', async () => {
    const el = mount({ width: 1000, height: 400, detailHeight: 2000 });
    await frames();
    const pane = detailOf(el);
    expect(Math.round(pane.getBoundingClientRect().height)).toBe(400);
    const body = pane.querySelector<HTMLElement>('[part="detail-body"]')!;
    expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
  });

  it('covers the whole layout in overlay mode', async () => {
    const el = mount({ width: 500, height: 400 });
    await frames();
    expect(el.hasAttribute('overlay')).toBe(true);
    const rect = detailOf(el).getBoundingClientRect();
    const host = el.getBoundingClientRect();
    expect([rect.top, rect.left, rect.width, rect.height].map(Math.round))
      .toEqual([host.top, host.left, host.width, host.height].map(Math.round));
  });
});

/** What is painted at a viewport point (CSS pixels) — paint order, not hit-testing. */
async function paintedAt(x: number, y: number): Promise<[number, number, number]> {
  const shot = (await page.screenshot({ save: false, base64: true } as never)) as unknown as { base64: string } | string;
  const img = new Image();
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = `data:image/png;base64,${typeof shot === 'string' ? shot : shot.base64}`;
  });
  const scale = img.width / window.innerWidth;
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0);
  const [r, g, b] = ctx.getImageData(Math.round(x * scale), Math.round(y * scale), 1, 1).data;
  return [r, g, b];
}

describe('u-master-detail-layout — overlay paint order', () => {
  it('paints the covering detail over a positioned list header with its own z-index', async () => {
    scroller.style.width = '500px';
    scroller.innerHTML = `
      <div style="height: 400px">
        <u-master-detail-layout>
          <div style="height: 1500px">
            <div style="position: sticky; top: 0; z-index: 3; height: 60px; background: rgb(255, 0, 0)"></div>
          </div>
          <div slot="detail" style="height: 200px; background: rgb(0, 255, 0)"></div>
        </u-master-detail-layout>
      </div>`;
    const el = scroller.querySelector('u-master-detail-layout') as MasterDetailLayout;
    await frames();
    expect(el.hasAttribute('overlay')).toBe(true);
    const box = el.getBoundingClientRect();
    const [r, g, b] = await paintedAt(box.left + box.width / 2, box.top + 30);
    expect({ r: r > 200, g: g > 200, b: b < 60 }).toEqual({ r: false, g: true, b: true });
  });
});

/**
 * Below a page header and tabs the pane starts lower than it will stick — its height limit used to be the stuck one, so
 * the footer with the main action began below the fold.
 */
describe('u-master-detail-layout — below a header (the pane is not stuck yet)', () => {
  const below = (header: number, { width = 1000, list = 1500, detail = 2000, style = '' } = {}) => {
    scroller.style.width = `${width}px`;
    scroller.innerHTML = `<div class="header" style="height: ${header}px">header</div>
      <u-master-detail-layout detail-size="300px" style="height: auto; ${style}">
        <div style="height: ${list}px">list</div>
        <div slot="detail" style="height: ${detail}px">record</div>
        <div slot="detail-footer" style="height: 40px">actions</div>
      </u-master-detail-layout>`;
    return scroller.querySelector('u-master-detail-layout') as MasterDetailLayout;
  };
  const bottom = (el: Element) => Math.round(detailOf(el).getBoundingClientRect().bottom - scroller.getBoundingClientRect().top);

  for (const [name, width] of [['beside the list', 1000], ['over the list (narrow)', 420]] as const) {
    it(`${name}: the pane ends where the visible area ends — before, while and after scrolling`, async () => {
      const el = below(180, { width });
      await frames();
      expect(el.overlay).toBe(width === 420);
      expect(bottom(el)).toBe(500);
      scroller.scrollTop = 100;
      await frames();
      expect(bottom(el)).toBe(500);
      expect(Math.round(detailOf(el).getBoundingClientRect().height)).toBe(420);
      scroller.scrollTop = 600;
      await frames();
      expect(bottom(el)).toBe(500);
      expect(Math.round(detailOf(el).getBoundingClientRect().height)).toBe(500);
      scroller.scrollTop = 0;
      await frames();
      expect(bottom(el)).toBe(500);
    });
  }

  it('a header that grows after the layout is drawn moves the limit with it', async () => {
    const el = below(60);
    await frames();
    scroller.querySelector<HTMLElement>('.header')!.style.height = '150px';
    await frames();
    expect(bottom(el)).toBe(500);
  });

  it('so does a line that appears above it later, or goes away', async () => {
    const el = below(60);
    await frames();
    const alert = Object.assign(document.createElement('div'), { style: 'height: 70px' });
    el.before(alert);
    await frames();
    expect(bottom(el)).toBe(500);
    expect(Math.round(detailOf(el).getBoundingClientRect().height)).toBe(370);
    alert.remove();
    await frames();
    expect(Math.round(detailOf(el).getBoundingClientRect().height)).toBe(440);
  });

  it('starting near the end of the visible area it keeps a floor — 20rem, or --detail-min-height', async () => {
    const el = below(450);
    await frames();
    expect(Math.round(detailOf(el).getBoundingClientRect().height)).toBe(320);
    el.style.setProperty('--detail-min-height', '200px');
    await frames();
    expect(Math.round(detailOf(el).getBoundingClientRect().height)).toBe(200);
  });

  it('a short record is as tall as its content', async () => {
    const el = below(100, { detail: 80 });
    await frames();
    expect(Math.round(detailOf(el).getBoundingClientRect().height)).toBe(120);
  });

  it('works the same when the page itself scrolls', async () => {
    const el = below(180);
    scroller.style.height = 'auto';
    scroller.style.overflow = 'visible';
    // The scroll container is found when the layout connects.
    scroller.append(el);
    await frames();
    const end = () => Math.round(detailOf(el).getBoundingClientRect().bottom);
    expect(end()).toBe(document.documentElement.clientHeight);
    window.scrollTo(0, 90);
    await frames();
    expect(end()).toBe(document.documentElement.clientHeight);
    window.scrollTo(0, 0);
  });
});
