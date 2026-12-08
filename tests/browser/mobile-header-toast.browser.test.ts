import { describe, it, expect, afterEach } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { html } from 'lit';
import '@iyulab/components/styles/tokens.css';
import { app } from '../../src/App.js';
import type { SidebarLayout } from '../../src/layouts/SidebarLayout.js';

/** A toast at the default position stands below the mobile header, so the menu button can be pressed while it shows. */
const startPath = window.location.pathname + window.location.search;
const inset = () => document.documentElement.style.getPropertyValue('--u-viewport-inset-top');
const settle = (ms = 80) => new Promise((r) => setTimeout(r, ms));
const startSize = [window.innerWidth, window.innerHeight] as const;

let root: HTMLElement | undefined;
afterEach(async () => {
  app.unload();
  root?.remove();
  document.querySelectorAll('body > div').forEach((el) => { if (el.querySelector('u-alert')) el.remove(); });
  history.replaceState(null, '', startPath);
  await page.viewport(...startSize);
});

async function load(css: string): Promise<SidebarLayout> {
  root = document.createElement('div');
  root.style.cssText = css;
  document.body.appendChild(root);
  await app.load({
    root,
    routerMode: 'hash',
    initialLoad: false,
    layout: { type: 'sidebar', title: 'Orders', main: [{ type: 'link', label: 'stock', href: '/stock', icon: 'list' }] },
    routes: [
      { path: '/stock', render: () => html`<p>stock</p>` },
      { path: '/full', render: () => html`<p>full</p>`, metadata: { shell: 'hidden' } },
    ],
  } as Parameters<typeof app.load>[0]);
  await settle();
  return root.querySelector('u-sidebar-layout') as SidebarLayout;
}
const SCREEN = 'position:fixed;inset:0;';
const header = (el: SidebarLayout) => el.shadowRoot!.querySelector<HTMLElement>('.mobile-header')!;

describe('mobile header and toasts', () => {
  it('a toast stands below the header and the menu button opens the menu', async () => {
    const el = await load(SCREEN);
    await app.success('The order was saved and sent to the warehouse for picking', { duration: 0 });
    await settle(350);
    expect(document.querySelector('u-alert')!.getBoundingClientRect().top)
      .toBeGreaterThanOrEqual(header(el).getBoundingClientRect().bottom);
    const button = header(el).querySelector<HTMLElement>('.toggler')!;
    const r = button.getBoundingClientRect();
    expect(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)).toBe(el);
    await userEvent.click(button);
    await settle();
    expect(el.state).toBe('mobile-open');
  });

  it('the height is taken back when the header is gone: a full-screen route, a wide screen, then unload', async () => {
    const el = await load(SCREEN);
    expect(inset()).toBe(`${header(el).getBoundingClientRect().height}px`);
    app.navigate('/full');
    await settle(150);
    expect(inset()).toBe('');
    app.navigate('/stock');
    await settle(150);
    expect(inset()).not.toBe('');
    await page.viewport(1280, 800);
    await settle(300);
    expect(inset()).toBe('');
    await page.viewport(...startSize);
    await settle(300);
    expect(inset()).not.toBe('');
    app.unload();
    expect(inset()).toBe('');
  });

  it('a shell that does not reach the top of the screen says nothing', async () => {
    const el = await load('position:fixed;inset:100px 0 0 0;');
    expect(header(el).getBoundingClientRect().height).toBeGreaterThan(0);
    expect(inset()).toBe('');
  });
});
