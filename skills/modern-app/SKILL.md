---
name: modern-app
description: Client-side SPA framework built on Lit Element. Bootstraps an application with sidebar layout, client-side routing, theme management, toast notifications, and i18n (i18next). Use when working with the @iyulab/modern-app package — setting up a new app, configuring routes, adding navigation menu items, managing theme, showing toasts, or wiring up localization.
license: MIT
metadata:
  author: iyulab
compatibility: Designed for Lit Element / TypeScript projects. Requires @iyulab/modern-app.
---

# @iyulab/modern-app

A client-side SPA framework built on Lit Element. Provides a single `app` singleton that wires together routing, layout, theme, notifications, and i18n.

> **Suitable for:** SPAs, admin dashboards, internal tools, PWAs.  
> **Not suitable for:** SSR (Next.js, Nuxt, SvelteKit), SSG, SEO-critical pages.

## Installation

```bash
npm install @iyulab/modern-app
```

`@iyulab/router` and `@iyulab/components` are peer dependencies — npm 7+ and pnpm install them for you, and the
app shares the shell's copy. After installing or upgrading, `npm ls @iyulab/router @iyulab/modern-app` should list
one version of each. In a workspace where another package declares them as broad peers (`"*"`), an upgrade can
leave the older copy installed with no install error; remove the older entries from the lockfile and
`node_modules`, then install again.

---

## Bootstrap

Call `app.load()` once at the entry point. All options are in [`AppConfig`](./references/api.md#appconfig).

```typescript
import { app } from '@iyulab/modern-app';
import { html } from 'lit';

await app.load({
  basepath: '/',
  layout: {
    type: 'sidebar',
    logo: { src: '/assets/logo.svg', alt: 'My App' },
    title: 'My App',
    main: [
      { type: 'link', icon: 'home',  lib: 'tabler', label: 'Home',  href: '/' },
      { type: 'link', icon: 'users', lib: 'tabler', label: 'Users', href: '/users' },
    ],
  },
  routes: [
    { index: true,       render: () => html`<home-page></home-page>` },
    { path: 'users',     render: () => html`<users-page></users-page>` },
    { path: 'users/:id', render: (ctx) => html`<user-detail .userId=${ctx.params.id}></user-detail>` },
  ],
  fallback: {
    render: (ctx) => html`<error-page .error=${ctx.error}></error-page>`,
  },
});
```

Menu `icon` names resolve through `<u-icon>`: with `lib` from that library (`tabler`, `heroicons`, `lucide`,
`bootstrap` are pre-registered, CDN-fetched), without `lib` from the app's own `/assets/icons/<name>.svg`.
An unresolved name draws a neutral placeholder — every item showing the same icon means the set is missing.

To tear down the app:

```typescript
app.unload();
```

---

## Navigation

```typescript
app.navigate('/users/42');       // push route
app.navigate('/users?role=admin', { keepScroll: true });   // filter/sort of the same screen: new entry, position kept
app.router?.go('/users/42');     // same via router instance
app.router?.basepath;            // base path string
app.router?.context;             // current RouteContext
app.router?.routes;              // registered routes
```

On a static host that serves one document, `app.load({ routerMode: 'hash' })` keeps the route after `#`
(`/#/users/42`); links and `app.navigate()` follow the mode. In a test, `routerMode: 'memory'` with
`initialPath: '/users/42'` opens a screen without touching the page address.

`@iyulab/modern-app/app` exports the shell without registering the page parts; the package root registers all of them.

---

## Theme

```typescript
app.theme.get();          // 'system' | 'light' | 'dark' | undefined
app.theme.set('dark');    // 'system' | 'light' | 'dark'
app.theme.isInitialized;  // boolean
```

Theme `store` options persist the preference across sessions:

```typescript
theme: {
  default: 'system',
  store: { type: 'localStorage', prefix: 'myapp' },
  useBuiltIn: true,
}
```

---

## Notifications (Toast)

All methods resolve when the toast is shown, to a handle (`closed`: how it ended — `'action'` · `'timeout'` · `'closed'` — and `close()`).

```typescript
await app.notice('A general notice');
await app.info('Loaded successfully');
await app.success('Saved!', { title: 'Done', duration: 4000, position: 'top-right' });
await app.warning('Check your input');
await app.error('Something went wrong');
```

`position` values: `'top-left'` | `'top-center'` | `'top-right'` | `'middle-left'` | `'middle-center'` | `'middle-right'` | `'bottom-left'` | `'bottom-center'` | `'bottom-right'`  
`duration` default: `4000` ms, `8000` with `actions: [{ label, onClick }]` (buttons such as «Undo»)

---

## Localization (i18next)

Pass standard i18next `InitOptions` plus an optional `plugins` array.

```typescript
import i18nextHttpBackend from 'i18next-http-backend';

await app.load({
  // ...
  i18n: {
    plugins: [i18nextHttpBackend],
    lng: 'en',
    fallbackLng: 'en',
    backend: { loadPath: '/locales/{{lng}}/{{ns}}.json' },
  },
});

// Access i18next instance
app.i18n.t('namespace::key');
```

Use in Lit templates — and as a sidebar item `label` — with the `translate()` directive. It
re-renders when the language changes or resources arrive, and renders an empty string until i18next
is initialized:

```typescript
import { translate } from '@iyulab/modern-app';
html`<p>${translate('namespace::greeting')}</p>`;
// layout: { main: [{ type: 'link', label: translate('nav::home'), href: '/' }] }
```

### Built-in strings (`modernAppLocale`)

The package's own strings — the page header's back link, empty-state copy, the shell's toggle and
close labels, the wizard's buttons and step announcement — live in the `modern-app` namespace of
`@iyulab/components`' `Locale`. English and Korean are built in, English being the default; pick the
language once, with `Locale.set()` — the primitives and `@iyulab/flex-table` follow the same call.
Register other languages, or your own wording, in the same namespace:

```typescript
import { Locale } from '@iyulab/components/utilities/locale'; // the barrel would register every component
import { modernAppLocale } from '@iyulab/modern-app';

Locale.set('ko');                       // built-in Korean — nothing to register

modernAppLocale.register('ja', {
  back: '戻る',
  toggleSidebar: 'サイドバーの切り替え',
  wizardStepAnnouncement: 'ステップ {index}/{total}: {label}',
});
```

A partial table is enough — untranslated keys fall back to English, and a registration for a
built-in language overrides only the keys it gives. An element's own `locale`
attribute overrides the active language for that element. The language is chosen in one place —
`Locale.set()` (the old `registerLocale`/`setDefaultLocale` were removed in 0.48.0).

---

## Sidebar Layout

Full configuration reference: [references/layout.md](./references/layout.md)

### Menu item types

| type | Description |
|------|-------------|
| `'link'` | Single navigation link with optional icon |
| `'group'` | Collapsible group of links |
| `'section'` | Labelled section grouping links and groups |
| `'button'` | Action button (non-navigation) |
| `'html'` | Custom Lit template rendered inline |

```typescript
layout: {
  type: 'sidebar',
  logo: { src: '/logo.svg', alt: 'App Name' },
  title: 'App Name',
  main: [
    {
      type: 'section',
      title: 'Management',
      items: [
        { type: 'link',  icon: 'users', label: 'Users',    href: '/users' },
        {
          type: 'group', icon: 'settings', label: 'Settings',
          items: [
            { type: 'link', label: 'Profile',  href: '/settings/profile' },
            { type: 'link', label: 'Security', href: '/settings/security' },
          ],
        },
      ],
    },
  ],
  footer: [
    { type: 'button', icon: 'logout', label: 'Logout', onClick: () => signOut() },
  ],
}
```

### Responsive breakpoints

```typescript
layout: {
  type: 'sidebar',
  breakpoints: [768, 1024], // [tablet-min-px, desktop-min-px]
  // ...
}
```

Sidebar states: `'default'` | `'slim'` | `'modal'` | `'mobile'` | `'mobile-open'`

---

## Unsaved changes

Register a screen's «unsaved» check; the shell asks before any navigation (in-app dialog: Discard / Keep editing,
Back/Forward included) and the browser asks before the document is left (`beforeunload`). Clean screens ask nothing.

```ts
import { UnsavedChangesController, confirmDiscardChanges } from '@iyulab/modern-app';
// Lit
readonly unsaved = new UnsavedChangesController(this, () => this.form.dirty);
// React: const unsaved = useUnsavedChanges(dirty) from '@iyulab/modern-app/react'
// Saved (or deleted) and leaving in the same tick: unsaved.markClean() before navigate() — until the next render
// Plain: const release = trackUnsavedChanges(() => dirty);
//   …after changing what the plain check reads: notifyUnsavedChange()
// Shell marker (tab dot / title): onUnsavedChange((unsaved) => …) · React: useHasUnsavedChanges()
// A modal drawer's close is not a navigation — ask from its cancellable `hide` event:
drawer.addEventListener('hide', async (e) => {
  if (!form.dirty) return;
  e.preventDefault();
  if (await confirmDiscardChanges()) { form.reset(); drawer.hide(); }
});
```

`app.load({ leave })` runs first; `Router` built by hand: `new Router({ leave: unsavedChangesGuard })`.
Track the draft on `input`, not `change` — `change` fires only when the field is left, so text typed before Escape
or Back would read as clean.

## Routes with progress

```typescript
{
  path: 'dashboard',
  title: 'Dashboard',
  render: async (ctx) => {
    ctx.progress(30);
    const data = await fetchData();
    ctx.progress(100);
    return html`<dashboard-page .data=${data}></dashboard-page>`;
  },
}
```

`RouteContext` fields: `href`, `pathname`, `basepath`, `params`, `progress`

---

## LOB primitives

Screen-building components this package registers. They exist so the same skeleton is not
re-assembled per screen — that is where a product stops looking like one product.

- [`u-page-header`](./references/components/page-header.md) — Screen header: back link, title, subtitle, status and action slots
- [`u-group-box`](./references/components/group-box.md) — Titled card with trailing header actions; the unit detail screens are built from
- [`u-info-section`](./references/components/info-section.md) — Responsive grid for label/value pairs; container width picks the column count
- [`u-info-field`](./references/components/info-field.md) — Read-only label/value pair that keeps "not set" and "zero" distinct
- [`u-empty-state`](./references/components/empty-state.md) — Empty list or empty search, worded differently because they are different facts
- [`u-action-bar`](./references/components/action-bar.md) — Closing action row with a separated destructive group
- [`u-side-panel`](./references/components/side-panel.md) — Right-hand panel for an edit form or a selected item's detail: slides in from the right, close button by default, full screen on a phone
- [`u-timeline`](./references/components/timeline.md) — Status or activity history: what happened, and when
- [`u-stage-flow`](./references/components/stage-flow.md) — How many records wait at each stage of a process, as bars on one scale, with the stuck stage called out
- [`u-attention-list`](./references/components/attention-list.md) — What is waiting on a person, one line each: urgency, what and why, how many, and the action that goes to it
- [`u-decision-list`](./references/components/decision-list.md) — Questions only a person can settle, one line per cause: why, the answers in the line with number keys, how it was settled, and undo
- [`u-inline-edit`](./references/components/inline-edit.md) — One line of a settings or master-data page: the value reads as text, becomes your editor when pressed, and shows was → now with Revert until it is saved

---

## Full `AppConfig` reference

See [references/api.md](./references/api.md) for all TypeScript interfaces.

## Machine-readable reference

The element surface is also published as a Custom Elements Manifest: the file named by the `customElements` field of this package's `package.json` (`dist/custom-elements.json`). It lists every element's attributes, properties, events (with the type of their `detail`), slots, CSS parts and CSS custom properties, generated from the source at build time. Read it instead of parsing the source when you need the exact surface of an element.
