import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import '@iyulab/components/styles/tokens.css';
import '../../src/layouts/SidebarLayout.js';
import type { SidebarLayout } from '../../src/layouts/SidebarLayout.js';

/**
 * A sidebar group remembers how the user folded it, and on the icon rail it offers all of its links.
 * The location is made with hash mode — changing the path of the test frame would lose the runner's document.
 */
const PREFIX = 'sg-test-';
const KEY = `${PREFIX}sidebar-groups`;
const store = { type: 'localStorage', prefix: PREFIX } as const;
const start = window.location.href;
const startState = window.history.state;
let el: SidebarLayout;

function clear() {
  for (const key of Object.keys(localStorage)) if (key.startsWith(PREFIX)) localStorage.removeItem(key);
}
beforeEach(clear);
afterEach(async () => {
  el?.remove();
  clear();
  window.history.replaceState(startState, '', start);
  await page.viewport(414, 896);
});

type Group = HTMLElement & { collapsed: boolean; updateComplete: Promise<unknown> };

async function open(at = '/', extra: Partial<NonNullable<SidebarLayout['config']>> = {}, size = 'large') {
  el?.remove();
  window.history.replaceState({ mode: 'hash', basepath: '/' }, '', `#${at}`);
  el = document.createElement('u-sidebar-layout') as SidebarLayout;
  el.style.height = '600px';
  el.config = {
    type: 'sidebar', title: 'App', store,
    main: [
      { type: 'link', icon: 'house', label: 'Home', href: '/' },
      { type: 'group', key: 'work', label: 'Work', icon: 'folder', items: [
        { type: 'link', label: 'Orders', href: '/orders' },
        { type: 'link', label: 'Routes', href: '/routes', count: 3 },
      ] },
      { type: 'group', label: 'Admin', icon: 'gear', items: [{ type: 'link', label: 'Users', href: '/users' }] },
    ],
    ...extra,
  } as SidebarLayout['config'];
  document.body.appendChild(el);
  window.dispatchEvent(new CustomEvent('screen-resize', { detail: { size } }));
  await el.updateComplete;
  await new Promise((r) => requestAnimationFrame(r));
}
const group = (label: string) => [...el.shadowRoot!.querySelectorAll('u-sidebar-group')]
  .find((g) => (g as unknown as { label: string }).label === label) as Group;
const header = (label: string) => group(label).shadowRoot!.querySelector<HTMLButtonElement>('button')!;
const popover = () => el.shadowRoot!.querySelector<HTMLElement & { open: boolean }>('u-popover[open]');
const anchorOf = (label: string) => [...el.shadowRoot!.querySelectorAll('u-sidebar-link')]
  .find((l) => (l as unknown as { label: string }).label === label)!
  .shadowRoot!.querySelector('u-link')!.shadowRoot!.querySelector('a')!;
function focused() {
  let a = document.activeElement;
  while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement;
  return a;
}
async function fold(label: string) {
  header(label).click();
  await group(label).updateComplete;
  await el.updateComplete;
}

describe('SidebarLayout — a group keeps its folding', () => {
  it('a group the user opened is open after a reload, on the first frame', async () => {
    await open('/', { store });
    expect(group('Work').collapsed).toBe(true);
    await fold('Work');
    await expect.poll(() => localStorage.getItem(KEY)).toBe('{"work":false}');
    await open();
    expect(group('Work').collapsed).toBe(false);
  });

  it('the kept state wins over the configured one, also with slim: false', async () => {
    localStorage.setItem(KEY, '{"work":true,"gone":false}');
    const main = [{ type: 'group', key: 'work', label: 'Work', icon: 'folder', collapsed: false, items: [{ type: 'link', label: 'Orders', href: '/orders' }] }];
    await open('/', { slim: false, main } as never);
    expect(group('Work').collapsed).toBe(true);
    await fold('Work');
    // A group that is not in this menu (a permission) keeps what was written for it.
    await expect.poll(() => JSON.parse(localStorage.getItem(KEY)!)).toEqual({ work: false, gone: false });
  });

  it('a group that opened by itself for the current screen is not recorded', async () => {
    await open('/orders');
    expect(group('Work').collapsed).toBe(false);
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('a kept fold does not hide the current screen, and holds again once it is left', async () => {
    localStorage.setItem(KEY, '{"work":true}');
    const main = [{ type: 'group', key: 'work', label: 'Work', icon: 'folder', collapsed: false, items: [{ type: 'link', label: 'Orders', href: '/orders' }] }];
    await open('/orders', { main } as never);
    expect(group('Work').collapsed).toBe(false);
    window.dispatchEvent(Object.assign(new Event('route-begin'), { context: { path: '/' } }));
    await el.updateComplete;
    await group('Work').updateComplete;
    expect(group('Work').collapsed).toBe(true);
  });

  it('a kept «open» stays open when the current screen leaves the group', async () => {
    localStorage.setItem(KEY, '{"work":false}');
    await open('/orders');
    window.dispatchEvent(Object.assign(new Event('route-begin'), { context: { path: '/' } }));
    await el.updateComplete;
    await group('Work').updateComplete;
    expect(group('Work').collapsed).toBe(false);
  });

  it('without a key or without store nothing is written; an unreadable value reads as none', async () => {
    await open();
    await fold('Admin');
    await open('/', { store: false });
    await fold('Work');
    expect(localStorage.getItem(KEY)).toBeNull();
    localStorage.setItem(KEY, '[broken');
    await open();
    expect(group('Work').collapsed).toBe(true);
  });

  it('the links of a folded group do not take the focus', async () => {
    await open();
    await expect.poll(() => getComputedStyle(anchorOf('Orders')).visibility).toBe('hidden');
    anchorOf('Orders').focus();
    expect(focused()).not.toBe(anchorOf('Orders'));
  });
});

describe('SidebarLayout — a group on the icon rail', () => {
  beforeEach(async () => { await page.viewport(1000, 700); });

  it('pressing the icon lists every link beside the rail and goes nowhere', async () => {
    await open('/', {}, 'medium');
    expect(el.state).toBe('slim');
    expect(header('Work').getAttribute('aria-expanded')).toBe('false');
    await userEvent.click(header('Work'));
    await expect.poll(() => popover()).not.toBeNull();
    expect(location.hash).toBe('#/');
    expect(header('Work').getAttribute('aria-expanded')).toBe('true');
    const list = popover()!.querySelector('.group-list')!;
    expect(list.querySelector('.group-list-title')!.textContent).toBe('Work');
    expect(list.querySelectorAll('u-sidebar-link').length).toBe(2);
    await expect.poll(() => focused()).toBe(anchorOf('Orders'));
    const box = list.getBoundingClientRect();
    expect(box.left).toBeGreaterThanOrEqual(el.shadowRoot!.querySelector('.sidebar')!.getBoundingClientRect().right - 8);
    const link = anchorOf('Routes').getBoundingClientRect();
    expect(el.shadowRoot!.elementFromPoint(link.left + link.width / 2, link.top + link.height / 2)?.localName).toBe('u-sidebar-link');
  });

  it('starts at the current screen; Escape closes and gives the focus back to the icon', async () => {
    await open('/routes', {}, 'medium');
    header('Work').focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => focused()).toBe(anchorOf('Routes'));
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => popover()).toBeNull();
    expect(focused()).toBe(header('Work'));
  });

  it('closes when a link is followed, and when the focus leaves it', async () => {
    await open('/orders', {}, 'medium');
    await userEvent.click(header('Work'));
    await expect.poll(() => focused()).toBe(anchorOf('Orders'));
    await userEvent.click(anchorOf('Orders'));
    await expect.poll(() => popover()).toBeNull();
    await userEvent.click(header('Work'));
    await expect.poll(() => focused()).toBe(anchorOf('Orders'));
    header('Admin').focus();
    await expect.poll(() => popover()).toBeNull();
    expect(focused()).toBe(header('Admin'));
  });

  it('the icon closes an open list too', async () => {
    await open('/', {}, 'medium');
    await userEvent.click(header('Work'));
    await expect.poll(() => focused()).toBe(anchorOf('Orders'));
    await userEvent.click(header('Work'));
    await expect.poll(() => popover()).toBeNull();
    await new Promise((r) => setTimeout(r, 300));
    expect(popover()).toBeNull();
  });

  it('a long list scrolls inside the window', async () => {
    const items = Array.from({ length: 40 }, (_, i) => ({ type: 'link', label: `Screen ${i}`, href: `/s${i}` }));
    await open('/', { main: [{ type: 'group', label: 'Work', icon: 'folder', items }] } as never, 'medium');
    await userEvent.click(header('Work'));
    await expect.poll(() => focused()).toBe(anchorOf('Screen 0'));
    await expect.poll(() => {
      const box = popover()!.querySelector('.group-list')!.getBoundingClientRect();
      return box.top >= 0 && box.bottom <= window.innerHeight;
    }).toBe(true);
  });
});
