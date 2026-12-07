import { css, html, nothing } from 'lit';
import type { SidebarCountTone } from '../components/SidebarLink';

export type NavCount = number | string | undefined | null;

/** 숨은 링크들의 건수를 하나로 — 접힌 묶음의 머리와 하단 막대의 메뉴 칸이 쓴다. */
export interface NavCountSummary {
  /** 접근 가능한 이름에 드는 글 — 숫자의 합과 숫자가 아닌 건수들(«12, New»). */
  text: string;
  /** 보이는 표지. 빈 글이면 점이다. */
  mark: string;
  tone: SidebarCountTone;
}

const TONES: readonly SidebarCountTone[] = ['neutral', 'warning', 'negative'];

function numeric(count: number | string): number | null {
  if (typeof count === 'number') return Number.isFinite(count) ? count : null;
  return /^\s*\d+\s*$/.test(count) ? Number(count) : null;
}

/** 아이콘 위에 얹는 짧은 글 — 99 를 넘으면 `99+`, 세 글자보다 길면 빈 글(점), 그릴 것이 없으면(없음 · 0) `null`. */
export function countMark(count: NavCount): string | null {
  if (count === undefined || count === null || count === '') return null;
  const n = numeric(count);
  if (n !== null) return n <= 0 ? null : n > 99 ? '99+' : String(n);
  const text = String(count).trim();
  return text.length > 3 ? '' : text;
}

/** 숫자는 더하고, 숫자가 아닌 것이 섞이면 점으로, 톤은 가장 강한 것으로. 기다리는 것이 없으면 `undefined`. */
export function summarizeCounts(entries: readonly { count: NavCount; tone?: SidebarCountTone }[]): NavCountSummary | undefined {
  let sum = 0;
  let tone = 0;
  const words: string[] = [];
  for (const { count, tone: own } of entries) {
    if (count === undefined || count === null || countMark(count) === null) continue;
    const n = numeric(count);
    if (n === null) words.push(String(count).trim());
    else sum += n;
    tone = Math.max(tone, TONES.indexOf(own ?? 'neutral'));
  }
  if (sum === 0 && words.length === 0) return undefined;
  return {
    text: [...(sum > 0 ? [String(sum)] : []), ...words].join(', '),
    mark: words.length > 0 ? '' : countMark(sum) ?? '',
    tone: TONES[tone],
  };
}

/** 아이콘 모서리의 표지. 꾸밈이다 — 원래 값은 부르는 쪽이 이름에 싣는다. */
export function renderCountMark(mark: string | null | undefined, tone: SidebarCountTone | undefined) {
  if (mark === null || mark === undefined) return nothing;
  return html`<span class="count-mark ${mark === '' ? 'dot' : ''}" part="count-mark" tone=${tone ?? 'neutral'} aria-hidden="true">${mark}</span>`;
}

/** 표지의 모양 — 자리(top · inset)는 얹는 쪽이 정한다. 하단 막대의 건수와 같은 알약이다. */
export const countMarkStyles = css`
  .count-mark {
    position: absolute;
    flex: none;
    box-sizing: border-box;
    min-width: 16px;
    padding-inline: 4px;
    border-radius: var(--u-radius-pill, 9999px);
    background: var(--u-txt-color-weak, #616161);
    color: var(--u-bg-color, #FFFFFF);
    font-size: var(--u-text-overline-size, 11px);
    line-height: var(--u-text-overline-leading, 1.45);
    font-weight: var(--u-text-label-weight, 600);
    font-variant-numeric: tabular-nums;
    text-align: center;
    white-space: nowrap;
    pointer-events: none;
  }
  .count-mark.dot {
    min-width: 0;
    width: 8px;
    height: 8px;
    padding: 0;
    margin-top: 4px;
  }
  .count-mark[tone="warning"] {
    background: var(--u-warning-color, #FDD835);
    color: var(--u-warning-txt-color, #000000);
  }
  .count-mark[tone="negative"] {
    background: var(--u-danger-color, #D32F2F);
    color: var(--u-danger-txt-color, #FFFFFF);
  }
  /* 강제 색 모드는 바탕색을 지운다 — 글자 없는 점은 통째로 사라지므로 시스템 색으로 칠한다. */
  @media (forced-colors: active) {
    .count-mark {
      border: 1px solid CanvasText;
    }
    .count-mark.dot {
      forced-color-adjust: none;
      background: CanvasText;
    }
  }
`;
