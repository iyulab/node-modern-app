import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import { html } from 'lit';
import '@iyulab/components/styles/tokens.css';
import { app } from '../../src/App.js';
import type { SidebarLayout } from '../../src/layouts/SidebarLayout.js';

/** A toast at the bottom of a phone stands above the bottom bar, so every place in the bar can still be pressed. */
const startPath = window.location.pathname + window.location.search;
const INSET = '--u-viewport-inset-bottom';
const inset = () => document.documentElement.style.getPropertyValue(INSET);
const settle = (ms = 80) => new Promise((r) => setTimeout(r, ms));

let root: HTMLElement | undefined;
afterEach(() => {
  app.unload();
  root?.remove();
  document.querySelectorAll('body > div').forEach((el) => { if (el.querySelector('u-alert')) el.remove(); });
  history.replaceState(null, '', startPath);
});

async function load(css: string, layout: Record<string, unknown> = {}): Promise<SidebarLayout> {
  root = document.createElement('div');
  root.style.cssText = css;
  document.body.appendChild(root);
  await app.load({
    root,
    routerMode: 'hash',
    initialLoad: false,
    layout: {
      type: 'sidebar',
      mobileBar: true,
      main: ['orders', 'stock', 'people', 'prices', 'reports'].map((name) => ({ type: 'link', label: name, href: `/${name}`, icon: 'list' })),
      ...layout,
    },
    routes: [
      { path: '/stock', render: () => html`<p>stock</p>` },
      { path: '/full', render: () => html`<p>full</p>`, metadata: { shell: 'hidden' } },
    ],
  } as Parameters<typeof app.load>[0]);
  await settle();
  return root.querySelector('u-sidebar-layout') as SidebarLayout;
}
const SCREEN = 'position:fixed;inset:0;';
const bar = (el: SidebarLayout) => el.shadowRoot!.querySelector<HTMLElement>('.mobile-bar')!;

describe('bottom bar and toasts', () => {
  it('a long toast stands above the bar and a link under it can be pressed', async () => {
    const el = await load(SCREEN);
    await app.success('The order was saved and sent to the warehouse for picking', { position: 'bottom-center', duration: 0 });
    await settle(350);
    const top = bar(el).getBoundingClientRect().top;
    expect(document.querySelector('u-alert')!.getBoundingClientRect().bottom).toBeLessThanOrEqual(top);
    for (const cell of bar(el).children) {
      const r = cell.getBoundingClientRect();
      expect(document.elementFromPoint(r.left + r.width / 2, r.top + 4)).toBe(el);
    }
    await userEvent.click(bar(el).children[1]);
    await settle();
    expect(location.hash).toContain('/stock');
  });

  it('the height is taken back when the bar is gone: a full-screen route, then unload', async () => {
    const el = await load(SCREEN);
    await expect.poll(inset).toBe(`${bar(el).getBoundingClientRect().height}px`);
    app.navigate('/full');
    await settle(150);
    expect(inset()).toBe('');
    app.navigate('/stock');
    await settle(150);
    expect(inset()).not.toBe('');
    app.unload();
    expect(inset()).toBe('');
  });

  it('the height is said again when the shell is moved in the page', async () => {
    const el = await load(SCREEN);
    app.navigate('/stock');
    await settle(500);
    const said = inset();
    expect(said).not.toBe('');
    const parent = el.parentElement!;
    el.remove();
    expect(inset()).toBe('');
    parent.appendChild(el);
    await settle(150);
    expect(inset()).toBe(said);
  });

  it('nothing is said without a bar, or by a shell that does not reach the bottom of the screen', async () => {
    await load(SCREEN, { mobileBar: false });
    expect(inset()).toBe('');
    app.unload();
    root!.remove();
    const el = await load('position:fixed;inset:0 0 auto 0;height:500px;');
    expect(bar(el)).not.toBeNull();
    expect(inset()).toBe('');
  });
});
