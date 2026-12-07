// @vitest-environment happy-dom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { html } from 'lit';
import { app } from '../src/shell.js';
import { MasterDetailLayout } from '../src/components/MasterDetailLayout.js';
import { ScreenObserver } from '../src/internals/ScreenObserver.js';

/** A test DOM such as jsdom has no `ResizeObserver`: nothing is laid out, so there is no size to follow. */
describe('the shell where ResizeObserver is missing', () => {
  afterEach(() => {
    app.unload();
    document.body.innerHTML = '';
    vi.unstubAllGlobals();
  });

  it('loads, renders a route from an in-memory address, and reports a large screen', async () => {
    vi.stubGlobal('ResizeObserver', undefined);
    const before = window.location.href;
    const root = document.createElement('div');
    document.body.appendChild(root);
    await app.load({
      root,
      layout: { type: 'sidebar' },
      routerMode: 'memory',
      initialPath: '/orders/7',
      routes: [{ path: '/orders/:id', render: (ctx) => html`<p>order ${ctx.params.id}</p>` }],
    });
    await vi.waitFor(() => expect(root.querySelector('p')?.textContent).toBe('order 7'));
    expect(app.router?.mode).toBe('memory');
    expect(app.screen).toBe('large');
    expect(window.location.href).toBe(before);
  }, 30_000);

  it('keeps measuring the first size where the observer exists', () => {
    const element = document.createElement('div');
    vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({ width: 500 } as DOMRect);
    const observer = new ScreenObserver({ element, breakpoints: [768, 1024] });
    expect(observer.get()).toBe('small');
    observer.destroy();
  });

  it('attaches u-master-detail-layout', () => {
    vi.stubGlobal('ResizeObserver', undefined);
    const el = new MasterDetailLayout();
    expect(() => document.body.appendChild(el)).not.toThrow();
    expect(() => el.remove()).not.toThrow();
  });
});
