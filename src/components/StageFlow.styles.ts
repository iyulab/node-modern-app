import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
    min-width: 0;
  }

  /* 단계는 같은 폭의 칸으로 늘어서고, 칸이 --stage-flow-min-width 보다 좁아지면 다음 줄로 넘어간다.
     크기 containment(@container)를 두지 않는다 — 호스트가 그리드 · 플렉스 안에서 자기 내용으로 폭을 정할 수 있어야 한다. */
  .base {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(var(--stage-flow-min-width, 7rem), 1fr));
    gap: var(--u-space-lg, 16px) 0;
  }

  .item {
    --_count-block: calc(var(--u-text-display-size, 26px) * var(--u-text-display-leading, 1.4));
    position: relative;
    min-width: 0;
    padding-inline-end: var(--u-space-md, 12px);
  }

  /* 단계 사이 흐름 표시 — 앞 단계의 막대 칸 끝에 놓는 꺾쇠. 줄이 바뀐 첫 칸에도 남지만 순서를 해치지 않는다. */
  .item + .item::before {
    content: '';
    position: absolute;
    inset-inline-start: calc(var(--u-space-xs, 6px) * -1.5);
    top: calc(var(--_count-block) + var(--stage-flow-bar-height, 6.5rem) * 0.5);
    width: 0.45rem;
    height: 0.45rem;
    border-block-start: 0.125rem solid var(--u-txt-color-weaker, #757575);
    border-inline-end: 0.125rem solid var(--u-txt-color-weaker, #757575);
    transform: rotate(45deg);
  }
  :host(:dir(rtl)) .item + .item::before {
    transform: rotate(-135deg);
  }

  .stage {
    display: grid;
    grid-template-areas:
      'count'
      'well'
      'label'
      'description'
      'note'
      'remark'
      'extra';
    grid-template-rows: var(--_count-block) var(--stage-flow-bar-height, 6.5rem) auto auto auto auto auto;
    min-width: 0;
    color: inherit;
    text-decoration: none;
    border-radius: var(--u-radius-md, 4px);
  }

  a.stage:hover .bar:not([data-empty]) {
    filter: brightness(0.92);
  }
  a.stage:hover .label {
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  a.stage:focus-visible {
    outline: 0.125rem solid var(--u-primary-color-weak, #2196F3);
    outline-offset: 0.25rem;
  }

  .count {
    grid-area: count;
    align-self: end;
    font-size: var(--u-text-display-size, 26px);
    font-weight: var(--u-text-display-weight, 700);
    line-height: var(--u-text-display-leading, 1.4);
    font-variant-numeric: tabular-nums;
    color: var(--u-txt-color, #212121);
    white-space: nowrap;
  }
  .unit {
    margin-inline-start: var(--u-space-3xs, 2px);
    font-size: var(--u-text-label-size, 13px);
    font-weight: var(--u-text-body-weight, 400);
    color: var(--u-txt-color-weak, #616161);
  }
  .figure {
    letter-spacing: var(--u-text-display-tracking, -0.02em);
  }

  /* 막대 칸 — 아래 기준선 위에 비율만큼 선다. 0 은 기준선만 남긴다(«없음» 도 자리를 가진다). */
  .well {
    grid-area: well;
    display: flex;
    align-items: flex-end;
    margin-block: var(--u-space-sm, 8px);
    border-block-end: 0.125rem solid var(--_ink, var(--u-txt-color, #212121));
  }
  .bar {
    display: block;
    width: 100%;
    height: calc(var(--_ratio, 0) * 100%);
    min-height: 0;
    background: var(--_ink, var(--u-txt-color, #212121));
    border-start-start-radius: var(--u-radius-sm, 3px);
    border-start-end-radius: var(--u-radius-sm, 3px);
    transition: height var(--u-duration-slow, 320ms) ease;
  }
  .bar[data-empty] {
    background: transparent;
  }

  .label {
    grid-area: label;
    font-size: var(--u-text-label-size, 13px);
    font-weight: var(--u-text-label-weight, 600);
    line-height: var(--u-text-label-leading, 1.5);
    color: var(--u-txt-color, #212121);
    overflow-wrap: anywhere;
  }
  .index {
    margin-inline-end: var(--u-space-xs, 6px);
    font-size: var(--u-text-caption-size, 12px);
    font-weight: var(--u-text-body-weight, 400);
    font-variant-numeric: tabular-nums;
    color: var(--u-txt-color-weak, #616161);
  }
  .description {
    grid-area: description;
    margin-block-start: var(--u-space-3xs, 2px);
    font-size: var(--u-text-caption-size, 12px);
    line-height: var(--u-text-caption-leading, 1.5);
    font-variant-numeric: tabular-nums;
    color: var(--u-txt-color-weak, #616161);
  }
  .note {
    grid-area: note;
    justify-self: start;
    margin-block-start: var(--u-space-xs, 6px);
    padding: var(--u-space-3xs, 2px) var(--u-space-sm, 8px);
    border-radius: var(--u-radius-pill, 9999px);
    font-size: var(--u-text-caption-size, 12px);
    font-weight: var(--u-text-label-weight, 600);
    line-height: var(--u-text-caption-leading, 1.5);
    /* 옅은 톤 바탕 위 진한 톤 글자 — 칸의 수 · 막대가 이미 톤을 칠하므로 표지는 그것을 이기지 않고 까닭을 읽힌다. */
    background: var(--_soft, var(--u-bg-color-hover, #F5F5F5));
    color: var(--_strong, var(--u-txt-color, #212121));
  }

  .remark {
    grid-area: remark;
    margin-block-start: var(--u-space-3xs, 2px);
    font-size: var(--u-text-caption-size, 12px);
    line-height: var(--u-text-caption-leading, 1.5);
    font-variant-numeric: tabular-nums;
    color: var(--u-txt-color-weak, #616161);
  }
  .remark[data-tone='warning'] {
    font-weight: var(--u-text-label-weight, 600);
    color: var(--u-warning-color-strong, #8A4A00);
  }
  .remark[data-tone='negative'] {
    font-weight: var(--u-text-label-weight, 600);
    color: var(--u-danger-color-strong, #C62828);
  }

  /* 톤 — 막대 · 기준선 · 수 · 알약이 함께 바뀐다. 알약 글자가 색만으로 전하지 않게 이유를 말한다. */
  .item[data-tone='warning'] {
    --_ink: var(--u-warning-color, #FDD835);
  }
  .note[data-tone='neutral'] {
    --_soft: var(--u-bg-color-hover, #F5F5F5);
    --_strong: var(--u-txt-color, #212121);
  }
  .note[data-tone='warning'] {
    --_soft: var(--u-warning-bg-color, #FFF59D);
    --_strong: var(--u-warning-color-strong, #8A4A00);
  }
  .note[data-tone='negative'] {
    --_soft: var(--u-danger-bg-color, #FFEBEE);
    --_strong: var(--u-danger-color-strong, #C62828);
  }
  .item[data-tone='warning'] .count {
    color: var(--u-warning-color-strong, #8A4A00);
  }
  .item[data-tone='negative'] {
    --_ink: var(--u-danger-color, #D32F2F);
  }
  .item[data-tone='negative'] .count {
    color: var(--u-danger-color-strong, #C62828);
  }
  /* 빈 단계 — 수가 옅어져 «여기는 비었다» 가 먼저 읽힌다(0 도 자리는 그대로). 톤보다 뒤에 둬 이긴다. */
  .item[data-empty] .count {
    color: var(--u-txt-color-weaker, #757575);
  }

  /* 표의 더미 — 막대 칸과 같은 높이 안에서 바닥부터 쌓인다. 기준선은 긋지 않는다(더미가 스스로 바닥을 만든다). */
  .well[data-pile] {
    border-block-end: 0;
  }
  .pile {
    inline-size: 100%;
    block-size: var(--stage-flow-bar-height, 6.5rem);
  }
  .extra {
    grid-area: extra;
    display: block;
    min-width: 0;
  }

  /* 고를 수 있는 단계 — 단추의 기본 모양을 걷고 칸 전체가 눌린다. */
  button.stage {
    inline-size: 100%;
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  button.stage:focus-visible {
    outline: 0.125rem solid var(--u-primary-color-weak, #2196F3);
    outline-offset: 0.25rem;
  }
  .item[data-selected] .label {
    text-decoration: underline;
    text-decoration-thickness: 0.125rem;
    text-underline-offset: 0.3em;
  }

  /* 칸 모양 — 이름이 위, 수 · 보조 줄 · 그림 · 덧말이 아래로. 칸 사이는 선이고, 고른 칸은 위에 굵은 선과 면을 갖는다. */
  :host([appearance='cells']) .base {
    gap: 0;
  }
  :host([appearance='cells']) .item {
    padding: 0;
    border-inline-start: 1px solid var(--u-border-color-weak, #EEEEEE);
  }
  :host([appearance='cells']) .item:first-child {
    border-inline-start: 0;
  }
  :host([appearance='cells']) .item + .item::before {
    content: none;
  }
  :host([appearance='cells']) .stage {
    grid-template-columns: minmax(0, 1fr) auto auto;
    grid-template-areas:
      'label note remark'
      'count count count'
      'description description description'
      'well well well'
      'extra extra extra';
    grid-template-rows: auto auto minmax(calc(var(--u-text-caption-size, 12px) * var(--u-text-caption-leading, 1.5)), auto) auto auto;
    align-content: start;
    box-sizing: border-box;
    block-size: 100%;
    padding: var(--u-space-md, 12px) var(--u-space-lg, 16px);
    border-block-start: 0.125rem solid transparent;
    border-radius: 0;
  }
  /* 높이가 0 이면 여백도 0 — 그림이 통째로 접힌다(min). */
  :host([appearance='cells']) .well {
    margin-block: min(var(--u-space-md, 12px), var(--stage-flow-bar-height, 6.5rem));
  }
  /* 높이가 0 일 때만 표를 잘라 감춘다 — 0 보다 크면 위쪽 값이 큰 음수라 아무것도 자르지 않는다.
     display 로 감추지 않는 것은 더미의 읽히는 이름을 남기기 위해서다. */
  :host([appearance='cells']) .pile {
    clip-path: inset(calc(100% - var(--stage-flow-bar-height, 6.5rem) * 9999) -100vmax -100vmax);
  }
  /* 덧말이 있으면 알약은 이름 곁으로 오고 덧말이 줄 끝에 선다. */
  :host([appearance='cells']) .item[data-remark] .stage {
    grid-template-columns: minmax(min-content, max-content) auto minmax(min-content, 1fr);
  }
  /* 줄 전체를 쓰는 것(수 · 보조 줄 · 슬롯)은 열 폭에 자기 폭을 보태지 않는다 — 보태면 이름이 글자 하나 폭까지 밀린다. */
  :host([appearance='cells']) .base:not([data-stacked]) .item[data-remark] .stage > :is(.count, .figures, .description, .extra) {
    inline-size: 0;
    min-inline-size: 100%;
  }
  :host([appearance='cells']) .remark {
    align-self: center;
    margin: 0;
    margin-inline-start: var(--u-space-xs, 6px);
    text-align: end;
  }
  /* 수 옆의 보조 줄 — 좁으면 다음 줄로 넘어간다. */
  .figures {
    grid-area: count;
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: var(--u-space-2xs, 4px);
    min-width: 0;
  }
  :host([appearance='cells'][description-placement='beside']) .stage {
    grid-template-areas:
      'label note remark'
      'count count count'
      'well well well'
      'extra extra extra';
    grid-template-rows: auto auto auto auto;
  }
  .figures .description::before {
    content: '· ';
    content: '· ' / '';
  }
  :host([appearance='cells']) .count {
    align-self: auto;
  }
  /* 톤의 까닭은 이름 줄 끝에 — 칸의 높이를 바꾸지 않아 이웃 칸과 그림의 바닥이 맞는다. */
  :host([appearance='cells']) .note {
    align-self: center;
    justify-self: end;
    margin: 0;
    margin-inline-start: var(--u-space-xs, 6px);
    padding-block: 0;
  }
  :host([appearance='cells']) .well {
    block-size: var(--stage-flow-bar-height, 6.5rem);
  }
  /* 보조 줄이 없는 칸도 같은 높이의 줄을 갖는다 — 줄 사이 여백을 두면 있는 칸만 그만큼 내려간다. */
  :host([appearance='cells']) .description {
    margin: 0;
  }
  :host([appearance='cells']) .item[data-selected] .stage {
    border-block-start-color: var(--u-txt-color, #212121);
    background: var(--u-bg-color-raised, #FAFAFA);
  }
  :host([appearance='cells']) .item[data-selected] .label {
    text-decoration: none;
  }
  :host([appearance='cells']) button.stage:hover {
    background: var(--u-bg-color-hover, #F5F5F5);
  }
  :host([appearance='cells']) button.stage:focus-visible {
    outline-offset: -0.125rem;
  }

  /* 좁은 폭의 칸 — 세로 줄. 이름과 보조 줄이 왼쪽, 수가 오른쪽에 두 줄 높이로, 더미는 그 아래 가로로 훑는다.
     단계의 슬롯은 보조 줄 옆에 선다 — 줄마다 읽을 글이 한 덩어리로 모이고 더미가 그 줄을 닫는다. */
  :host([appearance='cells']) .base[data-stacked] {
    grid-template-columns: minmax(0, 1fr);
  }
  :host([appearance='cells']) .base[data-stacked] .item {
    border-inline-start: 0;
    border-block-start: 1px solid var(--u-border-color-weak, #EEEEEE);
  }
  :host([appearance='cells']) .base[data-stacked] .item:first-child {
    border-block-start: 0;
  }
  :host([appearance='cells']) .base[data-stacked] .stage {
    grid-template-areas:
      'label note remark count'
      'description extra extra count'
      'well well well well';
    grid-template-columns: auto auto minmax(0, 1fr) auto;
    grid-template-rows: auto auto auto;
    padding: var(--u-space-sm, 8px) var(--u-space-lg, 16px);
    border-block-start: 0;
    border-inline-start: 0.1875rem solid transparent;
  }
  :host([appearance='cells']) .base[data-stacked] .remark {
    text-align: start;
  }
  :host([appearance='cells']) .base[data-stacked] .figures {
    align-self: center;
    justify-content: flex-end;
  }
  :host([appearance='cells']) .base[data-stacked] .note {
    justify-self: start;
  }
  :host([appearance='cells']) .base[data-stacked] .count {
    align-self: center;
  }
  :host([appearance='cells']) .base[data-stacked] .extra {
    align-self: baseline;
    margin-inline-start: var(--u-space-xs, 6px);
  }
  :host([appearance='cells']) .base[data-stacked] .description {
    align-self: baseline;
  }
  :host([appearance='cells']) .base[data-stacked] .well {
    block-size: auto;
    max-block-size: calc(var(--stage-flow-bar-height, 6.5rem) * 9999);
    margin-block: min(var(--u-space-xs, 6px), var(--stage-flow-bar-height, 6.5rem)) 0;
  }
  :host([appearance='cells']) .base[data-stacked] .pile {
    --unit-chart-mark-size: var(--u-space-xs, 6px);
    block-size: auto;
  }
  :host([appearance='cells']) .base[data-stacked] .item[data-selected] .stage {
    border-inline-start-color: var(--u-txt-color, #212121);
  }

  @media (prefers-reduced-motion: reduce) {
    .bar {
      transition: none;
    }
  }
`;
