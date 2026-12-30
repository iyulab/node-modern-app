// @vitest-environment happy-dom
import { describe, it, expect } from 'vitest';

/** `@iyulab/modern-app/app` is the shell alone: importing it must not register the page parts. */
describe('the /app entry', () => {
  it('registers no page part but the empty state of the failure screen; the package root adds them', async () => {
    const shell = await import('../src/shell.js');
    expect(shell.app).toBe(shell.default);
    expect(customElements.get('u-empty-state')).toBeDefined();
    const parts = ['u-page-header', 'u-group-box', 'u-info-section', 'u-info-field', 'u-timeline', 'u-action-bar',
      'u-master-detail-layout', 'u-side-panel', 'u-wizard', 'u-stage-flow', 'u-attention-list', 'u-decision-list', 'u-inline-edit'];
    expect(parts.filter((tag) => customElements.get(tag))).toEqual([]);
    const root = await import('../src/index.js');
    expect(parts.filter((tag) => !customElements.get(tag))).toEqual([]);
    expect(Object.keys(shell).filter((name) => !(name in root))).toEqual([]);
    expect(root.app).toBe(shell.app);
  }, 30_000);
});
