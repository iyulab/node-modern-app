// @vitest-environment happy-dom
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { RouteBeginEvent, RouteDoneEvent, RouteErrorEvent, type RouteContext } from '@iyulab/router';
import '../src/layouts/SidebarLayout.js';
import type { SidebarLayout } from '../src/layouts/SidebarLayout.js';

/** The route progress bar stays for 300ms after a navigation. A shell removed in that time must not draw again. */
const context = {
  href: 'https://example.com/a', origin: 'https://example.com', basepath: '/', path: '/a', pathname: '/a', params: {},
  query: new URLSearchParams(), progress: () => {}, metadata: {}, navigation: { type: 'push', entryKey: 'test' },
} as unknown as RouteContext;
const begin = () => window.dispatchEvent(new RouteBeginEvent(context));
const done = () => window.dispatchEvent(new RouteDoneEvent(context));
const fail = () => window.dispatchEvent(new RouteErrorEvent(context, new Error('x') as never));

let el: SidebarLayout;
const bar = () => el.shadowRoot!.querySelector('u-progress-bar')!;
const loading = () => bar().classList.contains('loading');

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  el = document.createElement('u-sidebar-layout') as SidebarLayout;
  el.config = { type: 'sidebar' };
  document.body.appendChild(el);
  await el.updateComplete;
});
afterEach(() => {
  el.remove();
  vi.useRealTimers();
});

describe('SidebarLayout — route progress and removal', () => {
  for (const [name, end] of [['done', done], ['error', fail]] as const) {
    it(`does not draw after it is removed (route ${name})`, async () => {
      begin();
      end();
      await el.updateComplete;
      el.remove();
      await el.updateComplete;
      const render = vi.spyOn(el, 'render');
      vi.advanceTimersByTime(1000);
      await el.updateComplete;
      expect(render).not.toHaveBeenCalled();
    });
  }

  it('is not left loading when it is put back, also when the end of the navigation was missed', async () => {
    begin();
    fail();
    await el.updateComplete;
    el.remove();
    document.body.appendChild(el);
    await el.updateComplete;
    expect(loading()).toBe(false);
    expect(bar().status).toBe('default');

    begin();
    await el.updateComplete;
    expect(loading()).toBe(true);
    el.remove();
    done();
    document.body.appendChild(el);
    await el.updateComplete;
    expect(loading()).toBe(false);
  });

  it('a navigation that starts right after another keeps its own progress bar', async () => {
    begin();
    fail();
    vi.advanceTimersByTime(200);
    begin();
    vi.advanceTimersByTime(200);
    await el.updateComplete;
    expect(loading()).toBe(true);
    expect(bar().status).toBe('default');
  });

  it('NEGATIVE: a shell that stays hides the bar 300ms after the navigation', async () => {
    begin();
    done();
    await el.updateComplete;
    expect(loading()).toBe(true);
    vi.advanceTimersByTime(300);
    await el.updateComplete;
    expect(loading()).toBe(false);
  });
});
