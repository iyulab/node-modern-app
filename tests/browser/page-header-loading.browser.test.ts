import { describe, it, expect, afterEach } from 'vitest';
import { server } from 'vitest/browser';
import '@iyulab/components/styles/tokens.css';
import '../../src/components/PageHeader.js';
import type { PageHeader } from '../../src/components/PageHeader.js';
import { axTree, axString } from './ax.js';

/**
 * `u-page-header loading` — 자료를 받는 동안의 머리.
 *
 * ⑴ 제목 · 부제 자리는 뼈대이고 글자는 그려지지 않는다. 동작과 위치 표시는 남는다.
 * ⑵ 자료가 와도 머리의 높이가 바뀌지 않는다(뼈대의 높이 = 그 글의 줄 상자).
 * ⑶ 접근성 트리에서 제목은 여전히 수준 1 의 제목이고 이름이 있다(준 제목, 없으면 «불러오는 중» 류).
 * ⑷ `loading` 이 없으면 종전 그대로다 — 뼈대가 없다(NEGATIVE).
 */

afterEach(() => { document.body.innerHTML = ''; });

async function mount(attrs: string): Promise<PageHeader> {
  document.body.innerHTML = `<div style="inline-size: 900px"><u-page-header ${attrs} eyebrow="Orders"><button slot="actions">Edit</button><span slot="status">Late</span></u-page-header></div>`;
  const el = document.querySelector('u-page-header') as PageHeader;
  await el.updateComplete;
  await new Promise((r) => setTimeout(r, 80));
  return el;
}
const bars = (el: PageHeader) => el.shadowRoot!.querySelectorAll('u-skeleton').length;

describe('u-page-header loading', () => {
  it('제목 · 부제 자리는 뼈대이고 동작과 위치 표시는 남는다', async () => {
    const el = await mount('loading title="Order 1042" subtitle="Received today"');
    expect(bars(el)).toBe(2);
    for (const bar of el.shadowRoot!.querySelectorAll('u-skeleton')) {
      const r = bar.getBoundingClientRect();
      expect(r.width, bar.className).toBeGreaterThan(100);
      expect(r.height, bar.className).toBeGreaterThan(10);
    }
    expect(el.shadowRoot!.querySelector('h1')!.textContent!.trim()).toBe('');
    expect(el.shadowRoot!.querySelector('.subtitle')).toBeNull();
    expect(getComputedStyle(el.shadowRoot!.querySelector('.status')!).display).toBe('none');
    expect(el.shadowRoot!.querySelector<HTMLElement>('.eyebrow')!.getBoundingClientRect().height).toBeGreaterThan(0);
    expect(el.querySelector('button')!.getBoundingClientRect().width).toBeGreaterThan(0);
  });

  it('자료가 와도 머리의 높이가 바뀌지 않는다', async () => {
    const el = await mount('loading title="Order 1042" subtitle="Received today"');
    const before = el.getBoundingClientRect().height;
    el.loading = false;
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 60));
    expect(el.getBoundingClientRect().height).toBeCloseTo(before, 0);
  });

  // The accessibility tree is read over CDP, which only Chromium serves.
  it.skipIf(server.browser !== 'chromium')('접근성 트리에서 수준 1 제목으로 남고 이름이 있다', async () => {
    await mount('loading title="Order 1042"');
    const named = (await axTree()).filter((n) => n.role?.value === 'heading').map((n) => String(axString(n.name?.value) ?? ''));
    expect(named).toContain('Order 1042');
    await mount('loading');
    const unnamed = (await axTree()).filter((n) => n.role?.value === 'heading').map((n) => String(axString(n.name?.value) ?? ''));
    expect(unnamed.length).toBe(1);
    expect(unnamed[0].length).toBeGreaterThan(0);
  });

  it('loading 이 없으면 뼈대가 없다', async () => {
    const el = await mount('title="Order 1042" subtitle="Received today"');
    expect(bars(el)).toBe(0);
    expect(el.shadowRoot!.querySelector('h1')!.textContent).toBe('Order 1042');
  });
});
