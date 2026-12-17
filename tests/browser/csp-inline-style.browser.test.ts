import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import '../../src/components/AttentionList.js';
import '../../src/components/InfoSection.js';
import '../../src/components/StageFlow.js';
import '../../src/layouts/SidebarLayout.js';

/**
 * A page whose policy refuses inline style attributes (`style-src 'self'`) still gets bar lengths, column widths and the
 * phone panel's place. The policy is added by a `<meta>` for attributes only, because the test runner adds `<style>` elements.
 */
const violations: string[] = [];
const settle = () => new Promise((r) => setTimeout(r, 250));

beforeAll(() => {
  const meta = document.createElement('meta');
  meta.httpEquiv = 'Content-Security-Policy';
  meta.content = "style-src-attr 'none'";
  document.head.append(meta);
  document.addEventListener('securitypolicyviolation', (e) => violations.push(`${e.effectiveDirective} ${e.sample}`));
});
afterEach(() => { document.body.replaceChildren(); violations.length = 0; });

const CASES: { tag: string; set: Record<string, unknown>; drawn: string; property: string; value: string; drawsSibling?: boolean }[] = [
  {
    tag: 'u-attention-list', drawn: '.level', property: '--_level', value: '0.5',
    set: { items: [{ label: 'Late', count: 3, level: 0.5, trend: [1, 2], shares: [{ label: 'A', count: 2 }, { count: 1 }] }] },
  },
  {
    tag: 'u-attention-list', drawn: '.share', property: 'flex-grow', value: '2',
    set: { appearance: 'breakdown', items: [{ label: 'Late', count: 3, shares: [{ label: 'A', count: 2 }, { count: 1 }] }] },
  },
  { tag: 'u-info-section', set: { min: 200 }, drawn: '.grid', property: '--info-min', value: '200px' },
  { tag: 'u-stage-flow', set: { items: [{ label: 'Cut', count: 2 }, { label: 'Sew', count: 4 }] }, drawn: '.bar', property: '--_ratio', value: '0.5' },
  {
    tag: 'u-sidebar-layout', drawsSibling: true, drawn: '.sidebar', property: '--_mobile-bar-block-size', value: '0px',
    set: { config: { type: 'sidebar', title: 'App', main: [{ type: 'link', label: 'Home', href: '/' }] } },
  },
];

/**
 * Elements of `@iyulab/components` are drawn inside these. A release of it before 4.1 writes style attributes itself, and an
 * install from the registry may have one; what is asserted here is this package's own markup, so those cases are skipped then.
 */
async function siblingIsClean(): Promise<boolean> {
  document.body.append(document.createElement('u-progress-bar'));
  await settle();
  const clean = violations.length === 0;
  document.body.replaceChildren();
  violations.length = 0;
  return clean;
}

describe('no element writes an inline style attribute', () => {
  it('⚪the policy is on: a style attribute is refused and reported', async () => {
    document.body.innerHTML = '<p style="color: red">x</p>';
    await settle();
    expect(violations.length).toBe(1);
  });

  for (const { tag, set, drawn, property, value, drawsSibling } of CASES) {
    it(`🔴<${tag}> ${drawn} — no violation, and the value is there`, async ({ skip }) => {
      if (drawsSibling && !(await siblingIsClean())) skip();
      const el = document.createElement(tag);
      Object.assign(el, set);
      document.body.append(el);
      await settle();
      expect(violations).toEqual([]);
      const part = el.shadowRoot!.querySelector<HTMLElement>(drawn)!;
      expect(part.style.getPropertyValue(property).trim()).toBe(value);
    });
  }
});
