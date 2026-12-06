import { describe, it, expect, afterEach } from 'vitest';
import '@iyulab/components/styles/tokens.css';
import '../../src/layouts/SidebarLayout.js';
import type { SidebarLayout } from '../../src/layouts/SidebarLayout.js';

/**
 * The first screen size the shell learns is where it starts, not a change to show. A phone that opened the app saw the
 * desktop sidebar slide up and shrink away on the first frame (`default` → `mobile` animated like a toggle). Later
 * changes — a toggle, a resize across a breakpoint — still move.
 */
let el: SidebarLayout;
afterEach(() => el?.remove());

const resize = (size: 'small' | 'medium' | 'large') =>
  window.dispatchEvent(new CustomEvent('screen-resize', { detail: { size } }));

async function mount(): Promise<HTMLElement> {
  el = document.createElement('u-sidebar-layout') as SidebarLayout;
  el.config = { type: 'sidebar', title: 'App', main: [{ type: 'link', label: 'Home', href: '/' }] } as SidebarLayout['config'];
  document.body.appendChild(el);
  await el.updateComplete;
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  return el.shadowRoot!.querySelector('.sidebar') as HTMLElement;
}

describe('SidebarLayout — the first screen size is not animated', () => {
  it('🔴default → mobile on the first reading lands at once', async () => {
    const sidebar = await mount();
    resize('small');
    await el.updateComplete;
    expect(el.state).toBe('mobile');
    expect(sidebar.getAnimations().map((a) => (a as CSSTransition).transitionProperty)).toEqual([]);
  });

  it('a later change still moves', async () => {
    const sidebar = await mount();
    resize('small');
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 120));
    resize('large');
    await el.updateComplete;
    await new Promise((r) => requestAnimationFrame(r));
    expect(sidebar.getAnimations().length).toBeGreaterThan(0);
  });
});
