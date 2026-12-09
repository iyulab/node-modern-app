import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import '@iyulab/components/styles/tokens.css';
import '../../src/layouts/SidebarLayout.js';
import '../../src/components/ActionBar.js';
import type { SidebarLayout } from '../../src/layouts/SidebarLayout.js';

/**
 * `u-action-bar docked` — 셸의 본문 스크롤 상자 아래 가장자리에 붙고 좌우 끝까지 닿는다.
 *
 * 재는 것(실제 합성 경로 — 셸의 기본 슬롯 안에 선 화면의 마지막 요소):
 * ⑴ 스크롤 맨 위에서도 줄의 아래가 스크롤 상자의 아래와 같고(본문의 아래 여백 위에 뜨지 않는다) 좌우가 같다.
 * ⑵ 스크롤이 끝나도 같은 자리다(여백만큼 올라와 앉지 않는다).
 * ⑶ 줄 안의 내용은 화면 내용과 같은 선에서 시작한다(셸의 좌우 여백만큼 들여쓴다).
 * ⑷ `sticky` 는 종전 그대로다 — 여백 안쪽에 선다(NEGATIVE).
 * ⑸ 셸 밖에서는 넘치지 않는다(여백 값이 없으면 0).
 * ⑺ 줄 바로 위의 내용은 눌린다 — 호스트의 빈 자리가 누름을 가로채지 않는다.
 * ⑹ 문서 전역 리셋(`* { margin: 0 }`)이 있어도 같은 자리다 — 넘기는 것은 호스트의 여백이 아니다.
 */

let host: HTMLDivElement;

beforeEach(() => {
  host = document.createElement('div');
  host.style.cssText = 'height: 600px; inline-size: 390px;';
  document.body.appendChild(host);
});
afterEach(() => host.remove());

async function mount(attr: 'docked' | 'sticky') {
  const shell = document.createElement('u-sidebar-layout') as SidebarLayout;
  shell.config = { type: 'sidebar', styles: { main: { padding: '20px 32px 48px' } } };
  shell.innerHTML = `
    <div id="page">
      <div id="content" style="block-size: 1400px">content</div>
      <u-action-bar ${attr}><button>Save</button></u-action-bar>
    </div>`;
  host.appendChild(shell);
  await shell.updateComplete;
  await new Promise((r) => setTimeout(r, 120));
  const main = shell.shadowRoot!.querySelector<HTMLElement>('.main')!;
  const bar = shell.querySelector<HTMLElement>('u-action-bar')!;
  return { shell, main, bar };
}

/** 줄이 그려지는 상자 — 호스트가 아니라 섀도 안 `.base`(가장자리로 넘기는 것은 그 상자다). */
const drawn = (bar: HTMLElement) => bar.shadowRoot!.querySelector('.base')!.getBoundingClientRect();
const box = (el: Element) => el.getBoundingClientRect();
/** 스크롤 상자의 보이는 안쪽(세로 스크롤바를 뺀 폭). */
const inner = (main: HTMLElement) => {
  const r = box(main);
  return { left: r.left + main.clientLeft, right: r.left + main.clientLeft + main.clientWidth, bottom: r.top + main.clientTop + main.clientHeight };
};

describe('u-action-bar docked — 셸 안', () => {
  it('스크롤 맨 위에서 스크롤 상자의 아래 · 좌우 가장자리에 닿는다', async () => {
    const { main, bar } = await mount('docked');
    const edge = inner(main);
    expect(main.scrollHeight).toBeGreaterThan(main.clientHeight);
    expect(drawn(bar).bottom).toBeCloseTo(edge.bottom, 0);
    expect(drawn(bar).left).toBeCloseTo(edge.left, 0);
    expect(drawn(bar).right).toBeCloseTo(edge.right, 0);
    expect(main.scrollWidth).toBe(main.clientWidth);
  });

  it('스크롤이 끝나도 같은 자리다', async () => {
    const { shell, main, bar } = await mount('docked');
    main.scrollTop = main.scrollHeight;
    await new Promise((r) => setTimeout(r, 80));
    expect(drawn(bar).bottom).toBeCloseTo(inner(main).bottom, 0);
    // 내용은 줄 위에서 끝난다 — 줄이 마지막 내용을 덮지 않는다.
    expect(box(shell.querySelector('#content')!).bottom).toBeLessThanOrEqual(drawn(bar).top + 0.5);
  });

  it('문서 전역 리셋이 있어도 같은 자리다', async () => {
    const reset = document.createElement('style');
    reset.textContent = '* { margin: 0; padding: 0; border: 0 }';
    document.head.appendChild(reset);
    try {
      const { main, bar } = await mount('docked');
      const edge = inner(main);
      expect(drawn(bar).bottom).toBeCloseTo(edge.bottom, 0);
      expect(drawn(bar).left).toBeCloseTo(edge.left, 0);
    } finally {
      reset.remove();
    }
  });

  it('줄 바로 위의 내용은 눌리고, 줄의 단추도 눌린다', async () => {
    const { main, bar } = await mount('docked');
    const top = drawn(bar).top;
    // 셸은 넓은 상태로 선다(옆 메뉴가 왼쪽을 차지한다) — 본문 상자의 가운데를 짚는다.
    const x = (inner(main).left + inner(main).right) / 2;
    const above = document.elementFromPoint(x, top - 6);
    expect(above === bar || bar.contains(above)).toBe(false);
    expect(`${above?.tagName}#${above?.id}`).toBe('DIV#content');
    const button = bar.querySelector('button')!;
    const b = button.getBoundingClientRect();
    expect(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)).toBe(button);
  });

  it('줄 안의 내용은 화면 내용과 같은 선에서 시작한다', async () => {
    const { shell, bar } = await mount('docked');
    const content = shell.querySelector('#content')!;
    const base = bar.shadowRoot!.querySelector<HTMLElement>('.base')!;
    const style = getComputedStyle(base);
    expect(box(base).left + parseFloat(style.paddingInlineStart)).toBeCloseTo(box(content).left, 0);
  });

  it('sticky 는 종전 그대로 여백 안쪽에 선다', async () => {
    const { shell, main, bar } = await mount('sticky');
    const content = shell.querySelector('#content')!;
    expect(drawn(bar).left).toBeCloseTo(box(content).left, 0);
    expect(drawn(bar).bottom).toBeLessThan(inner(main).bottom - 40);
  });
});

describe('u-action-bar docked — 셸 밖', () => {
  it('여백 값이 없으면 넘치지 않는다', async () => {
    host.innerHTML = '<div id="scroller" style="block-size: 300px; overflow: auto"><div style="block-size: 900px"></div><u-action-bar docked><button>Save</button></u-action-bar></div>';
    const scroller = host.querySelector<HTMLElement>('#scroller')!;
    const bar = host.querySelector<HTMLElement>('u-action-bar')!;
    await new Promise((r) => setTimeout(r, 80));
    expect(scroller.scrollWidth).toBe(scroller.clientWidth);
    expect(drawn(bar).bottom).toBeCloseTo(box(scroller).bottom, 0);
  });
});
