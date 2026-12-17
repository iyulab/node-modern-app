import { describe, it, expect, afterEach } from 'vitest';
import '../../src/components/PageHeader.js';

/** `u-page-header` — badges in the `status` slot are set apart by the header, however the markup around them is spaced. */

afterEach(() => { document.body.innerHTML = ''; });

describe('u-page-header — several badges', () => {
  it('stand apart by the same space, and one badge stands where it stood', async () => {
    document.body.innerHTML = '<div style="width:900px"><u-page-header heading="Mir"><b slot="status">D-1</b><b slot="status">Ready</b> <b slot="status">Unbilled</b></u-page-header></div>';
    const el = document.querySelector('u-page-header') as HTMLElement & { updateComplete: Promise<unknown> };
    await el.updateComplete;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const [a, b, c] = [...document.querySelectorAll('b')].map((e) => e.getBoundingClientRect());
    expect(b.left - a.right).toBeCloseTo(6, 0);
    expect(c.left - b.right).toBeCloseTo(6, 0);
    const title = el.shadowRoot!.querySelector('[part="title"]')!.getBoundingClientRect();
    expect(Math.abs(a.top + a.height / 2 - (title.top + title.height / 2))).toBeLessThan(3);
  });
});
