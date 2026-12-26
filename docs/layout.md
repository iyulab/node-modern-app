# Sidebar Layout

The only layout type currently available is `'sidebar'`. It provides a responsive shell with:

- A collapsible sidebar (logo, main nav, footer)
- A main content area where routes render
- A progress bar in the header during async route loads

---

## `SidebarLayoutConfig`

```typescript
interface SidebarLayoutConfig {
  type: 'sidebar';

  /** Icon name (string) | icon from a registered library ({ icon, lib? }) | image ({ src, alt?, href? }) | custom render function. */
  logo?: string | { icon: string; lib?: string } | { text: string; href?: string } | { src: string; alt?: string; href?: string } | ((state: SidebarState) => TemplateResult<1> | HTMLElement | string | null | undefined);

  /** Application title displayed beside the logo. */
  title?: string;

  /** One line under the title — what the app is. Shown in the expanded sidebar header only. */
  subtitle?: string;

  /**
   * A short mark beside the title — where the app is connected (staging, a tenant, a server). Shown in the expanded
   * sidebar and in the mobile header. Change it at runtime with `app.setTitleBadge(text)`.
   */
  titleBadge?: string;

  /** `false` — the sidebar never shrinks to icons and has no collapse button. Default `true`. */
  slim?: boolean;

  /** Where the user's collapsed/expanded choice is kept, with the same options as `theme.store`. Default `false` — a reload opens the sidebar expanded. */
  store?: false | BrowserStorageOptions;

  /** Main (top) navigation items. */
  main?: SidebarItem[];

  /** Footer (bottom-pinned) items. */
  footer?: SidebarItem[];

  /**
   * Accessible name for the main nav landmark (`<nav class="sidebar-main">`), reflected as
   * `aria-label`. Unset by default (no landmark name) — not a breaking change to add later.
   * Independent of `title`, which is the brand text shown in the sidebar header.
   */
  mainAriaLabel?: string;

  /**
   * Accessible name for the app-level notice stack (`slot="notice"`). When set, the stack is a
   * `role="region"` landmark with this `aria-label`, so screen-reader users can jump back to the
   * notices currently shown. With no notices the stack is not rendered, so no empty landmark
   * appears. Unset by default — the stack is an unnamed container.
   */
  noticesAriaLabel?: string;

  /**
   * Permission filter. When set, items whose `requirePermission`/`requireAnyPermission` fail
   * are hidden — a section/group left with no visible items is hidden entirely. Unset shows
   * everything (no filtering). Typically `@iyulab/enterprise`'s `hasPermission` store getter.
   */
  hasPermission?: (code: string) => boolean;

  /**
   * Called on `route-done`, just before the shell places focus on the new screen.
   * Receives the new route's `RouteContext` and the container itself (same element
   * `mainElement` returns) — implement scroll reset/save/restore in here. Unset
   * (default) does nothing to the scroll position, matching Vue Router's unset
   * `scrollBehavior`.
   */
  scrollBehavior?: (context: RouteContext, main: HTMLElement) => void;

  /** The bar at the bottom of the screen on a phone. Off by default (see "Bottom bar on a phone"). */
  mobileBar?: boolean;

  /** Whether a phone keeps the header across the top. `false` leaves it out while the bottom bar is shown. Default `true`. */
  mobileHeader?: boolean;

  /** Shell chrome icon source and names. Only the keys you set replace the defaults. */
  icons?: SidebarIconsConfig;

  /** Per-part CSS style overrides. */
  styles?: StyleMap<SidebarParts>;
}
```

### `icons` — where the shell's own chrome icons come from

The shell draws three chrome icons of its own: the mobile menu toggle, the sidebar collapse toggle,
and the overlay close button. They resolve from the `internal` bundle, which `@iyulab/components`
bakes in at build time, so **the shell never reaches the network to draw itself** — an app deployed
without internet access still gets its toggles.

```typescript
export interface SidebarIconsConfig {
  /** Library the names below resolve from. Default `'internal'` (bundled, no network). */
  lib?: string;
  /** Mobile header, menu open. Default `'menu-2'`. */
  menu?: string;
  /** Mobile header, menu close. Default `'x'`. */
  close?: string;
  /** Sidebar collapse/expand toggle. Default `'layout-sidebar'`. */
  sidebarToggle?: string;
  /** Overlay close button. Default `'x'`. */
  overlayClose?: string;
}
```

Point the shell at your own icon set by giving the library **and** the names — the defaults are
`internal` bundle names, and another library is not guaranteed to have them:

```typescript
icons: { lib: 'app', menu: 'list', close: 'x-lg', sidebarToggle: 'layout-sidebar' }
```

> Before 0.24.0 the two toggles were hard-coded to `lib="bootstrap"`, which `@iyulab/components`
> resolves over a CDN. An app that baked its own icons into the bundle still could not reach those
> two — the shell did not route through its registration — so on a network-isolated deployment the
> toggles stayed blank and a failing request repeated on every render. The default moved to the
> bundled set, which also settles a smaller inconsistency: the shell used to draw two different
> close glyphs, a CDN one in the mobile header and a bundled one on the overlay.

### `logo` variants

Clicking the logo navigates to `/` by default (override with `href` on the image variant). An icon
name that fails to resolve (a 404 or an unknown name) draws the default navigation icon instead, so the
home target never collapses to nothing; leaving `logo` out draws no logo at all. A function that returns `''` or `null` for a
state draws neither logo nor link there. The colours of a text logo are `--app-logo-bg` and `--app-logo-color`.

```typescript
logo: 'rocket',                                          // icon name (u-icon, its default path)
logo: { icon: 'files', lib: 'lucide' },                  // icon from a registered library
logo: { text: 'MES' },                                   // two or three letters in a square of the brand colour
logo: { src: '/assets/logo.svg', alt: 'Acme' },           // image, click → home
logo: { src: '/assets/logo.svg', href: '/dashboard' },    // image, click → custom route
logo: (state) => html`<img src=${state === 'slim' ? '/mark.svg' : '/logo.svg'} />`, // custom render
```

Combined with the shared `breakpoints` option from `LayoutConfig`:

```typescript
layout: {
  type: 'sidebar',
  breakpoints: [768, 1024], // [tablet-min-px, desktop-min-px] — default
  // ...
}
```

---

### Scroll position on navigation

`SidebarLayout` doesn't reset or restore scroll on route change by default — the same
default as Vue Router's unset `scrollBehavior`. Two pieces give you full control:

- **`layout.scrollBehavior(context, main)`** — called on every `route-done`, before the shell
  places focus (see *Focus when a route finishes*). Reset to top, or restore a saved position:

  ```typescript
  const savedPositions = new Map<string, number>();

  layout: {
    type: 'sidebar',
    scrollBehavior(context, main) {
      const saved = savedPositions.get(context.pathname);
      main.scrollTop = saved ?? 0; // restore if known, else reset to top
    },
  }
  ```

- **`sidebarLayoutEl.mainElement`** — the `SidebarLayout` element's public accessor for the
  same scroll container, for reading `scrollTop` outside the hook (e.g. saving a position
  right before navigating away, in a `route-begin` listener).

Both refer to the same element — the shadow-DOM node also exposed via CSS `part="main"`,
which remains style-only (not a JS access contract).

---

## Menu item types

`main` and `footer` accept an array of `SidebarItem`, which is a union of six types:

### `link` — navigation link

Automatically highlights when the current URL matches `href`.

```typescript
{ type: 'link', icon: 'home', label: 'Home', href: '/' }
```

Full shape:

```typescript
{
  type: 'link';
  label: string;
  href: string;
  icon?: string;
  lib?: string;
  /** Custom URL match pattern (string or URLPattern). Default: exact match on href. */
  pattern?: string | URLPattern;
}
```

---

### `group` — collapsible group of links

```typescript
{
  type: 'group',
  icon: 'settings',
  label: 'Settings',
  collapsed: false,       // default: true
  items: [
    { type: 'link', label: 'Profile',  href: '/settings/profile' },
    { type: 'link', label: 'Security', href: '/settings/security' },
  ],
}
```

---

### `section` — labelled section header

Groups `link` and `group` items under a visible heading.

```typescript
{
  type: 'section',
  title: 'Administration',
  subTitle: 'Manage your workspace',  // optional
  items: [
    { type: 'link',  icon: 'users',    label: 'Users',    href: '/admin/users' },
    { type: 'group', icon: 'database', label: 'Database',
      items: [
        { type: 'link', label: 'Tables', href: '/admin/db/tables' },
        { type: 'link', label: 'Logs',   href: '/admin/db/logs' },
      ],
    },
  ],
}
```

---

### `button` — action button (non-navigation)

Does not navigate; fires a callback instead.

```typescript
{
  type: 'button',
  icon: 'logout',
  label: 'Sign Out',
  onClick: () => auth.signOut(),
}
```

A setting the person turns on and off (dark mode, a field or compact mode, notifications) is a toggle: give it
`pressed`. The button then carries `aria-pressed`, and when on it shows a soft surface and an accented icon
(`--app-sidebar-pressed-bg`, `--app-sidebar-pressed-icon-color`) — visible when the sidebar is slim, and distinct
from the current page's link. Keep one name for both states. The shell reads `pressed` on every render — a value
from the config object, or a function's result — and re-renders after the button's `onClick`, so a click that
flips the state needs nothing more:

```typescript
const fieldMode = {
  type: 'button', icon: 'hand', label: 'Field mode',
  pressed: () => density.isField(),
  onClick: () => density.toggleField(),
};
```

---

### `menu` — button that opens a popup menu

The flyout counterpart of `group`. The shell places it beside the sidebar (downwards on the
full-width mobile panel), sets `aria-haspopup`/`aria-expanded` on the trigger, moves focus into the
menu when it opens and back to the trigger on Escape or after an entry is chosen.

```typescript
{
  type: 'menu',
  icon: 'three-dots',
  label: 'More',
  items: [
    { icon: 'download', label: 'Export', onClick: () => exportAll() },
    { label: 'Purge cache', requirePermission: 'admin.cache', onClick: () => purge() },
  ],
}
```

An account menu at the foot of the sidebar takes `avatar` (`{ src, initials }`, in place of the
icon) and `description` (a second, weaker line such as the role). The trigger's name is both lines;
a slim sidebar shows the avatar alone.

---

### `html` — custom Lit template

Renders arbitrary content inside the sidebar. Receives the current `SidebarState` so you can adapt the template when the sidebar is collapsed.

```typescript
{
  type: 'html',
  render: (state) => html`
    <div class="user-card" ?hidden=${state === 'slim'}>
      <img src="/avatar.png" alt="avatar" />
      <span>John Doe</span>
    </div>
  `,
}
```

`SidebarState` values: `'default'` | `'slim'` | `'modal'` | `'mobile'` | `'mobile-open'`

---

## Responsive behaviour

| Viewport width | Sidebar state |
|----------------|--------------|
| < `breakpoints[0]` | `mobile` / `mobile-open` (overlay) |
| `breakpoints[0]` – `breakpoints[1]` | `slim` (icons only, no labels) |
| ≥ `breakpoints[1]` | `default` (full labels) |

On a wide screen the collapse button switches between `default` and `slim`. To keep that choice across a reload, say where:

```typescript
layout: {
  type: 'sidebar',
  store: { type: 'localStorage', prefix: 'my-app-' },   // key: my-app-sidebar
}
```

Only the choice made on a wide screen is kept; the medium and phone states follow the width.

### Bottom bar on a phone

With `mobileBar: true` in the layout, the shell draws a bar at the bottom of the screen below `breakpoints[0]`, the way a
mobile app does: up to four links of the menu and a **Menu** button that opens the rest. Off by default.

```typescript
layout: { type: 'sidebar', mobileBar: true, main: [ /* … */ ] }
```

- **Which links.** Without a choice, the first links of `main` in menu order — top-level ones and those in a `section`.
  Links inside a `group`, links that open a new tab or another document, and footer links do not stand there by
  themselves. To choose, set `mobileBar` on the link; once one link is chosen, only chosen ones are shown:

  ```typescript
  main: [
    { type: 'link', label: 'Dashboard', icon: 'home', href: '/', mobileBar: true },
    { type: 'link', label: 'Purchase orders', icon: 'list', href: '/orders', mobileBar: { label: 'Orders' } },
    { type: 'link', label: 'Price list', icon: 'tag', href: '/prices' },
  ]
  ```

  `mobileBar: false` on a link keeps it out of the automatic pick.
- **A cell can stand for a wider area than its menu row.** `mobileBar: { pattern: '/(overview|work|purchases)' }` keeps the
  cell current on every address the pattern matches, while the menu still marks the row of the screen itself. Without it
  the cell follows the link's own `pattern`, or its `href`.
- **One declaration.** Icon, count (`app.setNavCount`), count tone, permission and current-page matching are those of the
  menu item. Links inside a `group` usually have no icon of their own; give them one for the
  bar with `mobileBar: { icon: "folder", lib: "lucide" }` — without any, the cell shows the default navigation icon.
- **The header can go.** With the bar shown, `mobileHeader: false` leaves out the strip across the top (logo, title,
  `mobile-actions`) and the screen starts at its own title. Without a bar the header stays — it holds the menu button.
- **The Menu button** replaces the one in the mobile header, and the panel opens between the header and the bar. It is not
  drawn when every item of the menu already stands in the bar (then up to five links do). It shows the sum of the counts of
  the links it hides, in the strongest of their tones — a dot when one of them is a word.
- **The bar takes its own row** — it never covers the page, and a sticky action bar stands above it. A route with
  `metadata: { shell: 'hidden' }` and print have no bar. It grows by `env(safe-area-inset-bottom)` if your page opts into
  `viewport-fit=cover`.
- **Toasts stand above it.** While the bar is at the bottom of the screen the shell sets `--u-viewport-inset-bottom` on
  `<html>` to its height, and toasts at a `bottom-*` position keep clear of it (`@iyulab/components` 3.11). The mobile
  header does the same for `top-*` toasts with `--u-viewport-inset-top`, with or without a bar.
- **A page's own action bar stands on the bar's edge.** `<u-action-bar docked>` as the last element of a page reaches the
  sides of the content area and its bottom edge, directly above the bar. The shell tells the page how much padding the
  content area has (`--u-page-inset-block-end`, `--u-page-inset-inline-start`, `--u-page-inset-inline-end`), at every width.
- **Places to go, not actions.** «New order» is not a menu item, so it does not stand in the bar. Put it in the page as a
  `position: sticky` button at the bottom — it stays above the bar without knowing its height — or, when every screen offers
  it, in `slot="actions"`.
- **No bar** with fewer than two links to show — the menu button is then in the mobile header.

Colours: `--app-mobile-bar-bg`, `--app-mobile-bar-fg`, `--app-mobile-bar-active-bg`, `--app-mobile-bar-active-fg`. Part:
`mobile-bar`.

### App actions on every screen

Put the actions your application keeps on every screen — search, notifications, «New» — in `slot="actions"` once. The shell
places them: a row above the page that does not scroll, and the mobile header on a phone.

```html
<u-sidebar-layout>
  <u-button slot="actions">New order</u-button>
</u-sidebar-layout>
```

With `app.load()` the shell is in the page once it resolves: `document.querySelector('u-sidebar-layout').append(button)`.

- **Empty takes no space** — without slotted elements the page starts at the top of the shell.
- An open `slot="overlay"` panel covers the page, not this row. A route with `metadata: { shell: 'hidden' }` and print have no row.
- The row reads `--app-header-bg` and `--app-header-fg`. Part: `actions`.

### App content at the foot of the sidebar

`slot="sidebar-footer"` stands above the `footer` items: a connection state, a quota. It is your element, so your CSS reaches
it. While the sidebar shows icons only it is centred and cut at the width of the rail; choose what stays from the shell's
`state`:

```css
u-sidebar-layout[state="slim"] .connection .words { display: none; }
```

### The name of the screen in the mobile header

`slot="mobile-title"` takes the place of the app's title on a phone. Use the element that fits the page — an `<h1>` when the
screen has no heading of its own — and change its text when the route changes. Without it the app's title stands there.

```html
<h1 slot="mobile-title">Expenses</h1>
```

### Actions for the phone only

Use `slot="mobile-actions"` for actions that have another place on wide screens, such as an account menu that is a
`type: 'menu'` item in `footer`:

```html
<u-sidebar-layout>
  <u-button slot="mobile-actions" appearance="plain" aria-label="Notifications">
    <u-icon lib="lucide" name="bell"></u-icon>
  </u-button>
</u-sidebar-layout>
```

- **Where.** After the title and `slot="actions"`, before the menu button — the menu button, when there is one, is always last.
- **Phones only.** The slotted elements are not drawn on wider screens.
- **Empty takes no space.** Without slotted elements the header is as before.
- **Narrow screens.** The title wraps before the actions do; nothing is cut off. The header grows with what you put in it, and
  the menu panel starts below it.
- A menu or popover opened from here stands above the page and the open menu panel.

Part: `mobile-actions`.

### Screen size

The `screen-resize` custom event fires on `window` whenever the screen size category changes:

```typescript
window.addEventListener('screen-resize', (e) => {
  console.log(e.detail.size); // 'small' | 'medium' | 'large'
});
```

You can also read the current size at any time:

```typescript
app.screen; // 'small' | 'medium' | 'large' | undefined
```

---

## Styling with parts

`styles` accepts a `StyleMap` keyed by part names. This allows per-instance CSS overrides without subclassing.

```typescript
layout: {
  type: 'sidebar',
  styles: {
    sidebar: { background: 'var(--u-neutral-900)' },
    'sidebar-header': { padding: '1.5rem' },
  },
  // ...
}
```

Available parts:

| Part | Element |
|------|---------|
| `host` | Outer layout shell |
| `skip-link` | «Skip to main content» link — the shell's first Tab stop, shown only while focused |
| `mobile-header` | Top bar shown on mobile |
| `mobile-actions` | The app's phone-only actions in that bar (`slot="mobile-actions"`) |
| `actions` | The app's actions (`slot="actions"`) — the row above the page, or their place in the mobile header |
| `title-badge` | The mark beside the title (`titleBadge`) |
| `mobile-bar` | Bottom bar shown on mobile |
| `sidebar` | Sidebar panel |
| `sidebar-header` | Logo + title area |
| `logo` | The link around the logo, in the sidebar and in the mobile header |
| `sidebar-main` | Scrollable main navigation area |
| `sidebar-footer` | Pinned footer area |
| `main` | Main content area (the scroll container) |
| `main-content` | Wrapper holding route content inside `main` — creates no box, so route content sits directly in `main` (see [Route content area](#route-content-area)); the shell puts `inert` here while the overlay is open, and gives it a box then as the overlay's stacking boundary |
| `progress` | Top linear progress bar |
| `overlay` | Route-independent overlay panel above `main` |
| `overlay-close` | The overlay's close button |
| `notices` | Stack of app-level notices at the top of the route content (`slot="notice"`) |

---

## Sizing

The shell takes its height from its parent (`:host { height: 100% }`) and is capped at the viewport
(`max-height: 100dvh`). Route content therefore always scrolls inside `part="main"`, and the
sidebar — navigation and footer — stays on screen however long the screen is. A menu longer than
the shell scrolls inside `part="sidebar-main"`, with the footer kept at the bottom. A parent lower
than the viewport sets the shell's height.

`app.load()` gives `document.body` `margin: 0` and a screen height when it is the root. A custom
`root` (or a shell mounted from React) gets neither: it needs a height of its own — without one the
shell sits at its content's height on short screens, and in development a console warning says so
when it is shorter than 200px — and the browser's default 8px body margin stays around the shell
unless the page removes it:

```css
:where(body) { margin: 0; }
@media screen {
  #app { height: 100vh; }   /* or 100%, inside an already-constrained ancestor */
}
```

Keep the rule screen-only — in print the shell releases its height so the content flows across
pages.

## Route content area

`part="main"` is the **scroll container** for route content, and it already has a **32px gutter**
(`padding: var(--u-space-3xl, 32px)`) on every side. **Route screens should not add their own outer
padding** to `:host` — the gutters add up (32 + 16 = 48px), and they start to differ from screen
to screen.

To change or remove the gutter, override `main` — either through `layout.styles` or the part:

```ts
layout: { type: 'sidebar', styles: { main: { padding: '0' } } }   // full-bleed
```

```css
u-sidebar-layout::part(main) { padding: 24px; }
```

⚠ `layout.styles` values are inline styles, so they also apply on print media;
use `::part(main)` inside `@media screen` if the change is for the screen only.

Inside it, the route content sits **directly** in that scroll container: neither
`part="main-content"` nor `<u-outlet>` creates a box (`display: contents`). That is what lets all
three kinds of screen work:

| Screen | Behaviour |
|---|---|
| **Fills the area** — `height: 100%`, or a layout such as `u-master-detail-layout` | gets the area minus its gutters |
| **Fills the area, more content than fits** — a toolbar plus a table with `flex: 1; min-height: 0` and more rows than the viewport | stays at the area's height; the table scrolls inside itself |
| **Flows** — a form or document taller than the area | `main` scrolls, and the bottom gutter stays at the end of the scroll |

Any box in between breaks one of them — a box pinned at `height: 100%` loses the bottom gutter on
flowing screens, and a grid box with `min-height: 100%` grows a filling screen to every row of its
table. So `::part(main-content)` accepts no box styling (`padding`, `background`, `border` do
nothing); style `::part(main)` or the screen instead.

⚠ **App notices push a filling screen down.** Notices (`slot="notice"`) sit at the top of the
content at their own height, and a screen's `height: 100%` does not know about them, so while a
notice shows, a filling screen overflows by the notice's height. The two kinds of screen cannot be
told apart in CSS; notices are rare and short-lived.

While the overlay is open, `part="main-content"` becomes a box at the area's height, because a
stacking context needs one — route content is inert and under the overlay then.

### Skip link and main landmark

The route area is a `<main>` landmark (`part="main"`), so a screen reader can jump to it. The shell's
first Tab stop is a **«Skip to main content»** link (`part="skip-link"`, localized — `skipToContent` in
`modernAppLocale`), visible only while it has focus. Activating it moves focus by the same rule as a
finished route (steps 2 and 3 below): your screen's `[autofocus]` element, else `main` itself — so a
keyboard user does not tab through the whole menu on every screen (WCAG 2.4.1 Bypass Blocks). Do not put
another `<main>` in your route screens; the shell already provides it.

### Focus when a route finishes

On every `route-done` the shell places focus so the keyboard works on the new screen without a
click — by the same rule as the overlay panel (see *What the shell owns, and what it does not*):

1. **If your screen already moved focus into the route content** (a `focus()` in `firstUpdated`,
   say), the shell leaves it there.
2. **Else an `[autofocus]` element in the route content** — found through shadow roots, so an input
   inside your page component's own template counts. The shell waits for the screen's first render
   before looking.
3. **Else `part="main"`**, the scroll container — arrow keys and Page Down scroll the new screen,
   and it marks where the new screen starts.

So a screen that must receive input on entry — a barcode scan field, a search box — only needs
`autofocus` on that control. The same holds for a React screen (`autoFocus` on a native input, or `autofocus`
on a component such as `UInput`) — `@iyulab/router` 0.16.1 and later report `route-done` only after
React has committed the screen. While the overlay is open the shell does none of this: the route
underneath is inert and focus stays in the panel.

## Route-independent overlay

`<u-sidebar-layout>` has a second slot, `slot="overlay"`, that floats above `main` independently of
routing. Fill it to show a panel over whatever screen is active — without wrapping every route or
losing that screen's scroll position — and empty it to remove the panel.

```html
<u-sidebar-layout id="shell"></u-sidebar-layout>
<script>
  function openDetail(record) {
    const panel = document.createElement('div');
    panel.slot = 'overlay';
    panel.textContent = 'Order #' + record.id;
    shell.appendChild(panel);
  }
  shell.addEventListener('overlay-close', () => {
    shell.querySelector('[slot="overlay"]')?.remove();
  });
</script>
```

⚠ `hidden` / `display: none` on the slotted panel does **not** close the overlay — the slot has to be
emptied for the shell to see it as closed.

### What the shell owns, and what it does not

The overlay is a **layer**, not a modal dialog. Splitting that precisely is what keeps a consumer
from either re-implementing what the shell already does, or dropping what it does not.

| Concern | Owner | How |
|---|---|---|
| Placement, size and scrolling of the panel | shell | `part="overlay"` covers the main region and scrolls on its own |
| Painting above route content | shell | while the overlay is open, `part="main-content"` becomes its own stacking context, so a `z-index` in route content cannot paint through the panel |
| Making route content non-interactive | shell | `inert` on `part="main-content"`, which propagates through the slot into your route content |
| A close affordance | shell | `part="overlay-close"`, firing the non-cancelable `overlay-close` event |
| Keeping the route mounted underneath | shell | the overlay is independent of routing |
| Moving focus into the panel when it opens | shell | an `[autofocus]` element in your panel, else its first input control, else `part="overlay-close"` — searched through shadow roots, after the panel's first render, so a panel that is itself a component works the same. If you already moved focus into the panel, the shell leaves it there |
| Restoring focus when it closes | shell | back to the control that held focus when the panel opened — only if focus fell to `<body>`; if you moved it somewhere on purpose, that stands. With no such control (opened from code), focus goes to `part="main"` |
| Escape to close | shell | Escape inside the panel fires the same `overlay-close` as the button — you still empty the slot. The panel is a layer in `@iyulab/components`' layer stack: layers stack in the order they opened and one Escape closes the topmost, so a list, popover, drawer or dialog opened inside the panel closes first. The Escape that closes the panel is marked consumed (`defaultPrevented`); an Escape pressed outside the panel is left alone. For an app surface of your own, `OverlayManager.openLayer` joins the same order |
| **A backdrop / dimmed scrim** | **consumer** | the panel is opaque and full-bleed by design; add a scrim inside your panel if you want one |
| **Announcing the panel to assistive tech** | **consumer** | put `role`/`aria-label` (or `aria-modal`, if you have made it modal) on *your* panel — the shell does not know what it holds |

⚠ **`inert` is applied to `part="main-content"`, not to `part="main"`.** `part="main"` is the scroll
container and stays interactive so it can keep scrolling; the wrapper inside it is what goes inert.
Reading `inert` off `part="main"` reports `false` and says nothing about whether the shell applied it.
There is also no reliable way to check it by enumeration — `querySelectorAll` still returns focusable
elements inside an inert subtree. Inertness shows up when something tries to *take* focus, not when
you count what is there.

⚠ **Page-level scroll is not locked**, deliberately. In the shell model `part="main"` is the scroller
and the overlay covers it, so there is nothing behind it to scroll. If your app instead lets the
document itself scroll, locking that is yours.

The skill pack's [`layout.md`](../skills/modern-app/references/layout.md) carries the same contract
alongside the rest of the sidebar reference.

## App-level notices

App-level notices — the server is unreachable, a new version is ready — belong to the shell, not to
one screen: a screen that places its own fixed banner collides with the next notice someone adds.
Put them in `slot="notice"`; the shell stacks them at the top of the route content.

```html
<u-sidebar-layout>
  <u-alert slot="notice" status="warning" open>Server unreachable — retrying.</u-alert>
  <u-alert slot="notice" status="info" open closable>A new version is ready.</u-alert>
</u-sidebar-layout>
```

- **In flow, above the route content.** Notices scroll away with the content rather than holding a
  strip of a small screen, and they never cover it. A banner's value is that it does not block;
  a permanently pinned stack would eat into that on a phone.
- **Full width.** Each notice takes the width of the content box, whatever its text length.
- **Empty takes no space** — the stack has no margin while nothing is slotted.
- **Inert with the route content** while the overlay is open.
- **A named landmark on request.** Set `noticesAriaLabel` in the layout config and the stack
  becomes a `role="region"` with that name, so screen-reader users can jump back to the notices
  currently shown. Put the notices in the slot directly — wrapping them in your own named section
  puts the stack's spacing and width on the wrapper instead of on each notice.
- Which surface a notice is (toast, banner or modal) is decided by *who ends it* — a notice the time
  ends is a toast (`app.success`), not a slotted banner.
