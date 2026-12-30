import { afterEach, describe, expect, it } from 'vitest';
import { UElement } from '@iyulab/components/base';
import { InlineEdit } from '../../src/index.js';
import { SidebarButton } from '../../src/components/SidebarButton.js';
import { SidebarGroup } from '../../src/components/SidebarGroup.js';
import { SidebarLink } from '../../src/components/SidebarLink.js';

/** `focus()` on an element added a line ago reaches the control inside it, as on a native element. */
/** The base class that finishes the pending render came after components 4.2.0. TODO: drop the condition once the range starts above it. */
const waits = !('renderForFocus' in UElement.prototype);
const now = () => new Promise((r) => setTimeout(r, 60));
afterEach(() => { document.body.replaceChildren(); });

describe.skipIf(waits)('focus() before the first render', () => {
  const cases: [string, () => HTMLElement][] = [
    ['u-sidebar-button', () => Object.assign(new SidebarButton(), { label: 'Settings' })],
    ['u-sidebar-link', () => Object.assign(new SidebarLink(), { label: 'Home', href: '/home' })],
    ['u-sidebar-group', () => Object.assign(new SidebarGroup(), { label: 'Reports', items: [{ type: 'link', label: 'Month', href: '/month' }] })],
    ['u-inline-edit', () => Object.assign(new InlineEdit(), { label: 'Name', value: 'Kim' })],
  ];
  for (const [name, make] of cases) {
    it(name, async () => {
      const el = make();
      document.body.append(el);
      el.focus();
      expect(document.activeElement, 'at once').toBe(el);
      await now();
      expect(document.activeElement, 'after the render').toBe(el);
    });
  }
});
