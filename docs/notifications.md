# Notifications

`@iyulab/modern-app` exposes five toast notification methods on the `app` singleton. All methods resolve when the toast is shown, to a handle: `closed` is a promise of how it ended (`'action'` · `'timeout'` · `'closed'`) and `close()` closes it.

---

## Methods

```typescript
await app.notice('A neutral message');
await app.info('Operation completed');
await app.success('Saved successfully');
await app.warning('This action cannot be undone');
await app.error('An unexpected error occurred');
```

---

## `NotificationOptions`

All methods accept an optional second argument:

```typescript
interface NotificationOptions {
  /** Title shown above the message. */
  title?: string;

  /** Duration in milliseconds before auto-dismiss. Default: 4000, or 8000 with `actions`. 0 keeps it open. */
  duration?: number;

  /** Screen position where the toast appears. Default: 'top-right' */
  position?: 'top-left' | 'top-center' | 'top-right'
    | 'middle-left' | 'middle-center' | 'middle-right'
    | 'bottom-left' | 'bottom-center' | 'bottom-right';

  /** Buttons under the message. Choosing one closes the toast, then calls its `onClick`. */
  actions?: { label: string; onClick?: () => void }[];
}
```

Example:

```typescript
await app.success('Your profile has been updated.', {
  title: 'Saved',
  duration: 5000,
  position: 'bottom-right',
});
```

---

## Undo instead of «Are you sure?»

A change that can be taken back needs no question first — make it, and offer the way back:

```typescript
await app.success('Order archived.', {
  actions: [{ label: 'Undo', onClick: () => restoreOrder(id) }],
});
```

The time stops while the pointer is on the toast or focus is inside.

---

## Displaying errors from `catch` blocks

```typescript
try {
  await submitForm(data);
  await app.success('Form submitted!');
} catch (err) {
  await app.error(err instanceof Error ? err.message : 'Submission failed');
}
```
