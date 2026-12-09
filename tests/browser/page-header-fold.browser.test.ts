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
