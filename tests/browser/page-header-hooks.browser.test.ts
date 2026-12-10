import { describe, it, expect, afterEach } from 'vitest';
import '@iyulab/components/styles/tokens.css';
import '../../src/components/PageHeader.js';
import type { PageHeader } from '../../src/components/PageHeader.js';

/**
 * `u-page-header` 의 두 손잡이 — 머리 아래 간격(`--app-page-header-gap`)과 부제의 줄 길이(`--app-page-header-subtitle-measure`).
 *
 * ⑴ 기본은 종전 그대로다 — 아래 24px, 부제는 머리 폭 끝까지(NEGATIVE).
 * ⑵ 간격을 0 으로 주면 머리를 감싼 세로 흐름의 gap 만 남는다(여백과 gap 이 더해지지 않는다).
 * ⑶ 줄 길이를 주면 부제가 그 폭에서 꺾이고, 로딩 뼈대도 그 안에 선다.
 */

afterEach(() => { document.body.innerHTML = ''; });

const LONG = 'Every order received today, with the stage it has reached, the promised date and who is holding it now — '.repeat(3);

async function mount(style: string, attrs = ''): Promise<PageHeader> {
  document.body.innerHTML = `<div style="display: flex; flex-direction: column; gap: 20px; inline-size: 1200px; ${style}">`
    + `<u-page-header title="Orders" subtitle="${LONG}" ${attrs}></u-page-header><div class="next" style="block-size: 10px"></div></div>`;
  const el = document.querySelector('u-page-header') as PageHeader;
  await el.updateComplete;
  await new Promise((r) => setTimeout(r, 50));
  return el;
}
const gapBelow = (el: PageHeader) =>
  document.querySelector('.next')!.getBoundingClientRect().top - el.shadowRoot!.querySelector('.base')!.getBoundingClientRect().bottom;

describe('u-page-header 손잡이', () => {
  it('기본은 아래 24px · 부제는 머리 폭 끝까지', async () => {
    const el = await mount('');
    expect(Math.round(gapBelow(el))).toBe(24 + 20);
    const sub = el.shadowRoot!.querySelector<HTMLElement>('.subtitle')!;
    expect(sub.getBoundingClientRect().width).toBeGreaterThan(1100);
  });

  it('간격 0 이면 감싼 흐름의 gap 만 남는다', async () => {
    const el = await mount('--app-page-header-gap: 0');
    expect(Math.round(gapBelow(el))).toBe(20);
  });

  it('줄 길이를 주면 부제가 그 폭에서 꺾이고 뼈대도 그 안에 선다', async () => {
    const el = await mount('--app-page-header-subtitle-measure: 72ch');
    const sub = el.shadowRoot!.querySelector<HTMLElement>('.subtitle')!;
    const ch = parseFloat(getComputedStyle(sub).fontSize) * 0.7;
    expect(sub.getBoundingClientRect().width).toBeLessThan(800);
    expect(sub.getBoundingClientRect().width).toBeGreaterThan(72 * ch * 0.6);

    const loading = await mount('--app-page-header-subtitle-measure: 20ch', 'loading');
    const bar = loading.shadowRoot!.querySelector<HTMLElement>('.subtitle-bar')!;
    expect(bar.getBoundingClientRect().width).toBeLessThan(300);
  });
});
