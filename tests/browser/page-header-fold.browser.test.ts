import { describe, it, expect, afterEach } from 'vitest';
import '@iyulab/components/styles/tokens.css';
import '../../src/components/PageHeader.js';
import type { PageHeader } from '../../src/components/PageHeader.js';

/**
 * `--page-header-fold` — the own width below which the actions drop under the title.
 *
 * The default (640px) is unchanged: in a narrow header the action sits on a row of its own, at the start.
 * A smaller value keeps it on the title's row, at the end, down to that width — below it the action drops as before.
 */

afterEach(() => { document.body.innerHTML = ''; });

async function mount(width: number, style = ''): Promise<{ title: DOMRect; action: DOMRect; host: DOMRect }> {
  document.body.innerHTML = `<div style="inline-size: ${width}px"><u-page-header title="Orders" style="${style}"><button slot="actions">New order</button></u-page-header></div>`;
  const el = document.querySelector('u-page-header') as PageHeader;
  await el.updateComplete;
  await new Promise((r) => setTimeout(r, 80));
  return {
    title: el.shadowRoot!.querySelector('h1')!.getBoundingClientRect(),
    action: el.querySelector('button')!.getBoundingClientRect(),
    host: el.getBoundingClientRect(),
  };
}

describe('u-page-header — where the actions fold', () => {
  it('by default a narrow header puts the action under the title, at the start', async () => {
    const { title, action, host } = await mount(360);
    expect(action.top).toBeGreaterThanOrEqual(title.bottom - 1);
    expect(Math.round(action.left)).toBe(Math.round(host.left));
  });

  it('--page-header-fold: 300px keeps the action on the title row, at the end', async () => {
    const { title, action, host } = await mount(360, '--page-header-fold: 300px');
    expect(action.top).toBeLessThan(title.bottom);
    expect(action.bottom).toBeGreaterThan(title.top);
    expect(Math.round(action.right)).toBe(Math.round(host.right));
  });

  it('a wide header is the same either way', async () => {
    const a = await mount(900);
    const b = await mount(900, '--page-header-fold: 300px');
    expect(Math.round(b.action.left)).toBe(Math.round(a.action.left));
    expect(Math.round(b.action.top)).toBe(Math.round(a.action.top));
  });

  it('below the given width the action drops as before', async () => {
    document.body.innerHTML = `<div style="inline-size: 240px"><u-page-header title="Orders received this season" style="--page-header-fold: 300px"><button slot="actions">New</button></u-page-header></div>`;
    const el = document.querySelector('u-page-header') as PageHeader;
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 80));
    expect(el.querySelector('button')!.getBoundingClientRect().top).toBeGreaterThanOrEqual(el.shadowRoot!.querySelector('h1')!.getBoundingClientRect().bottom - 1);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  });
});

describe('u-page-header — where the back link stands', () => {
  async function parts(width: number, style = '') {
    document.body.innerHTML = `<div style="inline-size: ${width}px"><u-page-header back="/orders" back-label="Orders" eyebrow="Sales" title="Order 2026-0629" subtitle="Received on 24 February" style="${style}"><button slot="actions">Edit</button></u-page-header></div>`;
    const el = document.querySelector('u-page-header') as PageHeader;
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 80));
    const rect = (sel: string) => el.shadowRoot!.querySelector(sel)!.getBoundingClientRect();
    return { back: rect('.back'), eyebrow: rect('.eyebrow'), heading: rect('.heading'), host: el.getBoundingClientRect() };
  }

  it('in a narrow header on its own line above the eyebrow and the title, which take the whole width', async () => {
    const { back, eyebrow, heading, host } = await parts(360);
    expect(back.bottom).toBeLessThanOrEqual(eyebrow.top);
    expect([Math.round(back.left), Math.round(heading.left), Math.round(heading.width)]).toEqual([Math.round(host.left), Math.round(host.left), 360]);
    // 누르는 면은 글만큼이다 — 줄의 빈 곳을 눌러 화면을 떠나지 않는다.
    expect(back.width).toBeLessThan(120);
  });

  it('beside the title in a wide header, and down to --page-header-fold', async () => {
    for (const { back, heading } of [await parts(900), await parts(360, '--page-header-fold: 300px')]) {
      expect(heading.left).toBeGreaterThan(back.right);
      expect(Math.abs((back.top + back.bottom) / 2 - (heading.top + heading.bottom) / 2)).toBeLessThanOrEqual(1);
    }
  });
});
