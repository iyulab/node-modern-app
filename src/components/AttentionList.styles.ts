import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
    min-width: 0;
  }

  /* 줄들이 한 그리드를 나눠 쓴다(subgrid) — 행동 이름의 길이가 달라도 건수와 버튼이 줄을 넘어 같은 열에 선다. */
  .base {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto auto;
    column-gap: var(--u-space-md, 12px);
  }

  /* 띠 · 글 · 건수 · 행동 — 줄마다 같은 칸이라 건수와 버튼이 세로로 맞는다. 좁으면 글 칸이 줄어 줄을 바꾼다. */
  .item {
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: subgrid;
    grid-template-areas: 'rail text count action';
    align-items: center;
    padding-block: var(--u-space-md, 12px);
    border-block-start: 1px solid var(--u-border-color-weak, #EEEEEE);
  }
  .item:first-child {
    border-block-start: 0;
  }

  .rail {
    grid-area: rail;
    align-self: stretch;
    width: var(--u-space-xs, 6px);
    min-height: var(--u-space-2xl, 24px);
    border-radius: var(--u-radius-pill, 9999px);
    background: var(--_tone, var(--u-border-color, #E0E0E0));
  }

  .text {
    grid-area: text;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .title {
    font-size: var(--u-text-body-size, 14px);
    font-weight: var(--u-text-subtitle-weight, 600);
    line-height: var(--u-text-body-leading, 1.6);
    color: var(--u-txt-color, #212121);
  }
  .description {
    font-size: var(--u-text-caption-size, 12px);
    line-height: var(--u-text-caption-leading, 1.5);
    color: var(--u-txt-color-weak, #616161);
  }

  .count {
    grid-area: count;
    font-size: var(--u-text-title-size, 20px);
    font-weight: var(--u-text-title-weight, 700);
    line-height: var(--u-text-title-leading, 1.45);
    font-variant-numeric: tabular-nums;
    text-align: end;
    color: var(--_count, var(--u-txt-color, #212121));
  }

  .action-cell {
    grid-area: action;
    display: flex;
    justify-content: flex-end;
    align-items: center;
  }

  .item[data-tone='negative'] {
    --_tone: var(--u-danger-color, #D32F2F);
    --_count: var(--u-danger-color-strong, #C62828);
  }
  .item[data-tone='warning'] {
    --_tone: var(--u-warning-color, #FDD835);
    --_measure: var(--u-warning-color-strong, #8A4A00);
  }
  .item[data-tone='info'] {
    --_tone: var(--u-info-color, #1976D2);
    --_measure: var(--u-info-color-strong, #1565C0);
  }

  /* 줄의 끝 — 작은 막대들이 위, 끝말이 아래, 둘 다 끝 쪽에 붙는다. */
  .end {
    display: grid;
    justify-items: end;
    gap: var(--u-space-3xs, 2px);
    min-width: 0;
  }
  .trend {
    display: flex;
    align-items: flex-end;
    gap: var(--u-space-3xs, 2px);
    block-size: 1.125rem;
  }
  .tick {
    inline-size: 0.3125rem;
    block-size: max(15%, calc(var(--_v, 0) * 100%));
    background: var(--_tone, color-mix(in srgb, var(--u-txt-color, #212121) 24%, transparent));
  }

  .remark {
    font-size: var(--u-text-caption-size, 12px);
    font-weight: var(--u-text-caption-weight, 400);
    color: var(--u-txt-color-weaker, #757575);
  }

  /* 나눠 읽는 줄 — 건수가 앞에 서고, 그 옆 몫 막대가 건수의 속을 보인다. 띠는 그리지 않는다(색은 막대가 진다). */
  :host([appearance='breakdown']) .base {
    grid-template-columns: auto var(--attention-mix-width, 7.5rem) minmax(0, 1fr) auto;
  }
  :host([appearance='breakdown']) .item {
    grid-template-areas: 'count mix text action';
    padding-block: var(--u-space-sm, 8px);
  }
  :host([appearance='breakdown']) .rail {
    display: none;
  }
  :host([appearance='breakdown']) .count {
    min-inline-size: 2.25rem;
    font-size: var(--u-text-subtitle-size, 16px);
    color: var(--u-txt-color, #212121);
  }
  /* 좁은 자리 — 네 칸이 한 줄에 서면 글 칸이 한 글자 폭으로 줄어든다. 건수 옆에 글을 두고 몫 막대와 행동을 그 아래로 내린다. */
  :host([appearance='breakdown']) .base[data-stacked] {
    grid-template-columns: auto minmax(0, 1fr);
  }
  :host([appearance='breakdown']) .base[data-stacked] .item {
    grid-template-areas: 'count text' '. mix' '. action';
    align-items: start;
    row-gap: var(--u-space-xs, 6px);
  }
  :host([appearance='breakdown']) .base[data-stacked] :is(.action-cell, .remark) {
    justify-self: start;
  }
  .mix-cell {
    grid-area: mix;
    display: flex;
    flex-direction: column;
    gap: var(--u-space-3xs, 2px);
    min-width: 0;
  }
  .mix {
    display: flex;
    block-size: 0.5rem;
    border-radius: var(--u-radius-sm, 3px);
    overflow: hidden;
    background: var(--u-bg-color-active, #EEEEEE);
  }
  .share {
    flex: 0 0 0;
    background: color-mix(in srgb, var(--u-txt-color, #212121) 24%, transparent);
  }
  .share[data-tone='info'] { background: var(--u-info-color, #1976D2); }
  .share[data-tone='success'] { background: var(--u-success-color, #2E7D32); }
  .share[data-tone='warning'] { background: var(--u-warning-color, #FDD835); }
  .share[data-tone='danger'] { background: var(--u-danger-color, #D32F2F); }
  .mix-note {
    font-size: var(--u-text-overline-size, 11px);
    line-height: var(--u-text-overline-leading, 1.45);
    color: var(--u-txt-color-weaker, #757575);
    overflow-wrap: anywhere;
  }

  /* 수를 먼저 읽는 줄 — 건수가 긴급도 색으로 앞에 서고 띠는 그리지 않는다(색은 숫자가 진다). */
  :host([appearance='lead']) .base {
    grid-template-columns: auto minmax(0, 1fr) auto;
  }
  :host([appearance='lead']) .item {
    grid-template-areas: 'count text action';
  }
  :host([appearance='lead']) .rail {
    display: none;
  }
  :host([appearance='lead']) .item[data-tone='warning'] {
    --_count: var(--attention-warning-count-color, var(--u-txt-color, #212121));
  }
  :host([appearance='lead']) .count {
    min-inline-size: 2.5rem;
    padding-inline-start: var(--u-space-md, 12px);
  }

  /* 좁은 자리의 lead — 앞머리 칸이 글 칸을 한 낱말 폭으로 줄인다. 건수(말과 막대)를 위에 한 줄로, 글을 그 아래 온 폭으로. */
  :host([appearance='lead']) .base[data-stacked] {
    grid-template-columns: minmax(0, 1fr) auto;
  }
  :host([appearance='lead']) .base[data-stacked] .item {
    grid-template-areas: 'count action' 'text action';
    row-gap: var(--u-space-3xs, 2px);
  }
  :host([appearance='lead']) .base[data-stacked] .count {
    display: flex;
    align-items: center;
    gap: var(--u-space-sm, 8px);
    min-inline-size: 0;
    text-align: start;
  }
  :host([appearance='lead']) .base[data-stacked] .text {
    padding-inline-start: var(--u-space-md, 12px);
  }
  :host([appearance='lead']) .base[data-stacked] .level {
    flex: 0 0 4rem;
    margin: 0;
  }
  /* 고르는 줄의 끝말은 옆 상세가 말한다 — 좁은 자리에서는 화살표만 남긴다. */
  :host([appearance='lead'][selectable]) .base[data-stacked] .end {
    display: none;
  }

  /* 고를 수 있는 줄 — 줄 전체가 단추다. 칸은 그대로 나눠 쓰고(subgrid), 고른 줄은 면으로 선다. */
  :host([selectable]) .item {
    padding-block: 0;
  }
  .row {
    all: unset;
    box-sizing: border-box;
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: subgrid;
    grid-template-areas: inherit;
    align-items: center;
    padding-block: var(--u-space-md, 12px);
    cursor: pointer;
  }
  .row:hover,
  .item[data-selected] .row {
    background: var(--u-bg-color-hover, #F5F5F5);
  }
  .item[data-selected] .row {
    background: var(--attention-selected-bg, var(--u-bg-color-hover, #F5F5F5));
    box-shadow: inset var(--u-space-3xs, 2px) 0 0 var(--u-primary-color, #1976D2);
  }
  .row .action-cell {
    padding-inline-end: var(--u-space-sm, 8px);
  }
  .row:focus-visible {
    outline: 0.125rem solid var(--u-primary-color-weak, #2196F3);
    outline-offset: -0.125rem;
  }
  .row .action-cell {
    align-items: center;
    gap: var(--u-space-sm, 8px);
  }
  .chevron {
    color: var(--u-txt-color-weaker, #757575);
  }

  /* 묶음 — 같은 이름의 줄들이 한 머리 아래. 칸은 그대로 나눠 쓴다(subgrid). 머리는 스크롤하는 조상에 붙는다. */
  .group,
  .group-items {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: subgrid;
  }
  .group-head {
    grid-column: 1 / -1;
    position: sticky;
    inset-block-start: 0;
    z-index: 1;
    display: flex;
    align-items: baseline;
    gap: var(--u-space-sm, 8px);
    padding: var(--u-space-xs, 6px) var(--u-space-md, 12px);
    background: var(--u-bg-color-raised, #FAFAFA);
    border-block: 1px solid var(--u-border-color-weak, #EEEEEE);
    font-size: var(--u-text-caption-size, 12px);
    line-height: var(--u-text-caption-leading, 1.5);
  }
  .group:first-child .group-head {
    border-block-start: 0;
  }
  .group-name {
    font-weight: var(--u-text-subtitle-weight, 600);
    color: var(--u-txt-color, #212121);
  }
  .group-count {
    font-variant-numeric: tabular-nums;
    color: var(--u-txt-color-weak, #616161);
  }

  /* 건수 자리의 말 — 수의 크기가 아니라 글의 크기로, 앞에서부터 읽힌다. */
  .count[data-measure] {
    font-size: var(--u-text-label-size, 13px);
    font-weight: var(--u-text-label-weight, 600);
    line-height: var(--u-text-label-leading, 1.5);
    text-align: start;
    color: var(--_measure, var(--_count, var(--u-txt-color, #212121)));
  }
  /* 고른 줄의 면은 바탕보다 짙다 — 색을 띤 글자를 본문 글자 쪽으로 조금 옮겨 대비를 지킨다(밝은 · 어두운 테마 모두). */
  .item[data-selected] .count {
    color: color-mix(in oklab, var(--_count, var(--u-txt-color, #212121)) 80%, var(--u-txt-color, #212121));
  }
  .item[data-selected]:not([data-idle]) .count[data-measure] {
    color: color-mix(in oklab, var(--_measure, var(--_count, var(--u-txt-color, #212121))) 80%, var(--u-txt-color, #212121));
  }

  /* 가는 막대 — 얼마나 찼는가. */
  .level {
    display: block;
    block-size: var(--u-space-3xs, 2px);
    margin-block-start: var(--u-space-2xs, 4px);
    border-radius: var(--u-radius-pill, 9999px);
    background: linear-gradient(to right, var(--_tone, var(--u-txt-color-weaker, #757575)) calc(var(--_level, 0) * 100%), var(--u-border-color-weak, #EEEEEE) 0);
  }
  :host(:dir(rtl)) .level {
    background: linear-gradient(to left, var(--_tone, var(--u-txt-color-weaker, #757575)) calc(var(--_level, 0) * 100%), var(--u-border-color-weak, #EEEEEE) 0);
  }

  /* 할 일이 없는 줄 — 남지만 물러선다: «없음» 도 사실이다. */
  .item[data-idle] .title,
  .item[data-idle] .count {
    color: var(--u-txt-color-weaker, #757575);
  }
`;
