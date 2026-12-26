import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@iyulab/components/styles/tokens.css';
import '../../src/layouts/SidebarLayout.js';
import type { SidebarLayout } from '../../src/layouts/SidebarLayout.js';
import type { SidebarLayoutConfig } from '../../src/layouts/SidebarLayout.types.js';

/** 휴대폰 폭의 하단 막대 — `mobileBar: true` 로 켜고, 흐름 안에 서고, 메뉴 패널이 머리 줄과 막대 사이에 열린다. */
let host: HTMLDivElement;
beforeEach(() => {
  host = document.createElement('div');
  host.style.cssText = 'width:360px;height:640px;position:relative;';
  document.body.appendChild(host);
});
afterEach(() => host.remove());

const link = (label: string, extra = {}) => ({ type: 'link' as const, label, href: `/${label.toLowerCase()}`, icon: 'list', lib: 'internal', ...extra });
const MENU = [link('Home'), link('Orders', { count: 12 }), link('Approvals', { count: 3, countTone: 'negative' }), link('Stock'), link('Customers'), link('Prices')];

async function mount(config: Partial<SidebarLayoutConfig> = {}, state: SidebarLayout['state'] = 'mobile'): Promise<SidebarLayout> {
  const el = document.createElement('u-sidebar-layout') as SidebarLayout;
  el.config = { type: 'sidebar', title: 'App', mobileBar: true, main: MENU, ...config };
  el.state = state;
  host.appendChild(el);
  // 셸이 먼저 자기 화면 크기를 안다 — 조립한 앱에서는 ScreenObserver 가 보낸다.
  window.dispatchEvent(new CustomEvent('screen-resize', { detail: { size: state.startsWith('mobile') ? 'small' : 'large' } }));
  await el.updateComplete;
  await new Promise((r) => setTimeout(r, 60));
  return el;
}
const $ = (el: SidebarLayout, sel: string) => el.shadowRoot!.querySelector<HTMLElement>(sel);
const cells = (el: SidebarLayout) => [...el.shadowRoot!.querySelectorAll<HTMLElement>('.bar-link')];
const slid = () => new Promise((r) => setTimeout(r, 450));

describe('SidebarLayout — 하단 막대', () => {
  it('고른 링크가 없으면 앞의 링크 넷 + 메뉴, 머리 줄의 메뉴 단추는 없다', async () => {
    const el = await mount();
    expect(cells(el).map((c) => c.querySelector('.bar-label')!.textContent!.trim())).toEqual(['Home', 'Orders', 'Approvals', 'Stock']);
    expect($(el, '.bar-menu')!.textContent!.trim()).toBe('Menu');
    expect($(el, '.mobile-header .toggler')).toBeNull();
    const nav = $(el, '.mobile-bar')!.getBoundingClientRect();
    expect(Math.abs(nav.bottom - el.getBoundingClientRect().bottom)).toBeLessThanOrEqual(1);
    expect(nav.width).toBe(360);
    // 칸은 이름 길이와 무관하게 같은 폭이다
    const widths = [...cells(el), $(el, '.bar-menu')!].map((c) => Math.round(c.getBoundingClientRect().width));
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1);
  });

  it('머리 줄과 막대가 저마다 랜드마크다 — 화면의 어느 부분도 랜드마크 밖에 있지 않다', async () => {
    const el = await mount();
    expect($(el, '.mobile-header')!.localName).toBe('header');
    expect($(el, '.mobile-header')!.closest('main, section, article, aside, nav')).toBeNull();
    expect($(el, '.mobile-bar')!.localName).toBe('nav');
    expect($(el, '.mobile-bar')!.getAttribute('aria-label')).toBe('Shortcuts');
  });

  it('본문을 덮지 않는다 — 끝까지 굴리면 마지막 줄이 막대 위에 보인다', async () => {
    const el = await mount();
    const page = document.createElement('div');
    page.innerHTML = '<div style="height:2000px"></div><p id="last" style="margin:0">last</p>';
    el.appendChild(page);
    await new Promise((r) => setTimeout(r, 60));
    el.mainElement!.scrollTop = el.mainElement!.scrollHeight;
    const last = page.querySelector('#last')!.getBoundingClientRect();
    expect(last.bottom).toBeLessThanOrEqual($(el, '.mobile-bar')!.getBoundingClientRect().top);
    expect(document.elementFromPoint(last.left + 2, last.top + 2)!.id).toBe('last');
  });

  it('메뉴를 누르면 패널이 머리 줄과 막대 사이에 열리고, 다시 누르면 닫힌다', async () => {
    const el = await mount();
    const menu = $(el, '.bar-menu')!;
    await userEvent.click(menu);
    await slid();
    expect(el.state).toBe('mobile-open');
    expect(menu.getAttribute('aria-expanded')).toBe('true');
    const panel = $(el, '.sidebar')!.getBoundingClientRect();
    expect(Math.abs(panel.top - $(el, '.mobile-header')!.getBoundingClientRect().bottom)).toBeLessThanOrEqual(1);
    expect(Math.abs(panel.bottom - $(el, '.mobile-bar')!.getBoundingClientRect().top)).toBeLessThanOrEqual(1);
    await userEvent.click(menu);
    expect(el.state).toBe('mobile');
    expect(menu.getAttribute('aria-expanded')).toBe('false');
  });

  it('닫힌 패널의 항목에는 Tab 이 서지 않는다 — 화면 밖에 있을 뿐 트리에 남아 있다', async () => {
    const el = await mount();
    await slid();
    const hidden = $(el, '.sidebar u-sidebar-link')!;
    expect(hidden.checkVisibility({ visibilityProperty: true })).toBe(false);
    el.state = 'mobile-open';
    await el.updateComplete;
    await slid();
    expect(hidden.checkVisibility({ visibilityProperty: true })).toBe(true);
  });

  it('막대의 pattern 은 막대만 넓힌다 — 메뉴는 그 화면의 줄이 현재다', async () => {
    const status = link('Status', { mobileBar: { pattern: '/(status|purchases)' } });
    const before = location.href;
    history.replaceState(null, '', '/purchases');
    try {
      const el = await mount({ main: [status, link('Tasks', { mobileBar: true }), link('Purchases'), link('Stock')] });
      expect(cells(el).map((c) => c.getAttribute('aria-current'))).toEqual(['page', null]);
      expect($(el, '.bar-menu .bar-cell')!.classList.contains('current')).toBe(false);
      const rows = [...el.shadowRoot!.querySelectorAll('u-sidebar-link')] as (HTMLElement & { selected: boolean; href: string })[];
      expect(rows.filter((r) => r.selected).map((r) => r.href)).toEqual(['/purchases']);
    } finally {
      history.replaceState(null, '', before);
    }
  });

  it('현재 화면의 칸이 aria-current 를 갖고, 막대 밖의 화면이면 메뉴 칸이 강조된다', async () => {
    const before = location.pathname + location.search;
    try {
      history.replaceState(history.state, '', '/orders');
      const el = await mount();
      expect(cells(el).map((c) => c.getAttribute('aria-current'))).toEqual([null, 'page', null, null]);
      expect($(el, '.bar-menu .bar-cell')!.classList.contains('current')).toBe(false);
      el.remove();
      history.replaceState(history.state, '', '/customers');
      const other = await mount();
      expect(cells(other).every((c) => !c.hasAttribute('aria-current'))).toBe(true);
      expect($(other, '.bar-menu .bar-cell')!.classList.contains('current')).toBe(true);
    } finally {
      history.replaceState(history.state, '', before);
    }
  });

  it('건수는 메뉴 항목의 것이다 — 톤과 실시간 값까지', async () => {
    const el = await mount();
    const counts = () => cells(el).map((c) => c.querySelector('.bar-count')?.textContent ?? null);
    expect(counts()).toEqual([null, '12', '3', null]);
    expect(cells(el)[2].querySelector('.bar-count')!.getAttribute('tone')).toBe('negative');
    el.counts = { '/orders': 5, '/approvals': undefined };
    await el.updateComplete;
    expect(counts()).toEqual([null, '5', null, null]);
  });

  it('고른 링크는 막대용 짧은 이름과 아이콘을 가질 수 있다 — 묶음 안의 항목은 대개 아이콘이 없다', async () => {
    const el = await mount({ main: [
      link('Home', { mobileBar: true }),
      { type: 'group', label: 'Records', icon: 'list', lib: 'internal', items: [link('Find records', { icon: undefined, lib: undefined, mobileBar: { label: 'Find', icon: 'search', lib: 'internal' } })] },
    ] });
    expect(cells(el).map((c) => c.querySelector('.bar-label')!.textContent!.trim())).toEqual(['Home', 'Find']);
    const icons = cells(el).map((c) => c.querySelector('u-icon') as HTMLElement & { name?: string; lib?: string });
    expect(icons.map((i) => `${i.lib}/${i.name}`)).toEqual(['internal/list', 'internal/search']);
  });

  it('권한이 없는 화면은 서지 않고 다음 링크가 그 자리에 선다', async () => {
    const el = await mount({ main: [link('Home'), link('Payroll', { requirePermission: 'hr' }), link('Orders')], hasPermission: () => false });
    expect(cells(el).map((c) => c.querySelector('.bar-label')!.textContent!.trim())).toEqual(['Home', 'Orders']);
    expect($(el, '.bar-menu')).toBeNull();
  });

  it('긴 이름 · 좁은 화면에서도 칸을 넘지 않는다(320px)', async () => {
    host.style.width = '320px';
    const el = await mount({ main: [link('Purchase requisitions'), link('Donaudampfschifffahrtsgesellschaft'), link('Orders'), link('Stock'), link('More')], footer: [{ type: 'button', label: 'Theme' }] });
    for (const cell of cells(el)) {
      const label = cell.querySelector('.bar-label')!.getBoundingClientRect();
      const box = cell.getBoundingClientRect();
      expect(label.left).toBeGreaterThanOrEqual(box.left - 0.5);
      expect(label.right).toBeLessThanOrEqual(box.right + 0.5);
    }
    expect($(el, '.mobile-bar')!.scrollWidth).toBeLessThanOrEqual(320);
    // 이름이 몇 줄이든 아이콘은 한 줄에 선다 — 메뉴 단추도
    const tops = [...el.shadowRoot!.querySelectorAll('.bar-icon')].map((i) => Math.round(i.getBoundingClientRect().top));
    expect(new Set(tops).size).toBe(1);
  });

  it('NEGATIVE: 켜지 않으면 종전(링크에 표시가 있어도) — 막대가 없고 머리 줄의 메뉴 단추가 있다', async () => {
    const el = await mount({ mobileBar: undefined, main: [link('Home', { mobileBar: true }), link('Orders', { mobileBar: true })] });
    expect($(el, '.mobile-bar')).toBeNull();
    expect($(el, '.mobile-header .toggler')).not.toBeNull();
  });

  it('NEGATIVE: 데스크톱 · 전체 화면 라우트에는 막대가 없다', async () => {
    const desktop = await mount({}, 'default');
    expect($(desktop, '.mobile-bar')).toBeNull();
    desktop.remove();
    const el = await mount();
    el.immersive = true;
    await el.updateComplete;
    expect(getComputedStyle($(el, '.mobile-bar')!).display).toBe('none');
  });
});
