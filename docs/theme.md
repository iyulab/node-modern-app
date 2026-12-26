# Theme Management

`@iyulab/modern-app` delegates theme handling to the `Theme` utility from `@iyulab/components`. It supports `light`, `dark`, and `system` (follows `prefers-color-scheme`) modes.

---

## Initialization

Theme is initialized automatically when you call `app.load()`. Pass a `theme` option to customize behaviour:

```typescript
await app.load({
  // ...
  theme: {
    default: 'system',
    store: { type: 'localStorage', prefix: 'myapp' },
    useBuiltIn: true,
  },
});
```

### `ThemeInitOptions`

```typescript
interface ThemeInitOptions {
  /** Initial theme. Default: 'system' */
  default?: 'system' | 'light' | 'dark';

  /** Log theme decisions to console. Useful during development. */
  debug?: boolean;

  /**
   * Persist the user's preference across sessions.
   * Set to `false` to disable all persistence. Omit to use localStorage with no prefix.
   * `type: 'cookie'` accepts more fields (path/domain/expires/sameSite/partitioned) —
   * see `@iyulab/components`'s `BrowserStorage` reference for the full shape. Note there
   * is no `'sessionStorage'` backend — only `'localStorage'` and `'cookie'`.
   */
  store?: false | { type: 'localStorage'; prefix?: string } | { type: 'cookie'; prefix?: string };

  /**
   * Inject built-in CSS custom property definitions (light.css / dark.css).
   * Set to `false` when providing your own theme tokens.
   * Default: true
   */
  useBuiltIn?: boolean;
}
```

---

## Reading and changing the theme at runtime

Access the `Theme` utility through the `app.theme` property:

```typescript
// Read the current theme
app.theme.get();           // 'system' | 'light' | 'dark' | undefined

// Change the theme
app.theme.set('dark');     // 'system' | 'light' | 'dark'
app.theme.set('system');   // revert to OS preference

// Check if Theme.init() has run
app.theme.isInitialized;   // boolean
```

---

## Theme in components

All `@iyulab/components` elements respond to theme changes automatically via CSS custom
properties. Use the same tokens in your own styles — but pick the right **layer**.

### Three layers, and which one you should touch

| Layer | Example | Override it? |
|---|---|---|
| **Palette** | `--u-blue-600`, `--u-neutral-800` | ❌ **No.** A palette name is a promise about its value — redefining `--u-blue-600` to your brand colour also repaints every place that genuinely needs *blue* (info badges, charts, links). |
| **Role** | `--u-primary-color`, `--u-txt-color`, `--u-border-color` | ✅ **Yes.** This is the rebranding surface. Each role token resolves to a palette entry per theme. |
| **Shell contract** | `--app-sidebar-*`, `--app-header-*` | ✅ Yes, when the shell should differ from the rest of the app. |

Rebranding is therefore one declaration:

```css
:root { --u-primary-color: #7B1FA2; }   /* sidebar active menu follows automatically */
```

---

## Shell surface tokens

The app shell (sidebar / mobile header) reads the tokens below. **Every one of them is
optional** — when unset it derives from a role token, so an app that only sets
`--u-primary-color` still gets a coherent shell.

| Token | Default | Applies to |
|---|---|---|
| `--app-sidebar-bg` | `--u-bg-color-raised` | Sidebar background |
| `--app-sidebar-fg` | `--u-txt-color` | Sidebar text and icons |
| `--app-logo-bg` | `--u-primary-color` | Square of a text logo (`logo: { text }`) |
| `--app-logo-color` | `--u-primary-txt-color` | Letters of a text logo |
| `--app-sidebar-active-bg` | `--u-primary-color` | Active menu background |
| `--app-sidebar-active-fg` | `--u-txt-color-inverse` | Active menu text |
| `--app-sidebar-group-active-fg` | `color-mix(--app-sidebar-active-bg 85%, black)` | Text of a group header whose group holds the active menu. It sits on the panel, not on the active background — a theme with a light active background sets it to its ink color, or the default derives a near-invisible color |
| `--app-sidebar-active-icon-color` | `--app-sidebar-active-fg` | Active menu icon — e.g. a brand color on a light active background |
| `--app-sidebar-active-indicator-color` | `--app-sidebar-active-bg` | Bar on the start edge of the active menu; the default matches the background, so it is not visible until set |
| `--app-sidebar-active-indicator-width` | `3px` | Width of that bar |
| `--app-sidebar-pressed-bg` | `--u-bg-color-active` | Surface of a toggle button that is on (`pressed`) — kept soft so it does not read as the current page |
| `--app-sidebar-pressed-icon-color` | `--u-primary-color-strong` | Icon of a toggle button that is on — shows the state when the sidebar is slim |
| `--app-sidebar-width` | `260px` | Sidebar width (`default` / `modal` states) |
| `--app-sidebar-width-slim` | `64px` | Sidebar width (`slim` state) |
| `--app-header-bg` | `--u-bg-color-raised` | Background of the mobile header and of the row of app actions above the page (`slot="actions"`) |
| `--app-header-fg` | `--u-txt-color` | Text there |
| `--app-mobile-bar-bg` | `--app-header-bg` | Background of the bottom bar on a phone |
| `--app-mobile-bar-fg` | `--u-txt-color-weak` | Its icons and names |
| `--app-mobile-bar-active-fg` | `--app-sidebar-group-active-fg` | Icon and name of the current screen there (`--u-txt-color` when neither is set) |
| `--app-mobile-bar-active-bg` | `color-mix(--u-primary-color 18%, transparent)` | Pill behind the current screen's icon |
| `--app-main-padding` | `32px` | Padding around the routed page. The page itself sits on `--u-canvas-bg-color` (the application background), so cards and tables on it keep `--u-bg-color` as their face |
| `--app-page-header-subtitle-lines` | `none` | Lines a `u-page-header` narrower than 640px keeps of its subtitle, with a button for the rest when text is cut. Set it once on the app root, e.g. `2` |
| `--app-page-header-gap` | `--u-space-2xl` | Space below a `u-page-header` (24px by default). Set it to `0` where the header sits in a column spaced by `gap` — the margin and the gap would add up |
| `--app-page-header-subtitle-measure` | `100%` | Longest line of a `u-page-header` subtitle, e.g. `72ch`; the loading bar stays inside it |
| `--app-sidebar-item-radius` | `8px` | Corner radius of a navigation item — links, group headers and buttons alike |
| `--app-sidebar-item-gap` | `12px` | Gap between a navigation item's icon and label — links, group headers and buttons alike |
| `--app-sidebar-item-padding` | `8px 12px` | Padding of a navigation item — links, group headers and buttons alike |
| `--app-sidebar-icon-size` | `20px` | Navigation icon size — links, group headers and buttons alike |
| `--app-sidebar-active-shadow` | `0 1px 3px var(--u-shadow-color-weak)` | Shadow under the active item — `none` for a flat current item |
| `--app-sidebar-active-shadow-hover` | `0 2px 6px var(--u-shadow-color-normal)` | Shadow under the active item on hover |
| `--app-timeline-rail-width` | `24px` | `u-timeline-item` rail column width — also the marker size when it holds an icon |
| `--app-timeline-marker-size` | `12px` | `u-timeline-item` plain marker size |
| `--app-timeline-time-width` | `4.5em` | `u-timeline-item` time column width under `time-position="start"` |

```css
:root {
  --app-sidebar-bg: #0F172A;          /* dark rail beside a light content area */
  --app-sidebar-fg: #CBD5E1;
  --app-sidebar-active-bg: #38BDF8;
  --app-sidebar-width: 220px;
}
```

**Hover states are derived, not separate tokens.** The active-menu hover is
`color-mix(in srgb, var(--app-sidebar-active-bg) 85%, black)`, so overriding either
`--app-sidebar-active-bg` or `--u-primary-color` moves the hover with it. There is no
token to set the two out of step — that is deliberate: a mismatched pair is the defect
this contract exists to prevent, not a feature.
