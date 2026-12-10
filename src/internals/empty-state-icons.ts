import { html, svg, type SVGTemplateResult, type TemplateResult } from 'lit';

/**
 * `u-empty-state` 의 기본 그림 — 선 아이콘(24 viewBox · 굵기 2 · `currentColor` 선).
 *
 * ⚠**인라인이다 — 파일을 받아오지 않는다.** 빈 상태는 «불러오지 못했다» 를 말하는 자리이기도 해서, 그림이 다시
 * 네트워크나 아이콘 등록에 기대면 그 실패가 그림까지 지운다(`nav-icon.ts` 와 같은 이유).
 * 모양은 Tabler Icons(MIT) outline 계열 — components 내장 아이콘(`search`)과 같은 계열이다.
 * 크기는 1em 이라 호스트의 `--empty-state-icon-size` 를 그대로 따른다.
 */
const glyph = (paths: SVGTemplateResult): TemplateResult => html`<svg
  class="glyph"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  focusable="false"
>${paths}</svg>`;

export const EMPTY_STATE_ICONS = {
  'error': glyph(svg`<path d="M12 9v4" /><path d="M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0" /><path d="M12 16h.01" />`),
  'no-access': glyph(svg`<path d="M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6" /><path d="M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0" /><path d="M8 11v-4a4 4 0 1 1 8 0v4" />`),
  'not-found': glyph(svg`<path d="M8 16l2 -6l6 -2l-2 6l-6 2" /><path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M12 3l0 2" /><path d="M12 19l0 2" /><path d="M3 12l2 0" /><path d="M19 12l2 0" />`),
  'no-results': glyph(svg`<path d="M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" /><path d="M21 21l-6 -6" />`),
  'no-data': glyph(svg`<path d="M14 3v4a1 1 0 0 0 1 1h4" /><path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2" />`),
} as const;
