# Sidebar Layout Reference — @iyulab/modern-app

## `SidebarLayoutConfig`

```typescript
interface SidebarLayoutConfig {
  type: 'sidebar';

  /** Icon name (string) | icon from a registered library ({ icon, lib? }) | image ({ src, alt?, href? }) | custom render function. Click navigates to `/` by default, or `href` if given (image variant). */
  logo?: string | { icon: string; lib?: string } | { text: string; href?: string } | { src: string; alt?: string; href?: string } | ((state: SidebarState) => TemplateResult<1> | HTMLElement | string | null | undefined);

  /** Application title displayed beside the logo. */
  title?: string;

  /** One line under the title — what the app is. Shown in the expanded sidebar header only (hidden with the title when slim; the mobile header keeps one line). */
  subtitle?: string;

  /**
   * A short mark beside the title — where the app is connected (staging, a tenant, a server). Shown in the expanded
   * sidebar and in the mobile header. Change it at runtime with `app.setTitleBadge(text)`.
   */
  titleBadge?: string;

  /** `false` — the sidebar never shrinks to icons and has no collapse button. Default `true`. */
  slim?: boolean;

  /** Where the user's collapsed/expanded choice is kept — `{ type: 'localStorage', prefix? }`, the same options as `theme.store`. Default `false` (see "Keeping the collapsed choice"). */
  store?: false | BrowserStorageOptions;

  /** Main (top) navigation items. */
  main?: SidebarItem[];

  /** Footer (bottom-pinned) items. */
  footer?: SidebarItem[];

  /** Accessible name for the main nav landmark (`<nav class="sidebar-main">`), reflected as `aria-label`. Unset by default. */
  mainAriaLabel?: string;

  /** Accessible name for the app-level notice stack (`slot="notice"`). When set, the stack is a `role="region"` landmark with this `aria-label`. Unset by default. */
  noticesAriaLabel?: string;

  /** Permission filter — hides items (and emptied section/groups) whose requirement fails. Unset shows everything. See "권한 기반 메뉴 필터" below. */
  hasPermission?: (code: string) => boolean;

  /** Called on `route-done` (before the shell places focus — see *Focus when a route finishes*) with the new route's `RouteContext` and the scroll container itself — implement reset/save/restore here. Unset does nothing (same default as Vue Router's unset `scrollBehavior`). Also reachable outside the hook via the element's `.mainElement` accessor. */
  scrollBehavior?: (context: RouteContext, main: HTMLElement) => void;

  /** The bar at the bottom of the screen on a phone. Off by default (see "Bottom bar on a phone"). */
  mobileBar?: boolean;

  /** Whether a phone keeps the header across the top. `false` leaves it out while the bottom bar is shown — the menu button already stands in the bar. Default `true`. */
  mobileHeader?: boolean;

  /** Shell chrome icon source and names — `{ lib?, menu?, close?, sidebarToggle?, overlayClose? }`, only the keys you set replace the defaults. Defaults come from the bundled `internal` set, so the shell needs no network to draw its own toggles; give `lib` **and** the names to point it at your own set. */
  icons?: SidebarIconsConfig;

  /** Per-part style overrides (CSS custom properties / inline styles). */
  styles?: StyleMap<SidebarParts>;
}
```

---

## `SidebarItem` union

`SidebarItem` is the union of all six item types below.

### `SidebarLinkConfig` — `type: 'link'`

A single navigation link. Highlights automatically when the current URL matches `href` (or `pattern`).

```typescript
interface SidebarLinkConfig {
  type: 'link';
  label: string | DirectiveResult;
  href: string;
  icon?: string;
  lib?: string;
  /** Override the URL matching pattern. Accepts a string or URLPattern. */
  pattern?: string | URLPattern;
  /** Let the browser navigate instead of the router. For same-origin, non-SPA paths. */
  navigate?: 'router' | 'document';
  /** Anchor target. Use for opening in a new tab. */
  target?: '_self' | '_blank';
  /** Work waiting behind the item, shown at its end. Change it at runtime with app.setNavCount(href, n). */
  count?: number | string;
  /** How urgent the count is: 'neutral' (default) a quiet number, 'warning' | 'negative' a filled pill. */
  countTone?: 'neutral' | 'warning' | 'negative';
  /** Stand in the bottom bar on a phone (`{ label, icon, lib }` — a shorter name and an icon there); `false` keeps the link out of the automatic pick. */
  mobileBar?: boolean | { label?: string | DirectiveResult; icon?: string; lib?: string; pattern?: string | URLPattern };
  styles?: StyleMap<'host' | 'base' | 'icon' | 'label' | 'count'>;
}
```

Example:

```typescript
{ type: 'link', icon: 'dashboard', label: 'Dashboard', href: '/' }
```

#### Linking outside the app

Not every entry in a real menu is a SPA screen. A help site, a report endpoint, an
admin console, a legacy page — these sit in the same list. Mark them so the router
leaves the click alone:

```typescript
{ type: 'link', icon: 'help', label: 'Help', href: '/help/', navigate: 'document' }
```

The entry stays an anchor, which is the point: middle-click and Ctrl+click still open
a tab, the address is copyable, screen readers announce a link, `pattern`-based
highlighting still works, and it can live inside a section or group. `target: '_blank'`
is available too, but it is not a substitute — it forces a new tab, so same-tab
navigation to another document needs `navigate`.

#### Counts — work waiting behind an item

A link can end with a count: items to review, unpaid invoices. Show numbers only where
they ask for action, or the sidebar turns into a dashboard.

```typescript
{ type: 'link', icon: 'inbox', label: 'Reviews', href: '/reviews', count: 12 }

// later, without rebuilding the layout — `undefined` clears it
app.setNavCount('/reviews', 3);
```

When work has piled up past what is normal, give the count a tone: `warning` or `negative` draws it
as a filled pill — keep it for the one item that needs it, and say why on the screen it leads to.

```typescript
{ type: 'link', icon: 'receipt', label: 'Billing', href: '/billing', count: 669, countTone: 'negative' }

app.setNavCount('/billing', 669, 'negative');   // live; leaving the tone out keeps the configured one
```

The count is `part="count"`; in the compact sidebar it stays in the link's accessible
name and is hidden visually.

---

### `SidebarGroupConfig` — `type: 'group'`

Collapsible group that contains links.

```typescript
interface SidebarGroupConfig {
  type: 'group';
  icon: string;
  lib?: string;
  label: string | DirectiveResult;
  items: SidebarLinkConfig[];
  /** A name that stays the same whatever the language — with the layout's `store`, the user's folding of this group is kept. */
  key?: string;
  /** Start collapsed. Default: true */
  collapsed?: boolean;
  styles?: StyleMap<'host' | 'header' | 'icon' | 'label' | 'caret' | 'items'>;
}
```

Example:

```typescript
{
  type: 'group',
  icon: 'settings',
  label: 'Settings',
  collapsed: false,
  items: [
    { type: 'link', label: 'Profile',  href: '/settings/profile' },
    { type: 'link', label: 'Security', href: '/settings/security' },
  ],
}
```

The group that holds the current screen is always open while the user is there, unless they fold it; it returns to its own
state when they leave.

While the sidebar shows icons only, pressing the group's icon opens a list of its links beside it (`::part(group-list)`),
with the group's name above them. Focus moves to the current screen's link, or the first; Escape returns it to the icon.

---

### `SidebarSectionConfig` — `type: 'section'`

Labelled section that groups links and groups.

```typescript
interface SidebarSectionConfig {
  type: 'section';
  title: string | DirectiveResult;
  subTitle?: string | DirectiveResult;
  items: (SidebarGroupConfig | SidebarLinkConfig)[];
  styles?: StyleMap<'host' | 'header' | 'title' | 'subtitle' | 'items'>;
}
```

Example:

```typescript
{
  type: 'section',
  title: 'Administration',
  items: [
    { type: 'link', icon: 'users',    label: 'Users',    href: '/admin/users' },
    { type: 'link', icon: 'database', label: 'Database', href: '/admin/db' },
  ],
}
```

---

### `SidebarButtonConfig` — `type: 'button'`

Action button — triggers a callback instead of navigating.

```typescript
interface SidebarButtonConfig {
  type: 'button';
  icon?: string;
  lib?: string;
  label: string | DirectiveResult;
  onClick: () => void;
  styles?: StyleMap<string>;
  pressed?: boolean | (() => boolean);   // a toggle: aria-pressed + the pressed look
  shortcut?: string;                     // 'mod+k' — announced (aria-keyshortcuts); your app listens for it
  showShortcut?: boolean;                // also draw it at the end of the button (expanded sidebar only)
}
```

Example:

```typescript
{ type: 'button', icon: 'logout', label: 'Sign Out', onClick: () => auth.signOut() }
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

For a button that opens a menu, use `type: 'menu'` below — not a button plus your own popover.

---

### `SidebarMenuConfig` — `type: 'menu'`

A sidebar button that opens a popup menu — the flyout counterpart of `type: 'group'` (which expands
in place).

```typescript
interface SidebarMenuConfig {
  type: 'menu';
  label: string | DirectiveResult;   // the trigger's label (its accessible name when slim)
  icon?: string;
  lib?: string;
  avatar?: { src?: string; initials?: string };   // in place of the icon — an account menu
  description?: string | DirectiveResult;         // a second, weaker line; part of the name
  items: SidebarMenuItemConfig[];
}

interface SidebarMenuItemConfig {
  label: string | DirectiveResult;
  icon?: string;
  lib?: string;
  disabled?: boolean;
  checked?: boolean;                   // one of several, and whether it is the one in force — drawn as a check mark
  onClick?: (event?: Event) => void;   // runs when chosen; the menu closes
}
```

Example:

```typescript
{
  type: 'menu', icon: 'three-dots', label: 'More',
  items: [
    { icon: 'download', label: 'Export', onClick: () => exportAll() },
    { icon: 'gear', label: 'Settings', onClick: () => app.navigate('/settings') },
  ],
}
```

The shell owns what only it knows:

- **Placement** — beside the sidebar, and downwards when the sidebar is the full-width mobile panel
  (`mobile`/`mobile-open`), where there is no room beside it.
- **Keyboard and focus** — the trigger carries `aria-haspopup="menu"` and `aria-expanded`; opening
  moves focus to the first entry; Escape or choosing an entry closes the menu and returns focus to
  the trigger.
- **Permissions** — each entry takes `requirePermission`/`requireAnyPermission`; with
  `hasPermission` set, a menu left with no entries is dropped.

**Account menu.** `avatar` and `description` turn the trigger into the account block at the foot of
the sidebar — the avatar in place of the icon, the name on the label line, a role or organisation
on a smaller line under it. The accessible name is both lines; a slim sidebar shows the avatar
alone.

```typescript
footer: [{
  type: 'menu', label: user.name, description: user.role,
  avatar: { src: user.photoUrl, initials: user.initials },
  items: [
    { label: 'Change password', onClick: () => app.navigate('/account/password') },
    { label: 'Sign out', onClick: () => auth.signOut() },
  ],
}]
```

---

### `SidebarHtmlConfig` — `type: 'html'`

Renders a custom Lit template or raw HTML element. The `render` function
receives the current sidebar state so you can adapt the content.

```typescript
interface SidebarHtmlConfig {
  type: 'html';
  render: (state: SidebarState) => TemplateResult<1> | HTMLElement | string;
}
```

`SidebarState` values: `'default'` | `'slim'` | `'modal'` | `'mobile'` | `'mobile-open'`

Example:

```typescript
{
  type: 'html',
  render: (state) => html`
    <div class="user-card" ?hidden=${state === 'slim'}>
      <img src="/avatar.png" />
      <span>John Doe</span>
    </div>
  `,
}
```

---

### A custom flyout (`type: 'html'`)

`type: 'menu'` covers a list of actions. For anything else that flies out of the sidebar (a form, a
card), assemble the trigger and a `u-popover` inside one `type: 'html'` item — both must live in the
sidebar's shadow root, because `for="#id"` never crosses a shadow boundary.

```typescript
{
  type: 'html',
  render: () => html`
    <u-sidebar-button id="quick-note" icon="pencil" label="Note"></u-sidebar-button>
    <u-popover for="#quick-note" placement="right-start">…</u-popover>
  `,
}
```

A fixed sideways `placement` stays on screen on the mobile panel as of `@iyulab/components@1.37.1`
(`flip()` falls back across the axis); `tests/browser/sidebar-popover-submenu.browser.test.ts` pins it.

---

## Sidebar parts

Parts available for `styles` overrides on the root layout:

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
| `sidebar-main` | Scrollable main nav area |
| `sidebar-footer` | Pinned footer area |
| `main` | Main content area (the scroll container) |
| `main-content` | Wrapper holding route content inside `main` — creates no box, so route content sits directly in `main` (see [Route content area](#route-content-area)); the shell puts `inert` here while the overlay is open, and gives it a box then as the overlay's stacking boundary |
| `progress` | Top progress bar |
| `overlay` | Route-independent overlay panel above `main` |
| `overlay-close` | Overlay's close button |
| `notices` | Stack of app-level notices at the top of the route content (`slot="notice"`) |

---

## Sizing

`<u-sidebar-layout>` is a shell: `:host` is `height: 100%` with `overflow: hidden`, so **its
height comes from the parent** — it never sizes itself. It is also capped at `max-height: 100dvh`:
whatever the parent does, the shell is never taller than the viewport, so the route content always
scrolls inside `part="main"` and the sidebar (navigation and footer) stays on screen. A parent
shorter than the viewport still wins. `app.load()` covers the default case: when
`root` is `document.body` it gives the body `margin: 0`, and on screen `width: 100vw; height: 100vh`.
These come from a document stylesheet at zero specificity, not inline styles — any `body { … }`
rule of your own wins.

⚠ **A custom `root` receives no styling.** Hand it a container with no height of its own and
`height: 100%` has nothing to resolve against: the shell renders at whatever its own chrome
resolves to (measured: about 133px) instead of filling the screen — no error, only a
development-mode console warning when it is shorter than 200px. (With a long screen the shell grows
to the viewport cap instead, so the symptom only shows on short screens.) The body margin is not
removed either, so the browser's default 8px stays around the shell. Give that container a height —
for screen only, so printing is not cut at one page — and clear the margin:

```css
:where(body) { margin: 0; }
@media screen {
  #app { height: 100vh; }   /* or 100%, inside an already-constrained ancestor */
}
```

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

⚠ `layout.styles` values are inline styles, so they also apply on print media (see [Printing](#printing));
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

## A screen without the shell

A screen that owns the whole viewport — a wall display on the production floor, a kiosk, a full-screen viewer —
asks for it in its route. While that screen is current the shell draws no sidebar, no mobile header and no page
padding; the next screen that does not ask gets them back.

```ts
routes: [
  { path: 'board', metadata: { shell: 'hidden' }, render: () => html`<floor-board></floor-board>` },
]
```

The screen gives the way back itself (a link to the menu) — the shell has nothing on screen to return with. The
state is the reflected `immersive` attribute on `u-sidebar-layout` (`0.58.0~`).

A screen can also own its background: `metadata: { theme: 'dark' }` (or `'light'`) applies that theme while the screen
is current, without changing or storing the user's choice (`Theme.override` from `@iyulab/components`), and the next
screen that does not ask returns to it. A floor board stays dark on the TV and in a browser where the user picked
light.

```ts
{ path: 'board', metadata: { shell: 'hidden', theme: 'dark' }, render: () => html`<floor-board></floor-board>` }
```

## Printing

On print media the shell drops its app chrome and lets the content flow across pages: the
`sidebar`, `mobile-header`, modal backdrop and `progress` bar are hidden, the host is no longer a
fixed-height box, and `main` stops being a scroll container and loses its screen padding (page
margins come from `@page`). Nothing to configure.

To keep a piece of chrome on paper, restore it through its part:

```css
@media print {
  u-sidebar-layout::part(sidebar) { display: flex; }
}
```

⚠ Heights or `overflow` set through `layout.styles` are inline styles and still apply when
printing — scope such values to the screen in your own CSS instead.

## Overlay content

`<u-sidebar-layout>` has a second slot, `slot="overlay"`, that floats above `main` — independent
of routing. Fill it to show a panel (e.g. a record's detail) over whatever screen is currently
active, without wrapping every route or losing that screen's scroll position; empty it to remove
the panel. The route content underneath becomes `inert` while the overlay has content, and a
built-in close button fires `overlay-close` (not cancelable) when clicked:

```html
<u-sidebar-layout id="shell">
  <!-- route content goes in the default slot, e.g. via app.load()'s <u-outlet> -->
</u-sidebar-layout>

<script>
  function openOrderDetail(order) {
    const panel = document.createElement('div');
    panel.slot = 'overlay';
    panel.textContent = `Order #${order.id}`;
    shell.appendChild(panel);
  }

  shell.addEventListener('overlay-close', () => {
    shell.querySelector('[slot="overlay"]')?.remove();
  });
</script>
```

⚠ `hidden`/`display: none` on the slotted panel does not close the overlay — the slot must
actually be emptied (removed or reassigned) for `slotHasContent` to see it as closed.

To keep the underlying route mounted while a URL parameter drives the overlay open/closed (so a
query-string change doesn't remount the whole screen), give the route a `key` that excludes that
parameter — see [`docs/routing.md`](../../../docs/routing.md) `RouteConfig.key`.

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

No `overlayBreakpoint`/responsive toggle exists here — unlike `u-master-detail-layout`, this
overlay is always an overlay, never a side-by-side pane. Use `u-master-detail-layout` instead
when you want the panel to sit *beside* content on wide screens.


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

## Responsive behaviour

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

### Breakpoints

| Screen width | Sidebar state |
|--------------|--------------|
| < breakpoints[0] | `mobile` / `mobile-open` |
| breakpoints[0] – breakpoints[1] | `slim` (icons only) |
| > breakpoints[1] | `default` (full labels) |

On a wide screen the collapse button switches between `default` and `slim`. That choice comes back when the window is
narrowed and widened again.

#### Keeping the collapsed choice

Without `store` a reload opens the sidebar expanded. Give it a place and the choice stays on that device:

```typescript
layout: {
  type: 'sidebar',
  store: { type: 'localStorage', prefix: 'my-app-' },   // key: my-app-sidebar
  // ...
}
```

- Only what the user chose on a wide screen is kept. The medium and phone states follow the width, as before.
- With `localStorage` the first picture is already collapsed. `type: 'cookie'` is read later, so the first frame may
  show the sidebar expanded.
- A group with a `key` keeps the user's folding too (`my-app-sidebar-groups`), also with `slim: false`. A group that opened
  by itself for the current screen is not recorded. Without a `key` a group starts as its `collapsed` says.
- Use a `prefix` when several apps share one origin.

Default breakpoints: `[768, 1024]` px.
Override per app:

```typescript
layout: {
  type: 'sidebar',
  breakpoints: [640, 1280],
  // ...
}
```
