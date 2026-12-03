import { describe, expect, it } from 'vitest';
import { planMobileBar } from '../src/layouts/mobileBar.js';
import type { SidebarItem } from '../src/layouts/SidebarLayout.types.js';
import type { SidebarLinkConfig } from '../src/components/SidebarLink.js';

const link = (name: string, extra: Partial<SidebarLinkConfig> = {}): SidebarLinkConfig => ({ type: 'link', label: name, href: `/${name}`, ...extra });
const names = (plan: { links: SidebarLinkConfig[] }) => plan.links.map((l) => l.label);
const button: SidebarItem = { type: 'button', label: 'Theme' };

describe('planMobileBar — 휴대폰 하단 막대에 서는 링크', () => {
  it('고른 것이 없으면 메뉴 순서로 앞의 넷 + 메뉴(section 안 포함)', () => {
    const plan = planMobileBar([link('a'), { type: 'section', title: 'S', items: [link('b'), link('c')] }, link('d'), link('e'), link('f')], []);
    expect(names(plan)).toEqual(['a', 'b', 'c', 'd']);
    expect(plan).toMatchObject({ menu: true, dropped: 0 });
  });

  it('저절로 서지 않는 것: 접히는 묶음 안 · 새 탭 · 다른 문서 · 외부 주소 · mobileBar: false · footer', () => {
    const plan = planMobileBar([
      { type: 'group', label: 'G', icon: 'list', items: [link('grouped')] },
      link('tab', { target: '_blank' }),
      link('help', { navigate: 'document' }),
      link('ext', { href: 'https://example.com/' }),
      link('no', { mobileBar: false }),
      link('a'), link('b'),
    ], [link('foot')]);
    expect(names(plan)).toEqual(['a', 'b']);
    expect(plan.menu).toBe(true);
  });

  it('하나라도 고르면 고른 것만 — 묶음 · footer 안의 것도', () => {
    const plan = planMobileBar([link('a'), link('b', { mobileBar: true }), { type: 'group', label: 'G', icon: 'list', items: [link('c', { mobileBar: { label: 'C!' } })] }], [link('d', { mobileBar: true })]);
    expect(names(plan)).toEqual(['b', 'c', 'd']);
    expect(plan.menu).toBe(true);
  });

  it('메뉴 전부가 막대에 서면 메뉴 단추 없이 다섯까지', () => {
    const five = ['a', 'b', 'c', 'd', 'e'].map((n) => link(n));
    expect(planMobileBar(five, [])).toMatchObject({ menu: false, links: five });
    expect(planMobileBar([...five, link('f')], [])).toMatchObject({ menu: true, links: five.slice(0, 4) });
    expect(planMobileBar(five, [button])).toMatchObject({ menu: true, links: five.slice(0, 4) });
  });

  it('고른 것이 넘치면 몇 개가 패널에만 있는지 말한다', () => {
    expect(planMobileBar(['a', 'b', 'c', 'd', 'e', 'f'].map((n) => link(n, { mobileBar: true })), []).dropped).toBe(2);
  });

  it('둘보다 적으면 막대가 없다', () => {
    expect(planMobileBar([link('a'), button], []).links).toEqual([]);
    expect(planMobileBar([], []).links).toEqual([]);
  });
});
