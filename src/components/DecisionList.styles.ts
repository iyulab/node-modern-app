import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
    min-width: 0;
  }

  .base {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .item {
    position: relative;
    display: grid;
    gap: var(--u-space-xs, 6px);
    padding: var(--u-space-md, 12px) var(--decision-padding-inline, var(--u-space-lg, 16px));
    border-block-end: 1px solid var(--u-border-color-weak, #EEEEEE);
  }
  .item:hover {
    background: var(--u-bg-color-hover, #F5F5F5);
  }
  .item[data-selected] {
    background: var(--decision-selected-bg, var(--u-bg-color-hover, #F5F5F5));
    box-shadow: inset var(--u-space-3xs, 2px) 0 0 var(--u-primary-color, #1976D2);
  }
  :host(:dir(rtl)) .item[data-selected] {
    box-shadow: inset calc(-1 * var(--u-space-3xs, 2px)) 0 0 var(--u-primary-color, #1976D2);
  }

  /* 줄 어디를 눌러도 고른다 — 제목 단추의 표적을 줄 전체로 넓히고, 답과 행동은 그 위에 선다. */
  .head {
    all: unset;
    display: flex;
    align-items: center;
    gap: var(--u-space-md, 12px);
    min-block-size: max(1.5rem, var(--u-target-size, 0px));
    cursor: pointer;
  }
  .head::after {
    content: '';
    position: absolute;
    inset: 0;
  }
  .head:focus-visible::after {
    outline: 0.125rem solid var(--u-primary-color-weak, #2196F3);
    outline-offset: -0.125rem;
  }
  .title {
    flex: 1 1 auto;
    min-width: 0;
    font-size: var(--u-text-body-size, 14px);
    font-weight: var(--u-text-subtitle-weight, 600);
    line-height: var(--u-text-body-leading, 1.6);
    color: var(--u-txt-color, #212121);
    overflow-wrap: anywhere;
  }
  .measure {
    flex: none;
    font-size: var(--u-text-label-size, 13px);
    font-variant-numeric: tabular-nums;
    color: var(--u-txt-color-weak, #616161);
  }
  .description {
    margin: 0;
    font-size: var(--u-text-label-size, 13px);
    line-height: var(--u-text-label-leading, 1.5);
    color: var(--u-txt-color-weak, #616161);
    overflow-wrap: anywhere;
  }

  .options {
    position: relative;
    display: grid;
    gap: var(--u-space-xs, 6px);
    margin-block-start: var(--u-space-3xs, 2px);
  }
  .option {
    all: unset;
    box-sizing: border-box;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    column-gap: var(--u-space-sm, 8px);
    min-block-size: max(2.25rem, var(--u-target-size, 0px));
    padding: var(--u-space-xs, 6px) var(--u-space-md, 12px);
    border: 1px solid var(--u-border-color, #E0E0E0);
    border-radius: var(--u-radius-md, 4px);
    background: var(--u-bg-color, #FFFFFF);
    font-size: var(--u-text-label-size, 13px);
    font-weight: var(--u-text-label-weight, 600);
    line-height: var(--u-text-label-leading, 1.5);
    color: var(--u-txt-color, #212121);
    cursor: pointer;
  }
  .option:hover {
    border-color: var(--u-primary-color, #1976D2);
  }
  .option:focus-visible {
    outline: 0.125rem solid var(--u-primary-color-weak, #2196F3);
    outline-offset: 0.0625rem;
  }
  .option-label {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .note {
    margin-inline-start: auto;
    font-size: var(--u-text-caption-size, 12px);
    font-weight: var(--u-text-caption-weight, 400);
    color: var(--u-txt-color-weak, #616161);
  }
  kbd {
    display: inline-grid;
    place-items: center;
    min-inline-size: 1.25rem;
    block-size: 1.25rem;
    border: 1px solid var(--u-border-color, #E0E0E0);
    border-radius: var(--u-radius-sm, 3px);
    font-family: var(--u-font-mono, ui-monospace, 'Cascadia Code', Consolas, 'Source Code Pro', Menlo, Monaco, 'Courier New', monospace);
    font-size: var(--u-text-overline-size, 11px);
    color: var(--u-txt-color-weak, #616161);
  }

  .settled {
    display: flex;
    align-items: center;
    gap: var(--u-space-xs, 6px);
    font-size: var(--u-text-label-size, 13px);
    line-height: var(--u-text-label-leading, 1.5);
    color: var(--u-success-color-strong, #1B5E20);
  }
  .settled u-icon {
    flex: none;
  }
  .settled span {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .undo {
    position: relative;
    margin-inline-start: auto;
  }
  .item[data-settled] .title {
    font-weight: var(--u-text-body-weight, 400);
    color: var(--u-txt-color-weak, #616161);
  }
  .action {
    position: relative;
    justify-self: start;
  }

  /* 다 펴 둔 모양 — 물음이 왼쪽, 답이 오른쪽. 곁에 설 자리가 없으면 답이 아래로 넘어간다. 고르는 줄이 없으니 줄은 눌리지 않는다. */
  :host([appearance="open"]) .item {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--u-space-sm, 8px) var(--u-space-xl, 20px);
  }
  :host([appearance="open"]) .item:hover {
    background: none;
  }
  :host([appearance="open"]) .text {
    flex: 1 1 20rem;
    min-width: 0;
  }
  :host([appearance="open"]) .measure {
    margin-inline-start: var(--u-space-sm, 8px);
  }
  :host([appearance="open"]) .description {
    max-inline-size: 62ch;
  }
  :host([appearance="open"]) .options {
    display: flex;
    flex-wrap: wrap;
    margin: 0;
  }
  :host([appearance="open"]) .option {
    justify-content: center;
    text-align: center;
  }
  :host([appearance="open"]) .settled {
    flex: 1 1 100%;
    color: var(--u-txt-color, #212121);
  }
  :host([appearance="open"]) .settled u-icon {
    color: var(--u-success-color-strong, #1B5E20);
  }

  /* 손가락으로 누르는 화면 — 숫자 키가 없고, 답은 손가락 크기다. */
  @media (hover: none) and (pointer: coarse) {
    kbd { display: none; }
    .option { min-block-size: max(2.75rem, var(--u-target-size, 0px)); }
    :host([appearance="open"]) .options { flex: 1 1 100%; }
    :host([appearance="open"]) .option { flex: 1 1 auto; }
  }
`;
