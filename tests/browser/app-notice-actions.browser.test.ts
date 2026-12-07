import { describe, it, expect, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { app } from '../../src/App.js';

/** The app's notices pass `actions` to the toast and hand back how it ended. */
describe('app notices — actions', () => {
  it.each(['notice', 'info', 'success', 'warning', 'error'] as const)('app.%s shows the button and settles as «action»', async (kind) => {
    const undo = vi.fn();
    const toast = await app[kind]('Order archived', { actions: [{ label: 'Undo', onClick: undo }] });
    await userEvent.click(document.querySelector('u-alert u-button')!);
    expect(await toast.closed).toBe('action');
    expect(undo).toHaveBeenCalledTimes(1);
    await vi.waitFor(() => expect(document.querySelector('u-alert')).toBeNull());
  });
});
