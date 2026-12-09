import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import '@iyulab/components/styles/tokens.css';
import '../../src/layouts/SidebarLayout.js';
import '../../src/components/PageHeader.js';
import type { SidebarLayout } from '../../src/layouts/SidebarLayout.js';
import type { SidebarLayoutConfig } from '../../src/layouts/SidebarLayout.types.js';
import type { PageHeader } from '../../src/components/PageHeader.js';
import { countMark, summarizeCounts } from '../../src/internals/navCount.js';
import { ariaShortcut, shortcutText } from '../../src/internals/shortcut.js';

/** 셸의 자리 — 앱은 한 번 선언하고, 폭에 맞는 자리로 옮기는 것은 셸이다. */
let host: HTMLDivElement;
beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
});
afterEach(() => host.remove());

type Size = 'large' | 'medium' | 'small';
const link = (label: string, extra = {}) => ({ type: 'link' as const, label, href: `/${label.toLowerCase()}`, icon: 'list', lib: 'internal', ...extra });

const settle = async (el: SidebarLayout) => {
  await el.updateComplete;
  await new Promise((r) => setTimeout(r, 80));
  await el.updateComplete;
};
const resize = async (el: SidebarLayout, size: Size) => {
  window.dispatchEvent(new CustomEvent('screen-resize', { detail: { size } }));
  await settle(el);
};
async function mount(size: Size, config: Partial<SidebarLayoutConfig> = {}, light = ''): Promise<SidebarLayout> {
  host.style.cssText = `width:${size === 'small' ? 360 : 700}px;height:600px;position:relative;`;
  const el = document.createElement('u-sidebar-layout') as SidebarLayout;
  el.config = { type: 'sidebar', title: 'App', main: [link('Home'), link('Orders')], ...config };
  el.innerHTML = light;
  host.appendChild(el);
  await resize(el, size);
  return el;
}
const $ = <T extends HTMLElement = HTMLElement>(el: Element, sel: string) => el.shadowRoot!.querySelector<T>(sel);
const box = (el: Element) => el.getBoundingClientRect();

describe('slot="actions" — 위 행', () => {
  const LIGHT = '<button slot="actions" id="a">New</button><div style="height:2000px" id="screen">screen</div>';

  it('넓은 폭에서는 본문 위에 서고, 본문을 굴려도 남는다', async () => {
    const el = await mount('large', {}, LIGHT);
    const before = box(el.querySelector('#a')!);
    expect(before.height).toBeGreaterThan(0);
    expect(before.bottom).toBeLessThanOrEqual(box(el.mainElement!).top);
    el.mainElement!.scrollTop = 500;
    expect(el.mainElement!.scrollTop).toBe(500);
    expect(box(el.querySelector('#a')!).top).toBe(before.top);
  });

  it('휴대폰에서는 머리 줄로 옮겨 가고 위 행은 없다 — 되돌아오면 다시 위 행이다', async () => {
    const el = await mount('large', {}, LIGHT);
    await resize(el, 'small');
    const header = box($(el, '.mobile-header')!);
    const action = box(el.querySelector('#a')!);
    expect(action.height).toBeGreaterThan(0);
    expect(action.top).toBeGreaterThanOrEqual(header.top);
    expect(action.bottom).toBeLessThanOrEqual(header.bottom);
    expect($(el, '.actions')).toBeNull();
    await resize(el, 'large');
    expect(box($(el, '.actions')!).height).toBeGreaterThan(0);
  });

  it('비면 자리도 없다 — 본문이 셸의 맨 위에서 시작한다', async () => {
    const el = await mount('large', {}, '<div>screen</div>');
    expect(box(el.mainElement!).top).toBe(box(el).top);
    expect(box(el.mainElement!).height).toBe(box(el).height);
  });

  it('오버레이 패널은 위 행을 덮지 않는다', async () => {
    const el = await mount('large', {}, `${LIGHT}<div slot="overlay">detail</div>`);
    // 오버레이가 포커스를 받으며 문서를 굴릴 수 있다 — 화면 안으로 들인 뒤 그 자리에서 잰다.
    el.querySelector('#a')!.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const a = box(el.querySelector('#a')!);
    expect(box($(el, '.overlay')!).top).toBeGreaterThanOrEqual(a.bottom);
    expect(document.elementFromPoint(a.left + a.width / 2, a.top + a.height / 2)?.id).toBe('a');
  });

  it('전체 화면 라우트에서는 사라진다', async () => {
    const el = await mount('large', {}, LIGHT);
    el.immersive = true;
    await settle(el);
    expect(box($(el, '.actions')!).height).toBe(0);
  });
});

describe('slot="sidebar-footer" — 메뉴 발치', () => {
  const LIGHT = '<div slot="sidebar-footer" id="live"><i id="dot" style="display:inline-block;width:8px;height:8px"></i><b id="words"> connected to the server</b></div>';

  it('footer 항목 위에 서고, 접힌 레일에서는 앱이 남긴 것이 가운데에 선다', async () => {
    const style = document.createElement('style');
    style.textContent = 'u-sidebar-layout[state="slim"] #words { display: none }';
    host.append(style);
    const el = await mount('large', { footer: [link('Account')] }, LIGHT);
    expect(box(el.querySelector('#live')!).bottom).toBeLessThanOrEqual(box($(el, '.sidebar-footer u-sidebar-link')!).top);

    await resize(el, 'medium');
    await new Promise((r) => setTimeout(r, 450));
    const rail = box($(el, '.sidebar')!);
    const dot = box(el.querySelector('#dot')!);
    expect(dot.width).toBe(8);
    expect(Math.abs((dot.left + dot.right) / 2 - (rail.left + rail.right) / 2)).toBeLessThanOrEqual(1.5);
  });

  it('슬롯도 footer 항목도 없으면 발치가 없다', async () => {
    const el = await mount('large');
    expect(box($(el, '.sidebar-footer')!).height).toBe(0);
    el.insertAdjacentHTML('beforeend', LIGHT);
    await settle(el);
    expect(box($(el, '.sidebar-footer')!).height).toBeGreaterThan(0);
  });
});

describe('휴대폰 제목 · 브랜드 표지', () => {
  it('slot="mobile-title" 이 앱 제목을 대신하고, 비우면 앱 제목으로 돌아온다', async () => {
    const el = await mount('small', {}, '<h1 slot="mobile-title">Expenses</h1>');
    const title = $(el, '.mobile-header .title')!;
    const h1 = el.querySelector('h1')!;
    expect(box(h1).width).toBeGreaterThan(0);
    expect(getComputedStyle(h1).fontSize).toBe(getComputedStyle(title).fontSize);
    const height = box($(el, '.mobile-header')!).height;
    h1.remove();
    await settle(el);
    expect(title.innerText.trim()).toBe('App');
    expect(box($(el, '.mobile-header')!).height).toBe(height);
  });

  it('titleBadge 는 제목 옆에 서고 실행 중에 바뀐다 — undefined 면 설정값, 빈 글이면 없음', async () => {
    const el = await mount('large', { titleBadge: 'Test' });
    const badge = () => $(el, '.sidebar-header .title-badge');
    expect(badge()!.textContent).toBe('Test');
    el.titleBadge = 'a-very-long-tenant-name-without-any-space-in-it.example';
    await settle(el);
    expect(box(badge()!).right).toBeLessThanOrEqual(box($(el, '.sidebar-header .toggler')!).left);
    el.titleBadge = '';
    await settle(el);
    expect(badge()).toBeNull();
    el.titleBadge = undefined;
    await settle(el);
    expect(badge()!.textContent).toBe('Test');
  });
});

describe('slim: false', () => {
  it('태블릿 폭에서도 펼쳐 있고 접는 단추가 없다', async () => {
    const el = await mount('medium', { slim: false });
    expect(el.state).toBe('default');
    expect($(el, '.sidebar-header .toggler')).toBeNull();
    await resize(el, 'small');
    expect(el.state).toBe('mobile');
    expect($(el, '.mobile-header .toggler')).not.toBeNull();
  });

  it('설정이 화면 크기보다 늦게 와도 펼친다', async () => {
    const el = await mount('medium');
    expect(el.state).toBe('slim');
    el.config = { ...el.config!, slim: false };
    await settle(el);
    expect(el.state).toBe('default');
  });
});

describe('건수 표지', () => {
  it('짧은 글로 줄인다', () => {
    expect([undefined, '', 0, '0', 7, '12', 99, 100, 'New', 'Overdue'].map(countMark))
      .toEqual([null, null, null, null, '7', '12', '99', '99+', 'New', '']);
  });

  it('숫자는 더하고 낱말이 섞이면 점, 톤은 가장 강한 것 — 0 의 톤은 세지 않는다', () => {
    expect(summarizeCounts([{ count: 3 }, { count: '4', tone: 'warning' }, { count: 0, tone: 'negative' }])).toEqual({ text: '7', mark: '7', tone: 'warning' });
    expect(summarizeCounts([{ count: 3 }, { count: 'New' }])).toEqual({ text: '3, New', mark: '', tone: 'neutral' });
    expect(summarizeCounts([{ count: undefined }, { count: 0 }])).toBeUndefined();
  });

  const MAIN = [
    link('Orders', { count: 12 }),
    link('Issues', { count: 240, countTone: 'negative' }),
    link('Plain'),
    { type: 'group' as const, label: 'Stock', icon: 'list', lib: 'internal', items: [link('In', { count: 3 }), link('Out', { count: 4, countTone: 'warning' })] },
  ];
  const mark = (item: Element) => $(item, '.count-mark');

  it('접힌 레일의 링크와 묶음이 표지를 보이고, 레일 안에 있다', async () => {
    const el = await mount('medium', { main: MAIN });
    await new Promise((r) => setTimeout(r, 450));
    const [orders, issues, plain] = el.shadowRoot!.querySelectorAll('.sidebar-main > u-sidebar-link');
    const group = $(el, 'u-sidebar-group')!;
    expect([orders, issues, group].map((i) => mark(i)!.textContent)).toEqual(['12', '99+', '7']);
    expect([orders, issues, group].map((i) => mark(i)!.getAttribute('tone'))).toEqual(['neutral', 'negative', 'warning']);
    expect(mark(plain)).toBeNull();
    const rail = box($(el, '.sidebar')!);
    for (const item of [orders, issues, group]) {
      expect(box(mark(item)!).width).toBeGreaterThan(0);
      expect(box(mark(item)!).right).toBeLessThanOrEqual(rail.right);
    }
  });

  it('펼친 사이드바의 링크에는 표지가 없고, 접힌 묶음은 합을 보이다가 펼치면 걷는다', async () => {
    const el = await mount('large', { main: MAIN });
    expect(mark($(el, '.sidebar-main > u-sidebar-link')!)).toBeNull();
    const group = $(el, 'u-sidebar-group')!;
    const header = $(group, 'button')!;
    expect(mark(group)!.textContent).toBe('7');
    await expect.element(page.elementLocator(header)).toHaveAccessibleName('Stock 7');
    await userEvent.click(header);
    expect(mark(group)).toBeNull();
  });

  it('펼친 사이드바의 접힌 묶음은 큰 합을 자르지 않고 쓴다 — 레일에서는 99+ 로 줄인다', async () => {
    const big = [{ type: 'group' as const, label: 'Stock', icon: 'list', lib: 'internal', items: [link('In', { count: 1000 }), link('Out', { count: 20 })] }, link('Plain')];
    const lang = document.documentElement.lang;
    document.documentElement.lang = 'en';
    try {
      const open = await mount('large', { main: big });
      const group = $(open, 'u-sidebar-group')!;
      expect(mark(group)!.textContent).toBe('1,020');
      const row = box($(group, 'button')!);
      expect(box(mark(group)!).right).toBeLessThanOrEqual(row.right);
      const rail = await mount('medium', { main: big });
      await new Promise((r) => setTimeout(r, 450));
      expect(mark($(rail, 'u-sidebar-group')!)!.textContent).toBe('99+');
    } finally {
      document.documentElement.lang = lang;
    }
  });

  it('mobileHeader: false — 하단 막대가 서 있으면 머리 줄이 없고, 막대가 없으면 머리 줄이 남는다(메뉴로 가는 길)', async () => {
    const main = ['A', 'B', 'C'].map((l) => link(l));
    const withBar = await mount('small', { mobileBar: true, mobileHeader: false, main });
    expect(box($(withBar, '.mobile-header')!).height).toBe(0);
    expect($(withBar, '.mobile-bar')).not.toBeNull();
    const kept = await mount('small', { mobileBar: true, main });
    expect(box($(kept, '.mobile-header')!).height).toBeGreaterThan(0);
    const noBar = await mount('small', { mobileHeader: false, main });
    expect(box($(noBar, '.mobile-header')!).height).toBeGreaterThan(0);
    expect($(noBar, '.mobile-header .toggler')).not.toBeNull();
  });

  it('하단 막대의 메뉴 칸이 막대 밖 링크의 건수를 합친다 — 실행 중에 준 값도', async () => {
    const el = await mount('small', {
      mobileBar: true,
      main: [...['A', 'B', 'C', 'D'].map((l) => link(l, { count: 50 })), link('E', { count: 2 }), link('F', { count: 3, countTone: 'warning' })],
    });
    const menu = $(el, '.bar-menu')!;
    const menuMark = () => menu.querySelector<HTMLElement>('.count-mark');
    expect(menuMark()!.textContent).toBe('5');
    expect(menuMark()!.getAttribute('tone')).toBe('warning');
    await expect.element(page.elementLocator(menu)).toHaveAccessibleName(/ 5$/);
    el.counts = { '/e': undefined, '/f': undefined };
    await settle(el);
    expect(menuMark()).toBeNull();
  });
});

describe('하단 막대의 낱말 건수', () => {
  it('긴 낱말은 점이 되어 자기 칸 안에 머물고 이름에는 남는다', async () => {
    const el = await mount('small', { mobileBar: true, main: [link('A', { count: 'Inspection due' }), link('B', { count: 240 }), link('C')] });
    const [a, b] = el.shadowRoot!.querySelectorAll<HTMLElement>('.bar-link');
    const dot = a.querySelector('.count-mark')!;
    expect(box(dot).width).toBe(8);
    expect(box(dot).right).toBeLessThanOrEqual(box(a).right);
    expect(a.textContent).toContain('Inspection due');
    expect(b.querySelector('.bar-count')!.textContent).toBe('240');
  });
});

describe('단축키 표지', () => {
  it('플랫폼에 맞게 쓴다', () => {
    expect([shortcutText('mod+k', false), shortcutText('mod+k', true), shortcutText('ctrl+shift+p', false), shortcutText('hyper+k', false)])
      .toEqual(['Ctrl K', '⌘K', 'Ctrl Shift P', '']);
    expect([ariaShortcut('mod+k', false), ariaShortcut('mod+k', true)]).toEqual(['Control+K', 'Meta+K']);
  });

  it('켠 버튼만 보이고, 접힌 레일 · 휴대폰에서는 숨는다. 보조기기에는 늘 알린다', async () => {
    const find = { type: 'button' as const, label: 'Find', icon: 'search', lib: 'internal', shortcut: 'mod+k' };
    const el = await mount('large', { main: [{ ...find, showShortcut: true }, find] });
    const [shown, quiet] = el.shadowRoot!.querySelectorAll('u-sidebar-button');
    expect($(shown, 'kbd')!.textContent).toBe(shortcutText('mod+k'));
    expect($(quiet, 'kbd')).toBeNull();
    expect($(quiet, 'button')!.getAttribute('aria-keyshortcuts')).toBe(ariaShortcut('mod+k'));
    for (const size of ['medium', 'small'] as const) {
      await resize(el, size);
      expect($(shown, 'kbd'), size).toBeNull();
    }
  });
});

describe('u-page-header — 부제 접기', () => {
  const LONG = 'Submit within five days of the trip. Receipts cover transport, and lodging is paid up to the limit of the region. '.repeat(3);
  async function header(width: number, subtitle: string, lines = '2') {
    host.style.cssText = `width:${width}px;${lines ? `--app-page-header-subtitle-lines:${lines}` : ''}`;
    const el = document.createElement('u-page-header') as PageHeader;
    el.title = 'Expenses';
    el.subtitle = subtitle;
    host.appendChild(el);
    await wait(el);
    return el;
  }
  const wait = async (el: PageHeader) => {
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 80));
    await el.updateComplete;
  };
  const lineCount = (el: PageHeader) => {
    const p = $(el, '.subtitle')!;
    return Math.round(box(p).height / parseFloat(getComputedStyle(p).lineHeight));
  };

  it('좁으면 두 줄로 접고, 단추가 펴고 접는다', async () => {
    const el = await header(360, LONG);
    expect(lineCount(el)).toBe(2);
    const toggle = $(el, '.subtitle-toggle')!;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    await userEvent.click(toggle);
    await wait(el);
    expect(lineCount(el)).toBeGreaterThan(2);
    expect($(el, '.subtitle-toggle')!.getAttribute('aria-expanded')).toBe('true');
    await userEvent.click($(el, '.subtitle-toggle')!);
    await wait(el);
    expect(lineCount(el)).toBe(2);
  });

  it('잘린 글이 없으면 단추가 없다 — 글이 바뀌면 다시 잰다', async () => {
    const el = await header(360, 'Short.');
    expect($(el, '.subtitle-toggle')).toBeNull();
    el.subtitle = LONG;
    await wait(el);
    expect($(el, '.subtitle-toggle')).not.toBeNull();
  });

  it('NEGATIVE — 변수를 주지 않았거나 넓으면 접지 않는다', async () => {
    const plain = await header(360, LONG, '');
    expect(lineCount(plain)).toBeGreaterThan(2);
    expect($(plain, '.subtitle-toggle')).toBeNull();
    plain.remove();
    const wide = await header(700, LONG);
    expect(lineCount(wide)).toBeGreaterThan(2);
    expect($(wide, '.subtitle-toggle')).toBeNull();
  });
});
