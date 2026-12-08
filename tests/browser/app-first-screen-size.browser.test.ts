import { describe, it, expect, afterEach } from 'vitest';
import { app } from '../../src/App.js';
import type { SidebarLayout } from '../../src/layouts/SidebarLayout.js';

/**
 * `app.load()` knows the screen size before it draws the layout. Read after it, every wait in between (loading the command
 * palette) can paint the wide menu over the page of a phone. What counts is the first render — the last one is right either way.
 */
const startPath = window.location.pathname + window.location.search;
let root: HTMLElement | undefined;
afterEach(() => {
  app.unload();
  root?.remove();
  history.replaceState(null, '', startPath);
});

/** The state the layout has at its first render, and every state the sidebar is drawn in during `load()`. */
async function statesDuringLoad(width: number): Promise<string[]> {
  root = document.createElement('div');
  root.style.cssText = `width:${width}px;height:600px;`;
  document.body.appendChild(root);
  const states: string[] = [];
  const first = new Promise<void>((resolve) => {
    const added = new MutationObserver(() => {
      const layout = root!.querySelector('u-sidebar-layout') as SidebarLayout | null;
      if (!layout) return;
      added.disconnect();
      void layout.updateComplete.then(() => {
        const aside = layout.shadowRoot!.querySelector('aside.sidebar')!;
        states.push(aside.getAttribute('state')!);
        new MutationObserver(() => states.push(aside.getAttribute('state')!)).observe(aside, { attributeFilter: ['state'] });
        resolve();
      });
    });
    added.observe(root!, { childList: true });
  });
  await app.load({
    root,
    routerMode: 'hash',
    initialLoad: false,
    layout: { type: 'sidebar', main: [{ type: 'link', label: 'Orders', href: '/orders' }] },
    routes: [{ path: '/orders', render: () => 'orders' }],
    commands: {},
  } as Parameters<typeof app.load>[0]);
  await first;
  await new Promise((r) => setTimeout(r, 80));
  return states;
}

describe('app.load() — the first drawing has the size of the screen', () => {
  it('on a phone the sidebar is never drawn wide', async () => {
    expect(await statesDuringLoad(390)).toEqual(['mobile']);
  });
  it('between the breakpoints it is slim from the start', async () => {
    expect(await statesDuringLoad(800)).toEqual(['slim']);
  });
  it('on a wide screen it is open', async () => {
    expect(await statesDuringLoad(1200)).toEqual(['default']);
  });
});
