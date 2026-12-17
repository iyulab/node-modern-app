import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import '@iyulab/components/styles/tokens.css';
import '../../src/layouts/SidebarLayout.js';
import type { SidebarLayout } from '../../src/layouts/SidebarLayout.js';

/** The user collapses the sidebar once and finds it collapsed after a reload — from the first picture on. */
const KEY = 'sb-test-sidebar';
const store = { type: 'localStorage', prefix: 'sb-test-' } as const;
let el: SidebarLayout;

beforeEach(() => localStorage.removeItem(KEY));
afterEach(() => { el?.remove(); localStorage.removeItem(KEY); });

const resize = (size: 'small' | 'medium' | 'large') =>
  window.dispatchEvent(new CustomEvent('screen-resize', { detail: { size } }));
const frame = () => new Promise((r) => requestAnimationFrame(r));

/** Stands a new shell up the way a page load does, and returns once the first frame is about to be drawn. */
async function open(extra: Partial<NonNullable<SidebarLayout['config']>> = {}, size: 'small' | 'medium' | 'large' = 'large') {
  el?.remove();
  el = document.createElement('u-sidebar-layout') as SidebarLayout;
  el.config = { type: 'sidebar', title: 'App', main: [{ type: 'link', label: 'Home', href: '/' }], ...extra } as SidebarLayout['config'];
  document.body.appendChild(el);
  resize(size);
  await frame();
}
async function toggle() {
  el.shadowRoot!.querySelector<HTMLElement>('.sidebar-header u-button')!.click();
  await el.updateComplete;
}

describe('SidebarLayout — store', () => {
  it('🔴the collapsed choice is there after a reload, on the first frame and without moving', async () => {
    await open({ store });
    expect(el.state).toBe('default');
    await toggle();
    expect(el.state).toBe('slim');
    await open({ store });
    const sidebar = el.shadowRoot!.querySelector('.sidebar')!;
    expect(sidebar.getAttribute('state')).toBe('slim');
    expect(sidebar.getAnimations()).toEqual([]);
  });

  it('expanding again is kept too', async () => {
    localStorage.setItem(KEY, 'slim');
    await open({ store });
    await toggle();
    await open({ store });
    expect(el.state).toBe('default');
  });

  it('without store nothing is written and a reload opens it expanded', async () => {
    const before = localStorage.length;
    await open();
    await toggle();
    expect(localStorage.length).toBe(before);
    await open();
    expect(el.state).toBe('default');
  });

  it('a state the width decides is not kept, and the choice waits for the wide screen', async () => {
    await open({ store }, 'medium');
    await toggle();
    expect(el.state).toBe('modal');
    expect(localStorage.getItem(KEY)).toBeNull();
    localStorage.setItem(KEY, 'slim');
    await open({ store }, 'small');
    expect(el.state).toBe('mobile');
    resize('large');
    await el.updateComplete;
    expect(el.state).toBe('slim');
  });

  it('narrowing and widening the window brings the choice back, with or without store', async () => {
    await open();
    await toggle();
    resize('medium');
    resize('large');
    expect(el.state).toBe('slim');
  });

  it('slim: false ignores a kept choice, and an unknown value reads as no choice', async () => {
    localStorage.setItem(KEY, 'slim');
    await open({ store, slim: false });
    expect(el.state).toBe('default');
    localStorage.setItem(KEY, 'wide');
    await open({ store });
    expect(el.state).toBe('default');
  });
});
