# API Reference — @iyulab/modern-app

## `AppConfig`

```typescript
interface AppConfig {
  /** Root element to render into. Default: document.body */
  root?: Element;

  /** Base path for all routes. Default: '/' */
  basepath?: string;

  /** Where the route lives: 'history' = the path, 'hash' = after `#` (static hosting, no server fallback). Default: 'history' */
  routerMode?: 'history' | 'hash' | 'memory';

  /** First address with `routerMode: 'memory'` (address kept inside the router — for tests). Default: the basepath root */
  initialPath?: string;

  /** Base URL for icon assets. Default: '/assets/icons/' */
  iconBasepath?: string;

  /** Route definitions. */
  routes?: RouteConfig[];

  /** Fallback rendered on 404 or unhandled errors. */
  fallback?: FallbackRouteConfig;

  /**
   * Global auth/authorization guard, called before every navigation.
   * `string` = redirect, `false` = cancel (403), `true`/undefined = proceed.
   */
  enter?: (ctx: RouteContext) => Promise<string | boolean> | string | boolean;

  /**
   * Global guard called before the current screen is replaced (after the route `leave` guards).
   * `false` = stay. Unsaved changes do not need it — see «Unsaved changes» in routing.md.
   */
  leave?: (ctx: RouteLeaveContext) => Promise<boolean> | boolean;

  /** Auto-navigate to the current URL on load. Default: true */
  initialLoad?: boolean;

  /** Intercept `<a>` tag clicks for client-side routing. Default: true */
  useIntercept?: boolean;

  /**
   * Back / Forward / reload return to where you were in the shell's main box; a new navigation starts at
   * the top. Off when the layout has a `scrollBehavior` hook. Default: true
   */
  scrollRestoration?: boolean;

  /** Layout configuration. Currently only 'sidebar' is supported. */
  layout: LayoutConfig;

  /** Theme initialization options. */
  theme?: ThemeInitOptions;

  /** i18next options plus optional plugins array. Omit to skip i18n. */
  i18n?: I18nInitOptions;

  /**
   * Boot-time auth gate. When set, resolves the session via `me()` before the app shell
   * is built. Omit for full backward compatibility (no gate). See `AuthGateConfig` below.
   */
  auth?: AuthGateConfig;

  /**
   * Command palette (find · Ctrl/⌘ K). Given → a «Find» button heads the sidebar and the shortcut opens it.
   * See `CommandsConfig` below.
   */
  commands?: CommandsConfig;
}
```

---

## `CommandsConfig`

The shell's command palette — `u-command-palette` from `@iyulab/components` (2.35+), wired to the app.

```typescript
interface CommandsConfig {
  /** The app's domain sources (orders, customers …) — grouped after Recent and Screens, in this order. */
  sources?: ShellCommandSource[];   // { id, label, search(query, { signal }) => items | Promise<items> }
  /** Opening shortcut. 'mod+k' = ⌘K on macOS, Ctrl+K elsewhere. false = only the Find button. Default 'mod+k' */
  shortcut?: string | false;
  /** Recently chosen items (those with href) first for the empty query, kept in localStorage per app. Number = how many. Default false */
  recent?: boolean | number;
  /** The Screens group — the sidebar's links after `hasPermission`. Default true */
  screens?: boolean;
  /** Field placeholder. Empty → the locale's commandPlaceholder */
  placeholder?: string;
  /** false = no Find button in the sidebar (open it from your own place with app.showCommands()). Default true */
  button?: boolean;
  /** Show the shortcut (Ctrl K, ⌘K) at the end of the Find button. Default false */
  showShortcut?: boolean;
}

interface ShellCommandItem extends CommandItem {   // CommandItem: { id, label, description?, icon?, iconLib?, href?, keywords?, matches?, data? }
  /** Runs when chosen — instead of navigating to href. */
  run?: () => void;
  /** 'document' opens href with a browser navigation instead of the router — like a sidebar link's navigate. */
  navigate?: 'router' | 'document';
  /** '_blank' opens href in a new tab — like a sidebar link's target. */
  target?: '_self' | '_blank';
}
```

```typescript
await app.load({
  layout: { type: 'sidebar', hasPermission, main: [ /* links */ ] },
  commands: {
    recent: true,
    sources: [{
      id: 'orders', label: 'Orders',
      search: async (q, { signal }) => q
        ? (await api.findOrders(q, { signal })).map((o) => ({ id: o.id, label: o.number, description: o.customer, href: `/orders/${o.id}` }))
        : [],
    }],
  },
});
```

- **Screens come from the sidebar** — the links that pass `hasPermission`, with their group or section name as the
  description, and the way the sidebar opens them: a link with `navigate: 'document'` (a help site on the same origin)
  leaves the app with a browser navigation, one with `target: '_blank'` opens a tab. There is no second list of screens
  or permissions to keep.
- **The shortcut does not fire inside an edit field** (input, textarea, contenteditable) or during IME composition —
  an editor's own Ctrl+K (insert link) keeps working. Open it from code with `app.showCommands()`.
- **Choosing** an item with `run` runs it; otherwise `href` opens as its `target` / `navigate` say, through
  `app.navigate` by default. Recent items keep that way. A new query aborts the
  previous `search` call (`signal`); a source that fails shows «Couldn't search {label}» without hiding the others.

---

## `LayoutConfig`

```typescript
type LayoutConfig = SidebarLayoutConfig & {
  /** Responsive breakpoints [tablet-min, desktop-min] in px. Default: [768, 1024] */
  breakpoints?: [number, number];
};
```

---

## `ThemeInitOptions`

```typescript
interface ThemeInitOptions {
  /** Initial theme. Default: 'system' */
  default?: 'system' | 'light' | 'dark';

  /** Log theme decisions to console. */
  debug?: boolean;

  /**
   * Persist the user's preference.
   * Set to `false` to disable persistence.
   * Default: localStorage with no prefix.
   * `type: 'cookie'` also accepts path/domain/expires/sameSite/partitioned — see
   * `@iyulab/components`'s `BrowserStorage` reference. No `'sessionStorage'` backend exists.
   */
  store?: false | { type: 'localStorage'; prefix?: string } | { type: 'cookie'; prefix?: string };

  /** Apply built-in CSS custom properties. Default: true */
  useBuiltIn?: boolean;
}
```

---

## `RouteConfig`

`RouteConfig` is re-exported unchanged from `@iyulab/router` — see its README for the full
reference. Supports `children: RouteConfig[]` for nested routes (a matched parent renders
its own `<u-outlet>` to host the matched child) — see `docs/routing.md`'s "Nested routes"
section for an example.

```typescript
interface RouteConfig {
  /** Matches the root path (equivalent to `path: ''`). */
  index?: boolean;

  /** Path string or `URLPattern`. Supports `:param` segments. */
  path?: string | URLPattern;

  /** Sets `document.title` when the route activates. */
  title?: string;

  /** When to remount — content is kept while `key(ctx)` is unchanged. Default `ctx => ctx.href` (leaf) / constant (has `children`). */
  key?: (ctx: RouteContext) => string;

  /** Case-insensitive path matching. Defaults to `false`. */
  ignoreCase?: boolean;

  /** Identifier used internally by the router (auto-generated if omitted). */
  id?: string;

  /** Metadata merged parent → child, exposed on `RouteContext.metadata`. */
  metadata?: Record<string, unknown>;

  /**
   * Guard called before this route activates.
   * - Return a `string` to redirect.
   * - Return `false` to cancel navigation.
   * - Return `true` (or nothing) to proceed.
   */
  enter?: (context: RouteContext) => Promise<string | boolean> | string | boolean;

  /**
   * Guard called before this route's screen is replaced — `false` stays (Back/Forward included).
   * Gets `{ from, to }`; `to` is the destination's address.
   */
  leave?: (context: RouteLeaveContext) => Promise<boolean> | boolean;

  /** Child routes, matched relative to this route's path. */
  children?: RouteConfig[];

  /** Render function. May be async. */
  render: (context: RouteContext) => RenderResult | Promise<RenderResult>;
}
```

---

## `RouteContext`

```typescript
interface RouteContext {
  /** Full URL string. */
  href: string;

  /** Domain name portion of the URL (e.g. `https://example.com`). */
  origin: string;

  /** Configured basepath. */
  basepath: string;

  /** Full path including query string and hash. */
  path: string;

  /** Pathname portion of the URL. */
  pathname: string;

  /** Named URL parameters extracted from the path pattern. */
  params: Record<string, string | undefined>;

  /** Parsed query string. `query.get('key')` returns `string | null`. */
  query: URLSearchParams;
  pageQuery: URLSearchParams;      // hash mode: the query before `#`; otherwise the same as `query`

  /** Hash portion of the URL, if present. */
  hash?: string;

  /** Metadata merged parent → child from the matched route chain. */
  metadata: Record<string, unknown>;

  /**
   * How this screen was reached. `type` is `push` (a new entry), `replace`, `reload`, or `traverse`
   * (Back/Forward returned to an existing entry). `entryKey` names the history entry — the same value
   * when you come back to it, so per-entry memory (scroll, selection) keys on it.
   */
  navigation: { type: 'push' | 'replace' | 'reload' | 'traverse'; entryKey: string };

  /**
   * Report loading progress (0–100).
   * Drives the progress bar shown in the layout header.
   */
  progress: (value: number) => void;
}
```

---

## `FallbackRouteConfig`

```typescript
interface FallbackRouteConfig {
  /**
   * Sets `document.title` when the fallback renders. A function is called with each failure — use it when the
   * title depends on the error. Returning nothing (or an empty string) falls back to the error message.
   */
  title?: string | ((context: RouteContext & { error: RouteError }) => string | undefined);

  render?: (context: RouteContext & { error: RouteError }) => unknown;
}
```

`RouteError` (`code`/`original`/`timestamp` alongside the inherited `message`) is always populated
when the fallback fires. It and its subclasses (`AccessDeniedError` — an `enter` guard returned `false`,
code 403 · `NotFoundError` · `ContentLoadError` · `ContentRenderError` · `OutletMissingError`) are
exported from `@iyulab/modern-app` — tell a blocked screen from a missing one with
`ctx.error instanceof AccessDeniedError` and render it as `<u-empty-state variant="no-access">`.

Without a `fallback`, `app.load()` draws `<u-empty-state>` itself: 403 → `no-access` · 404 → `not-found` ·
anything else → `error` (title "Couldn’t open this page", the error message as description).
That default is exported as `defaultFallback` — an app that constructs its own `Router` passes it
(`new Router({ root, routes, fallback: defaultFallback })`) to get the same screens and tab titles.

---

## `I18nInitOptions`

```typescript
type I18nInitOptions = i18next.InitOptions & {
  /** i18next plugins to register via i18next.use() before init. */
  plugins?: (Module | NewableModule<Module> | Newable<Module>)[];
};
```

---

## `NotificationOptions`

```typescript
interface NotificationOptions {
  title?: string;
  duration?: number;   // milliseconds, default 4000, 8000 with actions
  actions?: { label: string; onClick?: () => void }[];   // buttons under the message; choosing one closes it
  position?: 'top-left' | 'top-center' | 'top-right'
    | 'middle-left' | 'middle-center' | 'middle-right'
    | 'bottom-left' | 'bottom-center' | 'bottom-right';
}
```

---

## `AuthGateConfig` / `AuthGateContext`

The framework owns only the orchestration (check → branch → reload) — session lookup/login itself
(HTTP), the user/permission shape, and mid-session 401 handling belong to the app (or
`@iyulab/enterprise`'s `createAuthClient`/`createODataService`).

```typescript
/**
 * A session lookup's answer. "Signed out" and "could not tell" are different answers — treating a
 * brief 503 as signed out sends a signed-in user to the login screen. `@iyulab/enterprise`'s
 * `createAuthClient().fetchMe()` returns exactly this shape: `me: () => auth.fetchMe()`.
 */
type AuthSession<TUser = unknown> =
  | { status: 'authenticated'; user: TUser }   // shell loads; app.user = user
  | { status: 'anonymous' }                    // renderLogin
  | { status: 'unknown'; error: unknown };     // renderUnavailable

interface AuthGateConfig {
  /**
   * Resolve the current session — sync or async. Throwing counts as `unknown`. An answer whose
   * `status` is not one of the three makes `app.load()` reject with a `TypeError`: a user object
   * or `null` is never guessed to mean "signed in".
   */
  me: () => AuthSession | Promise<AuthSession>;

  /**
   * Renders login UI into `context.root` when unauthenticated. Call `context.onSuccess()` on
   * success. Return a cleanup function to have it called on app load/`unload`.
   */
  renderLogin: (context: AuthGateContext) => (() => void) | void;

  /**
   * Renders a "can't reach the server" view into `context.root` when the session is `unknown`
   * (or `me()` throws). Call
   * `context.retry()` to check again (a retry button, the `online` event). Return a cleanup
   * function to have it called on app load/`unload`. Without it, `app.load()` rejects with
   * that error.
   */
  renderUnavailable?: (context: AuthGateUnavailableContext) => (() => void) | void;

  /** Called once authenticated, right before the app shell is built. */
  onAuthenticated?: (user: unknown) => void | Promise<void>;
}

interface AuthGateContext {
  /** Root element to render the login UI into (same as `AppConfig.root`, default `document.body`). */
  root: Element;
  /** Call on successful login — the app (re)loads and the shell appears. */
  onSuccess: () => void;
}

interface AuthGateUnavailableContext {
  /** Root element to render into (same as `AppConfig.root`, default `document.body`). */
  root: Element;
  /** The `unknown` answer's `error`, or what `me()` threw. */
  error: unknown;
  /** Check again — the app (re)loads and calls `me()` again. */
  retry: () => void;
}
```

---

## `app` singleton methods

| Method | Signature | Description |
|--------|-----------|-------------|
| `load` | `(config: AppConfig) => Promise<void>` | Initialize and mount the application |
| `unload` | `() => void` | Tear down layout, router, and observers |
| `navigate` | `(path: string) => void` | Push a new route |
| `showCommands` | `() => void` | Open the command palette (when `commands` was given) |
| `setTitleBadge` | `(text: string \| undefined) => void` | The mark beside the app's title; `undefined` goes back to `layout.titleBadge`, `''` hides it |
| `notice` | `(msg, opts?) => Promise<ToastHandle>` | Show a neutral toast |
| `info` | `(msg, opts?) => Promise<ToastHandle>` | Show an info toast |
| `success` | `(msg, opts?) => Promise<ToastHandle>` | Show a success toast |
| `warning` | `(msg, opts?) => Promise<ToastHandle>` | Show a warning toast |
| `error` | `(msg, opts?) => Promise<ToastHandle>` | Show an error toast |

### `app` singleton properties

| Property | Type | Description |
|----------|------|-------------|
| `config` | `AppConfig \| undefined` | Current config passed to `load()` |
| `router` | `Router \| undefined` | Underlying `@iyulab/router` instance |
| `screen` | `ScreenSize \| undefined` | Current responsive screen size |
| `user` | `unknown` | Authenticated user when the `auth` boot gate is used; `undefined` if unauthenticated or unused |
| `theme` | `Theme` (static) | Theme utility — `get()`, `set()`, `resolved()`, `accent()`, `isInitialized`. Branch on `resolved()` (always `'light'` or `'dark'`), not `get()`, which can be `'system'` |
| `i18n` | `i18next` | Raw i18next instance |

## `bindKeys(map, options?)`

Screen-level keys (`j`/`k` through a list, `a` to act, `/` to search) bound in one call. Returns the function that
unbinds — call it when the screen leaves.

```ts
import { bindKeys } from '@iyulab/modern-app';

connectedCallback() {
  super.connectedCallback();
  this.unbind = bindKeys({ j: () => this.move(1), k: () => this.move(-1), a: () => this.act(), '/': () => this.search.focus() },
    { when: () => !this.loading });
}
disconnectedCallback() { super.disconnectedCallback(); this.unbind?.(); }
```

- Keys are written like `CommandsConfig.shortcut`: `'j'`, `'shift+x'`, `'mod+enter'`, `'escape'`, `'/'`.
- A plain key is left alone while the person types (input, textarea, select, contenteditable), during IME composition,
  with an unlisted modifier held, and when something else already prevented the event. A key written with
  `mod`/`ctrl`/`meta` also works from inside a field.
- A symbol (`'?'`, `'/'`) matches by the character, whatever Shift it took on that keyboard.
- The handler runs with the default action already prevented.
- `options.target` — where to listen (default `document`). `options.when` — return `false` to leave keys alone.
