import { describe, it, expect, afterEach } from 'vitest';
import '../../src/components/EmptyState.js';
import type { EmptyState } from '../../src/components/EmptyState.js';

/** `u-empty-state` — the size and the measure of the description are the app's to set; unset they change nothing. */

afterEach(() => { document.body.innerHTML = ''; });

const description = async (style = ''): Promise<HTMLElement> => {
  document.body.innerHTML = `<div style="width:900px"><u-empty-state style="${style}" title="Nothing waits" description="${'Orders that reach this step line up here. '.repeat(6)}"></u-empty-state></div>`;
  const el = document.querySelector('u-empty-state') as EmptyState;
  await el.updateComplete;
  return el.shadowRoot!.querySelector('.description')!;
};

describe('u-empty-state description', () => {
  it('is the caption step with no limit of its own by default', async () => {
    const cs = getComputedStyle(await description());
    expect([cs.fontSize, cs.maxInlineSize]).toEqual(['12px', 'none']);
  });

  it('takes the size and the longest line from the app', async () => {
    const el = await description('--empty-state-description-size:14px;--empty-state-description-measure:300px');
    expect(getComputedStyle(el).fontSize).toBe('14px');
    expect(el.getBoundingClientRect().width).toBeLessThanOrEqual(300);
    expect(el.getBoundingClientRect().height).toBeGreaterThan(60);
  });
});
