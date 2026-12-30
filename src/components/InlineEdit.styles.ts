import { css } from 'lit';

export const styles = css`
  :host {
    display: block;
    min-width: 0;
    container-type: inline-size;
  }
  :host([hidden]) {
    display: none;
  }

  .base {
    position: relative;
    display: grid;
    grid-template-columns: var(--inline-edit-label-width, 8.5rem) minmax(0, 1fr) auto;
    align-items: center;
    column-gap: var(--u-space-md, 12px);
    min-block-size: 2.625rem;
    padding-inline: var(--inline-edit-padding-inline, var(--u-space-lg, 16px));
    border-block-end: 1px solid var(--u-border-color-weak, #EEEEEE);
  }

  /* 바꾸고 아직 저장하지 않은 줄 · 틀린 줄 — 시작 쪽 가장자리의 띠 */
  :host([was]) .base::before,
  :host([invalid]:not([invalid=""])) .base::before {
    content: '';
    position: absolute;
    inset-block: var(--u-space-xs, 6px);
    inset-inline-start: 0;
    inline-size: var(--u-space-2xs, 4px);
    border-start-end-radius: var(--u-radius-sm, 3px);
    border-end-end-radius: var(--u-radius-sm, 3px);
    background: var(--u-txt-color, #212121);
  }
  :host([invalid]:not([invalid=""])) .base::before {
    background: var(--u-danger-color, #D32F2F);
  }

  .label {
    min-width: 0;
    font-size: var(--u-text-label-size, 13px);
    line-height: var(--u-text-label-leading, 1.5);
    color: var(--u-txt-color-weak, #616161);
    overflow-wrap: anywhere;
  }

  .value {
    all: unset;
    box-sizing: border-box;
    justify-self: start;
    max-inline-size: 100%;
    font-size: var(--u-text-body-size, 14px);
    font-weight: var(--u-text-label-weight, 600);
    line-height: var(--u-text-label-leading, 1.5);
    color: var(--u-txt-color, #212121);
    overflow-wrap: anywhere;
  }
  button.value {
    min-inline-size: max(1.5rem, var(--u-target-size, 0px));
    min-block-size: max(1.875rem, var(--u-target-size, 0px));
    margin-inline-start: calc(-1 * var(--u-space-sm, 8px));
    padding: var(--u-space-3xs, 2px) var(--u-space-sm, 8px);
    border: 1px solid transparent;
    border-radius: var(--u-radius-md, 4px);
    cursor: text;
  }
  button.value:hover {
    border-color: var(--u-border-color, #E0E0E0);
    background: var(--u-bg-color-hover, #F5F5F5);
  }
  button.value:focus-visible {
    outline: 0.125rem solid var(--u-primary-color-weak, #2196F3);
    outline-offset: 0.0625rem;
  }
  /* 저장 안 한 값은 굵기로도 말한다 */
  :host([was]) .value {
    font-weight: var(--u-text-title-weight, 700);
  }
  .was {
    margin-inline-end: var(--u-space-xs, 6px);
    font-weight: var(--u-text-body-weight, 400);
    color: var(--u-txt-color-weak, #616161);
  }
  .none {
    font-weight: var(--u-text-body-weight, 400);
    color: var(--u-txt-color-weak, #616161);
  }

  .editor {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--u-space-xs, 6px);
    min-width: 0;
    margin-inline-start: calc(-1 * var(--u-space-sm, 8px));
    padding-block: var(--u-space-3xs, 2px);
  }

  .meta {
    display: flex;
    align-items: center;
    gap: var(--u-space-xs, 6px);
    font-size: var(--u-text-caption-size, 12px);
    line-height: var(--u-text-caption-leading, 1.5);
    color: var(--u-txt-color-weak, #616161);
    white-space: nowrap;
  }

  .invalid {
    grid-column: 2 / -1;
    margin: 0 0 var(--u-space-sm, 8px);
    font-size: var(--u-text-caption-size, 12px);
    line-height: var(--u-text-caption-leading, 1.5);
    color: var(--u-danger-color-strong, #C62828);
    overflow-wrap: anywhere;
  }

  /* 좁은 자리 — 이름과 곁말이 한 줄, 값이 그 아래 */
  @container (max-width: 26rem) {
    .base {
      grid-template-columns: minmax(0, 1fr) auto;
      padding-block: var(--u-space-xs, 6px);
    }
    .value, .editor, .invalid { grid-column: 1 / -1; }
    .meta { grid-area: 1 / 2; }
    .editor { margin-inline-start: 0; }
    button.value { margin-inline-start: 0; justify-self: stretch; border-color: var(--u-border-color, #E0E0E0); }
    .invalid { margin-block: var(--u-space-2xs, 4px) 0; }
  }

  /* 손가락으로 누르는 화면 — 얹어 볼 수 없으니 고칠 수 있는 값은 테로 말한다 */
  @media (hover: none) and (pointer: coarse) {
    button.value {
      min-block-size: max(2.75rem, var(--u-target-size, 0px));
      border-color: var(--u-border-color, #E0E0E0);
    }
  }
`;
