import { describe, it, expect, afterEach } from 'vitest';
import '@iyulab/components/styles/tokens.css';
import '../../src/components/EmptyState.js';
import type { EmptyState } from '../../src/components/EmptyState.js';

/**
 * `u-empty-state` 의 기본 그림 — 옅은 원 안의 선 아이콘.
 *
 * ⑴ 다섯 변형 모두 기본 그림이 글자(이모지)가 아니라 선 SVG 이고, 원의 바탕이 칠해져 있다.
 * ⑵ 오류는 위험색 원 · 위험색 선, 나머지는 중립 — 같은 색이면 «불러오지 못했다» 가 «아직 없다» 와 같아 보인다.
 * ⑶ 앱이 두 변수로 원과 선의 색을 덮는다 · 슬롯에 넣은 아이콘도 같은 원 안에 선다.
 */

afterEach(() => { document.body.innerHTML = ''; });

async function mount(html: string): Promise<EmptyState> {
  document.body.innerHTML = html;
  const el = document.querySelector('u-empty-state') as EmptyState;
  await el.updateComplete;
  return el;
}
const icon = (el: EmptyState) => el.shadowRoot!.querySelector<HTMLElement>('.icon')!;

describe('u-empty-state 기본 그림', () => {
  it('다섯 변형 모두 원 안의 선 SVG 다', async () => {
    for (const v of ['no-data', 'no-results', 'error', 'no-access', 'not-found']) {
      const el = await mount(`<u-empty-state variant="${v}"></u-empty-state>`);
      const box = icon(el);
      const svg = box.querySelector('svg.glyph');
      expect(svg, v).not.toBeNull();
      expect(svg!.getAttribute('stroke'), v).toBe('currentColor');
      expect(box.querySelector('slot')!.assignedNodes().length, v).toBe(0);
      const cs = getComputedStyle(box);
      expect(cs.backgroundColor, v).not.toBe('rgba(0, 0, 0, 0)');
      expect(cs.borderRadius, v).toBe('50%');
      const r = box.getBoundingClientRect();
      expect(Math.round(r.width), v).toBe(44);
      expect(Math.round(svg!.getBoundingClientRect().width), v).toBe(20);
    }
  });

  it('오류만 위험색이다', async () => {
    const neutral = getComputedStyle(icon(await mount('<u-empty-state variant="no-data"></u-empty-state>')));
    const n = { bg: neutral.backgroundColor, fg: neutral.color };
    const error = getComputedStyle(icon(await mount('<u-empty-state variant="error"></u-empty-state>')));
    expect(error.backgroundColor).not.toBe(n.bg);
    expect(error.color).not.toBe(n.fg);
    const probe = document.createElement('span');
    probe.style.color = 'var(--u-danger-color)';
    document.body.append(probe);
    expect(error.color).toBe(getComputedStyle(probe).color);
  });

  it('앱이 원과 선의 색을 덮고, 슬롯의 아이콘도 같은 원 안에 선다', async () => {
    const el = await mount('<u-empty-state style="--empty-state-icon-bg: rgb(1, 2, 3); --empty-state-icon-color: rgb(4, 5, 6)"><span slot="icon">★</span></u-empty-state>');
    const cs = getComputedStyle(icon(el));
    expect(cs.backgroundColor).toBe('rgb(1, 2, 3)');
    expect(cs.color).toBe('rgb(4, 5, 6)');
    const star = el.querySelector('span')!.getBoundingClientRect();
    const box = icon(el).getBoundingClientRect();
    expect(star.left).toBeGreaterThanOrEqual(box.left);
    expect(star.right).toBeLessThanOrEqual(box.right);
  });
});
