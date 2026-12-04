import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@iyulab/components/styles/tokens.css';
import '@iyulab/components/dist/components/button/UButton.js';
import '@iyulab/components/dist/components/popover/UPopover.js';
import '../../src/layouts/SidebarLayout.js';
import type { SidebarLayout } from '../../src/layouts/SidebarLayout.js';
import type { SidebarLayoutConfig } from '../../src/layouts/SidebarLayout.types.js';

/** `slot="mobile-actions"` — 휴대폰 머리 줄의 앱 동작. 제목 뒤 · 메뉴 단추 앞에 서고, 비면 머리 줄이 종전과 같다. */
let host: HTMLDivElement;
beforeEach(() => {
  host = document.createElement('div');
  host.style.cssText = 'width:360px;height:640px;position:relative;';
  document.body.appendChild(host);
});
afterEach(() => host.remove());

const link = (label: string) => ({ type: 'link' as const, label, href: `/${label.toLowerCase()}`, icon: 'list', lib: 'internal' });
const MENU = ['Home', 'Orders', 'Stock', 'Prices', 'Customers', 'Reports'].map(link);

async function mount(actions: number, config: Partial<SidebarLayoutConfig> = {}, state: SidebarLayout['state'] = 'mobile'): Promise<SidebarLayout> {
  const el = document.createElement('u-sidebar-layout') as SidebarLayout;
  el.config = { type: 'sidebar', title: 'App', main: MENU, ...config };
  el.state = state;
  for (let i = 0; i < actions; i++) el.append(action(`a${i}`));
  host.appendChild(el);
  window.dispatchEvent(new CustomEvent('screen-resize', { detail: { size: state.startsWith('mobile') ? 'small' : 'large' } }));
  await settle(el);
  return el;
}
function action(id: string) {
  const button = document.createElement('u-button');
  button.slot = 'mobile-actions';
  button.id = id;
  button.setAttribute('appearance', 'plain');
  button.setAttribute('aria-label', id);
  button.innerHTML = '<span style="display:block;width:20px;height:20px"></span>';
  return button;
}
const settle = async (el: SidebarLayout) => {
  await el.updateComplete;
  await new Promise((r) => setTimeout(r, 80));
};
const $ = (el: SidebarLayout, sel: string) => el.shadowRoot!.querySelector<HTMLElement>(sel)!;
const box = (el: Element) => el.getBoundingClientRect();

describe('SidebarLayout — 모바일 머리 줄의 앱 동작', () => {
  it('제목 뒤, 메뉴 단추 앞에 한 줄로 선다', async () => {
    const el = await mount(2);
    const [title, a0, a1, toggler] = [$(el, '.mobile-header .title'), el.querySelector('#a0')!, el.querySelector('#a1')!, $(el, '.mobile-header .toggler')].map(box);
    expect(title.right).toBeLessThanOrEqual(a0.left);
    expect(a0.right).toBeLessThanOrEqual(a1.left);
    expect(a1.right).toBeLessThanOrEqual(toggler.left);
    expect(Math.abs((a0.top + a0.bottom) / 2 - (toggler.top + toggler.bottom) / 2)).toBeLessThanOrEqual(1);
  });

  it('하단 막대가 메뉴 단추를 가져가면 동작이 머리 줄의 끝이다', async () => {
    const el = await mount(2, { mobileBar: true });
    const header = $(el, '.mobile-header');
    expect(header.querySelector('.toggler')).toBeNull();
    expect(Math.round(box(header).right - box(el.querySelector('#a1')!).right)).toBe(parseInt(getComputedStyle(header).paddingRight));
  });

  it('비어 있으면 자리도 간격도 없다 — 넣고 빼면 따라간다', async () => {
    const el = await mount(0);
    const header = $(el, '.mobile-header');
    const gap = box($(el, '.mobile-header .toggler')).left - box($(el, '.mobile-header .title')).right;
    expect(Math.round(gap)).toBe(parseInt(getComputedStyle(header).columnGap));
    const height = box(header).height;
    const button = action('late');
    el.append(button);
    await settle(el);
    expect(box(button).width).toBeGreaterThan(0);
    expect(box(header).height).toBe(height);
    button.remove();
    await settle(el);
    expect(box($(el, '.mobile-header .toggler')).left - box($(el, '.mobile-header .title')).right).toBe(gap);
  });

  it('320px · 동작 넷 · 긴 제목에서 넘치거나 잘리지 않는다', async () => {
    host.style.width = '320px';
    const el = await mount(4, { title: 'Purchasing and inventory management' });
    const header = $(el, '.mobile-header');
    expect(header.scrollWidth).toBeLessThanOrEqual(header.clientWidth);
    const title = $(el, '.mobile-header .title');
    expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth);
    expect(box(title).width).toBeGreaterThanOrEqual(4 * parseFloat(getComputedStyle(title).fontSize) - 1);
    expect(box($(el, '.mobile-header .toggler')).right).toBeLessThanOrEqual(box(header).right);
  });

  it('동작에서 연 팝오버가 본문과 열린 메뉴 패널 위에서 눌린다', async () => {
    const el = await mount(1, {}, 'mobile-open');
    const popover = document.createElement('u-popover');
    popover.slot = 'mobile-actions';
    popover.setAttribute('for', '#a0');
    popover.setAttribute('placement', 'bottom-end');
    popover.innerHTML = '<div id="pop" style="width:160px;height:120px"></div>';
    el.append(popover);
    await settle(el);
    const closed = box($(el, '.mobile-header')).height;
    await userEvent.click(el.querySelector('#a0')!);
    await new Promise((r) => setTimeout(r, 450));
    expect(box($(el, '.mobile-header')).height).toBe(closed);
    const pop = box(popover.querySelector('#pop')!);
    expect(pop.left).toBeGreaterThanOrEqual(box(el).left);
    expect(pop.right).toBeLessThanOrEqual(box(el).right);
    expect(pop.bottom).toBeGreaterThan(box($(el, '.sidebar')).top + 40);
    expect(document.elementFromPoint(pop.left + 20, pop.bottom - 10)!.id).toBe('pop');
  });

  it('넓은 폭에서는 보이지 않고 Tab 도 서지 않는다', async () => {
    host.style.width = '1000px';
    const el = await mount(1, {}, 'default');
    const button = el.querySelector<HTMLElement>('#a0')!;
    expect(button.checkVisibility()).toBe(false);
    const before = document.createElement('button');
    host.prepend(before);
    before.focus();
    for (let i = 0; i < 14; i++) {
      await userEvent.tab();
      expect(document.activeElement).not.toBe(button);
    }
  });
});
