# Changelog

## [Unreleased]

### Added

- **`u-decision-list`** — questions only a person can settle, grouped by cause: rows an import could not read, deposits that match
  nothing, records that overlap. The selected line opens with the reason and its answers (`1`–`9` pick one); a settled line folds to
  how it was settled, with Undo. It holds no answers itself: `item-choose` and `item-undo` tell the app, which sets `settled` on the item.
  With `appearance="open"` every question keeps its answers beside it, for a handful that have nothing to do with each other.
- **`u-inline-edit`** — one line of a settings or master-data page: label, value, note. The value reads as text and becomes the editor
  you slot in when it is pressed; Enter or leaving the line settles it, Escape gives up, and focus comes back to the value. With `was`
  the line shows the old value struck through beside the new one, with Revert, until the page saves.

### Changed

- **Runtime dependency ranges follow the current releases** (`i18next` `^27.2.17`). No behaviour change.

### Fixed

- **`focus()` works on an element that was just added**, as it does on a native one (`u-inline-edit`, the sidebar buttons, links and groups). It waited for nothing and did nothing,
  without an error, until the first render had made the control inside. Needs `@iyulab/components` of the same release.
- **`u-page-header` and `u-action-bar`: actions wider than a narrow place no longer run past its edge.** On their own row they were
  held at the width of their content, so a search field beside a button was cut off at the side of a phone. They now shrink
  to the row, and buttons that still do not fit go to the next line. Nothing changes where they fit.

## [0.74.0] - 2026-12-30

### Added

- **A sidebar group keeps the user's folding.** Give the group a `key` and, with `layout.store` on, it opens after a reload the way the
  user left it. A group that opened by itself because it holds the current screen is not recorded.
- **A text logo.** `logo: { text: 'MES' }` draws two or three letters in a square of the brand colour, in the open sidebar, the slim rail and
  the mobile header; `--app-logo-bg` and `--app-logo-color` set its colours. The link around any logo is `::part(logo)`.
- **A cell of the bottom bar can stand for a wider area than its menu row.** `mobileBar: { pattern }` on a sidebar link decides
  where the cell is current; the menu keeps following the link's own `pattern` or `href`.
- **`u-attention-list`: `--attention-warning-count-color`** colours the count of a `warning` line in `appearance="lead"`. Not set, the count
  keeps the text colour, as before.
- **A sidebar menu can show which of its entries is in force.** `checked` on an entry of a `type: 'menu'` item (a role, a
  workspace) draws a check mark at the chosen one, and it is said to a screen reader (`menuitemradio`, `aria-checked`).
- **`app.navigate(path, options)` takes the router's navigation options.** `{ keepScroll: true }` writes a filter or a sort of
  the same screen to the address without sending the reader back to the top; `{ pageQuery: { key: value } }` changes the query before `#` in hash mode;
  `{ replace: true }` replaces the current entry.

### Changed

- Requires `@iyulab/components` 4.2.0 and `@iyulab/router` 0.29.0.
- **In the icons-only sidebar, a group's icon opens a list of its links** beside it. It went to the group's first link, and the
  others could only be reached after expanding the sidebar. The list is `::part(group-list)`.

### Fixed

- **The links of a folded sidebar group are out of the Tab order.** They were invisible but still took the focus, one by one.
- **`<u-page-header>`: in a narrow header the back link has its own line above the title.** It took a column beside the title, so on
  a phone the title and the subtitle lost that width and started indented. It moves below the width at which the actions drop
  under the title (`--page-header-fold`, 640px); a wide header is unchanged. `::part(back)` rules made for this can go.
- **A logo function that returns nothing for a state draws no link there.** An empty link named after the app stayed in the
  tab order.
- **`<u-master-detail-layout>`: the detail pane's footer is on screen before the page is scrolled.** The pane's height limit
  was the one it has once it sticks to the top, so under a page header or tabs its last part — the footer with the main
  action — began below the visible area. The limit now follows where the pane starts, while scrolling and when the content
  above changes. Starting close to the bottom, the pane keeps `--detail-min-height` (default `20rem`). An override of
  `max-height` on `::part(detail)` made for this can go.

## [0.73.0] - 2026-12-23

### Added

- **`<u-stage-flow>`: a cell can say more on fewer lines.** `StageFlowItem.remark` (with `remarkTone`) is a short aside at
  the end of the stage's name line — how it changed since yesterday; `noteTone` colours the `note` pill alone, leaving the
  count neutral; and `description-placement="beside"` sets the supporting line next to the count in `cells`. New part:
  `remark`.
- **`<u-stage-flow>`: `--stage-flow-bar-height: 0px` folds the picture away** in `cells`, its margins included, so a narrow
  screen can keep name, count and slot only. The pile's accessible name stays.
- **`<u-empty-state>`: `--empty-state-description-size` and `--empty-state-description-measure`** — the description's type
  size (default: the caption step, as before) and its longest line (default: none, as before).

- **The sidebar keeps the user's collapsed choice.** `layout.store` takes the same options as `theme.store`
  (`{ type: 'localStorage', prefix }`); the sidebar then opens the way the user left it on a wide screen, from the first
  picture on. Off by default. The states the width decides are not kept.

### Fixed

- **The elements work under a strict `style-src`.** `<u-attention-list>`, `<u-stage-flow>`, `<u-info-section>` and the sidebar
  wrote `style` attributes, which a content security policy without `unsafe-inline` refuses; bars lost their length.
- **A collapsed sidebar stays collapsed when the window is narrowed and widened again.** It came back expanded.
- **`<u-page-header>`: several badges in the `status` slot stand apart.** Badges written one after another touched each other.
- **`<u-attention-list selectable>`: the coloured count or words of the selected line keep their contrast.** On the selected
  face a warning tone that passed on the page fell to 4.4:1; the tone is now set a little closer to the text colour there.

## [0.72.0] - 2026-12-16

### Changed — breaking

- **`@iyulab/components` 4 is required** (peer `^4.0.0`). This package imports components through the named subpaths that
  4.0 introduced, so 3.x no longer works with it; move both in the same install. The 4.0 changelog has the migration
  table for an app's own imports.
- **`@iyulab/router` 0.28 is required** (peer `^0.28.0`). Its `useRoute()` reads the current route from your own React tree.

### Changed

- **`<u-stage-flow>`: an empty stage, a reason and the selected cell read at a glance.** A stage with a count of 0
  draws its count in the fainter text colour. The `note` pill is now the tone's strong colour on its pale ground
  (`--u-danger-bg-color` · `--u-warning-bg-color`; neutral: the hover ground) instead of white on the solid tone, so it
  no longer competes with the count and bar that already carry the tone. In `appearance="cells"` the selected stage
  stands on the raised ground (`--u-bg-color-raised`) instead of the panel's own colour, so it is visible when the
  cells are rows, where the side rule is the only other mark.

## [0.71.0] - 2026-12-10

### Added

- **`<u-page-header>`: `--app-page-header-gap` and `--app-page-header-subtitle-measure`.** The space below the header
  (default 24px, as before) and the longest line of the subtitle (default: the header's width, as before). A theme that
  stacks the header in a column spaced by `gap` sets the first to `0`, so the space below the header is the column's gap
  alone instead of the two added together. The loading bar of the subtitle stays inside the measure, so the header does
  not move when the data arrives.
- **`<u-empty-state>`: `--empty-state-icon-bg` and `--empty-state-icon-color`** — the colours of the circle behind the
  icon and of the icon.

### Changed

- **`<u-empty-state>` draws its default icons as line icons on a soft circle, not emoji.** Emoji differ by font and
  platform and ignore the theme's colours and dark mode. The five variants keep a distinct icon each (a file, a magnifier,
  a warning triangle, a lock, a compass); `error` puts its icon on the soft danger colour, the others on a soft neutral.
  The circle is drawn by the icon area, so an icon given through `slot="icon"` sits in the same circle — an app that drew
  its own circle around a slotted icon removes it. `--empty-state-icon-size` is now the icon's size inside the circle
  (default 20px, the circle 44px); it was the size of the emoji (32px).

## [0.70.0] - 2026-12-10

### Added

- **`<u-attention-list>`: `--attention-selected-bg`** — the surface of the selected line (default: the hover surface).
- **`<u-master-detail-layout detail-fit="master">`** — the detail pane is never taller than the list: a long record
  scrolls in the pane's body and its footer stands at the list's bottom edge. `--detail-min-height` (default `20rem`)
  is the floor beside a very short list. The default (`content`) is unchanged.
- **`bindKeys(map, options?)`** — screen-level keys (`j`/`k`, `a`, `/`) in one call, with the guards written once:
  plain keys stay out of fields, IME composition and already-handled events. Returns the unbind function.
- **`<u-attention-list>` reads as a work queue.** An item's `group` stands consecutive lines under a head (name and
  line count) that sticks while the list scrolls; `measure` writes words where the count stands ("9 days over"); `level`
  (`0`–`1`) draws a thin bar under it in the urgency colour. The measure is written in its line's urgency colour.
- **`<u-attention-list appearance="lead" stack-below>`** — below that width the count (or the measure and its bar) takes
  a line of its own and the text runs under it at full width. A selectable line drops its remark there and keeps the chevron. `stack-below` did nothing in `lead` before. New parts `group`, `level`. Lists without them are unchanged.
- **`<u-timeline time-position="start">` stands the times in a column before the rail** — a dated log read down its
  dates. The column is `--app-timeline-time-width` wide (`4.5em`); the default (`inline`) is unchanged.
- **`<u-page-header>`: `--page-header-fold` moves the width at which the actions drop under the title** (`640px`).
  A header with one short action can keep it on the title row on a phone.
- **`<u-master-detail-layout>`: the detail pane has a header and a footer that stay put.** `slot="detail-header"` and
  `slot="detail-footer"` stand above and below the `detail` slot, which now scrolls alone; an empty one takes no room.
  `detail-label` names the pane (a complementary region). New parts `detail-header`, `detail-body`, `detail-footer`.
- **`<u-master-detail-layout>` tells when it turns narrow**: the `overlay-change` event (`detail.overlay`) and the
  read-only `overlay` property, for screens that put the detail in another container below the breakpoint.
- **`<u-attention-list appearance="breakdown">` reads a total in parts.** The count stands first, a bar beside it shows
  the count's shares (`shares`, each with a tone and a label written under the bar), then what it is and the action. An
  `action` without `href` is done in place and fires `item-action`; `busy` shows it running, and `remark` writes a word
  where a line has no action; `sharesNote` sets the caption under the bar. The default list is unchanged.
- **`<u-attention-list selectable>` chooses a line.** Each line becomes one button across the row, `selected` holds the
  chosen index and `item-select` reports a change; the list is one Tab stop and `↑` `↓` `Home` `End` move the selection.
- **`<u-attention-list appearance="lead">`** puts the count first in the urgency colour and draws no rail.
- **`mobileHeader: false` on the sidebar layout leaves out the phone's top header while the bottom bar is shown** — the
  menu button already stands in the bar, so the screen starts at its own title. Without a bar the header stays.
- **`AttentionItem.trend` draws a short series over a line's closing remark** — small bars in the line's urgency colour,
  scaled to the largest value. The bars are decoration; the `remark` says what they mean.
- **`<u-attention-list appearance="breakdown" stack-below="480">` stacks in a narrow place.** Below the given width
  (the element's own, in px) the text stands beside the count and the share bar and the action go under it — four
  columns on one line would leave the text a character wide. Without the attribute nothing changes.
- **`<u-stage-flow>` draws piles, lays out as cells and selects in place.** A stage with `groups` shows its count as a
  pile of marks, one per record (`per` for more), each group in its tone — how many wait and how many of them are late.
  `appearance="cells"` puts name, count, picture and a per-stage slot (`stage-N`) in a cell, and `stack-below` turns the
  cells into rows in a narrow place. `selectable` makes the
  stages pressed-state buttons moved with the arrow keys, with `selected` and a `stage-change` event, for a flow that
  is the index of what is shown beside it. Without these the element is unchanged. Needs the `u-unit-chart` element of
  `@iyulab/components`.
- **`<u-action-bar docked>` — a page's action bar on the edge of the content area.** It sticks to the bottom edge of the
  scrolling area and reaches its sides, so on a phone it sits directly above the bottom navigation instead of floating
  inside the page's padding; its content lines up with the page's. `u-sidebar-layout` tells the page how much padding
  its content area has (`--u-page-inset-block-end`, `--u-page-inset-inline-start`, `--u-page-inset-inline-end`).
  `sticky` is unchanged.
- **`<u-page-header loading>`.** While a page fetches its record the title and the subtitle are placeholder bars of the
  same height (the header does not move when the data arrives), the status is hidden, and the heading stays a level-1
  heading marked busy — named by `title` if one is given. The eyebrow and the actions stay.

### Changed

- **Needs `@iyulab/components` 3.12.0 or later** (peer `>=3.12.0`) — `<u-stage-flow>` draws its piles with
  `u-unit-chart`, new in that release.

- **`<u-master-detail-layout>`: the scroller of the detail pane is `::part(detail-body)`, not `::part(detail)`.** The
  pane is the sticky box around the three layers. A rule that set `overflow` or scroll padding on `::part(detail)`
  moves to `::part(detail-body)`; `top` stays on `::part(detail)`.
- **`<u-stage-flow appearance="cells">` as rows puts a stage's slot beside its second line**, above the pile — it sat
  under the pile. A row now reads name, then description and slot, then the pile; the wide layout is unchanged.
- **A collapsed group in an open sidebar writes its whole count.** The sum of the links inside was cut to `99+` there as well as on the icon rail; the open sidebar has the row's width, so it now writes the number in full, grouped for the document's language (`1,020`). The icon rail and the phone's bottom bar still shorten it.
- **Runtime dependency range follows the current minor release** (`i18next` `^27.2.11`). No behaviour change.

### Fixed

- **`<u-attention-list selectable>` keeps keyboard focus when the focused line is taken out of `items`** — focus moves
  to the line now chosen instead of falling to the document.

## [0.69.0] - 2026-12-09

### Changed

- **On a phone, a toast at the top of the screen stands below the mobile header**, so the menu button and the app's actions
  can be pressed while it shows. `top-right` is the default position, so every app sees this. The shell says how high the
  header is (`--u-viewport-inset-top` on `<html>`). Needs `@iyulab/components` 3.11.

### Fixed

- **A toast at the bottom of the screen no longer covers the bottom bar of a phone** (`mobileBar`) and takes its presses. The
  shell says how high the bar is (`--u-viewport-inset-bottom` on `<html>`) and toasts stand above it. Needs
  `@iyulab/components` 3.11.
- **An app with `commands` opens on a phone without the menu over the page for a frame or two.** `app.load()` now reads the
  screen size before it draws the layout; the first `screen-resize` event comes that much earlier.
- **`u-sidebar-layout` no longer draws again after it is removed.** The timer that hides the route progress bar 300ms after a
  navigation is cancelled on removal; in a jsdom test it could fire after the environment was gone (`window is not defined`).
  A shell that is put back is not left loading, and a navigation that starts within those 300ms keeps its progress bar and
  does not take over the error colour of the one before.
- **A `u-sidebar-layout` that is moved in the page measures its content again**, so a long page without controls can still be
  scrolled from the keyboard after the move.

## [0.68.0] - 2026-12-08

### Added

- **`slot="actions"` of `u-sidebar-layout`: the app's actions on every screen, declared once.** They stand in a row above the
  page that does not scroll, and in the mobile header on a phone. `slot="mobile-actions"` stays for actions that belong to the
  phone only. New part `actions`.
- **`slot="sidebar-footer"`**: the app's own content at the foot of the sidebar, above the `footer` items.
- **`slot="mobile-title"`**: the name of the current screen in the mobile header, in place of the app's title.
- **`titleBadge` and `app.setTitleBadge(text)`**: a short mark beside the app's title — staging, a tenant, a server — that can
  change while the app runs. New part `title-badge`.
- **`slim: false`**: the sidebar never shrinks to icons and has no collapse button.
- **`commands.button: false`** leaves out the «Find» button of the sidebar; the palette, its shortcut and `app.showCommands()`
  stay. **`commands.showShortcut: true`** shows the shortcut (`Ctrl K`, `⌘K`) on that button. Any `type: 'button'` item takes
  `shortcut` and `showShortcut` too.
- **`--app-page-header-subtitle-lines`**: how many lines a `u-page-header` narrower than 640px keeps of its subtitle. A button
  opens the rest, and is there only when text is cut. Without the property nothing is folded.
- **`app.success` and the other notices take `actions: [{ label, onClick }]`**: buttons such as «Undo» under the message. They
  now resolve to a handle whose `closed` tells how the notice ended. Needs `@iyulab/components` 3.10.

### Changed

- **The peer `@iyulab/components` is now `>=3.10.0`** (was `>=3.3.0`).
- **Counts stay visible where their link is hidden.** A sidebar that shows icons only draws the count as a small mark on the
  icon (`99+` above 99, a dot for a longer word). The header of a closed group and the Menu button of the bottom bar show the
  sum of the counts they hide, in the strongest of their tones; the sum is part of their accessible name. New part
  `count-mark`.

### Fixed

- **The detail of `u-master-detail-layout` grows when its record arrives later beside a short list.** In a container without a
  height of its own, the pane was held at the height the layout had while the record was still loading, and its end was cut
  off. It now grows with its content up to the visible height, also when it covers the list. A container with a height is as
  before.
- **A count that is a word longer than three letters no longer covers the next cell of the bottom bar.** It is a dot there; the
  word stays in the accessible name.
- **A sidebar without `footer` items no longer keeps an empty strip with a line at its foot.**

## [0.67.0] - 2026-12-07

### Added

- **`@iyulab/modern-app/app`: the shell without the page parts.** The package root registers every part
  (`u-page-header`, `u-wizard`, …); an app that uses only the shell imports `app`, its types and `defaultFallback` from
  here and does not carry them. The README lists what each import registers.
- **`routerMode: 'memory'` and `initialPath`**: the address is kept inside the router, to test a screen inside the shell
  without touching the address and history of the page.

### Changed

- **Needs `@iyulab/router` 0.27**, which has the in-memory address. If your app lists the router itself, raise it too.

### Fixed

- **An app opened on a phone no longer shows the desktop sidebar sliding away on its first frame.** The first screen size
  the shell reads is where it starts, so `u-sidebar-layout` takes that state without its transition; a toggle or a resize
  across a breakpoint afterwards still moves.
- **The shell and `u-master-detail-layout` load where `ResizeObserver` is missing** (jsdom). `app.screen` is `'large'` there.
- **The number of the current step of `u-wizard`, the mark of a step with an error, and the icon of a sidebar toggle
  that is on are readable in the dark
  theme.** They used the colour the theme makes for surfaces, which as text on the dark page reaches a contrast of 2.7
  to 3.8; they now use the text step of the same role (`--u-<role>-color-strong`, 4.8 or more). In the light theme
  they are slightly darker.

## [0.66.0] - 2026-12-04

### Added

- **A place for the application's own actions in the mobile header of `u-sidebar-layout` — `slot="mobile-actions"`.** The header
  of the shell on a phone held only the logo and the title, so an application with notifications or an account menu drew a
  second row under it. Slotted elements stand after the title, before the menu button; on wider screens they are not drawn, and
  an empty slot leaves the header as it was. New part `mobile-actions`.

## [0.65.0] - 2026-12-04

### Added

- **A bar at the bottom of the screen on a phone — `mobileBar: true` in the layout config.** Below the small breakpoint the
  shell then shows the first links of the menu in a bottom bar, with a «Menu» button that opens the rest (and replaces the
  one in the mobile header), the way a mobile app does. Off by default. `mobileBar` on a link chooses
  which ones stand there (`{ label, icon, lib }` gives a shorter name and an icon); counts, permissions and the current page follow the menu item.
  New locale keys `mobileBar` and `mobileBarMenu`, part `mobile-bar`, and `--app-mobile-bar-*` tokens.

### Fixed

- **The closed menu panel on a phone no longer takes keyboard focus.** It was moved off screen but stayed in the tab order
  and the accessibility tree, so `Tab` walked through menu items nobody could see.
- **A shell drawn after the `ScreenObserver` starts at the right size.** The observer announces the first reading once, so a
  shell that appeared later (after sign-in, for instance) stayed on the desktop layout, and the menu button on a phone
  opened the desktop sidebar. It now starts from the observer's last reading; a starting `state` is no longer needed.
- **The header of the shell on a phone is a landmark.** It was the one part of the screen outside every landmark.

## [0.64.2] - 2026-11-28

### Fixed

- `u-master-detail-layout` (`detail`) and `u-sidebar-layout` (`overlay`) no longer throw `SyntaxError ... must start with '--'`
  on Chrome and Edge 90–124, which refuse a plain custom-state name. The state is published through the new
  `setCustomState` helper of `@iyulab/components` (`--detail` / `--overlay` on those engines), and the sheets read both forms,
  so the overlay covers the route content and the print layout follows the detail pane there as it does elsewhere. Needs
  `@iyulab/components` 3.3.0 or later; behaviour on Chrome and Edge 125+, Firefox and Safari is unchanged.

## [0.64.1] - 2026-11-18

### Changed

- **Requires `@iyulab/router` 0.26.0** (peer `^0.26.0`, it was `^0.25.0`). 0.26.0 types `RouteError.original` as `unknown` and releases the React root of a nested `u-outlet` when it is detached. No change to this package's own behaviour.

## [0.64.0] - 2026-11-16

### Added

- **`u-master-detail-layout` `detail-placement="start"`** — the detail pane can stand before the list (`start`) instead of after it (`end`, the default). A screen with the app sidebar on the left can dock its edit or registration form beside the sidebar while the list's identifying columns stay in view; the pane still appears when filled and goes away when emptied. The value is logical, so a right-to-left page mirrors it, and below the overlay breakpoint the detail covers the list from either side. Existing screens are unchanged.
- **Development-mode warning for an unknown value of an enumerated attribute** (`variant`, `format`, `size`, `trend`, `tone`, `appearance`, `layout`, `navigate`, `target`, `color`, `orientation`, `state`). A template attribute string is not
  type-checked, and a value outside the list matches no style rule, so the element silently rendered as if the attribute were
  unset — nothing in the console. It now logs one `console.warn` per element, attribute and value in development builds,
  naming the values that are accepted; rendering is unchanged and production builds do nothing. Built on `UElement.enumerated`
  of `@iyulab/components`.
- **`custom-elements.json` — a Custom Elements Manifest for every element.** The package ships `dist/custom-elements.json`
  (`@iyulab/modern-app/dist/custom-elements.json`, declared in the `customElements` field of `package.json`) so editors,
  documentation tools and AI agents can read each element's attributes, properties, events, slots and CSS parts without
  parsing the source. It is generated at build time (`npm run analyze`) and lists the events an element raises through
  `this.fire()` or `dispatchEvent()` with the type of their `detail`.

### Fixed

- **`u-action-bar` fills its width when its host is made a flex container.** `u-side-panel` (and `u-drawer`) set `display: flex; justify-content: flex-end` on the element in their `footer` slot, and a rule from the outer tree beats the bar's own `:host { display: block }` — so the bar's box became a flex item that shrank to its content and sat at the end, and the `summary` wrapped above the buttons instead of taking the free width. The bar's box now grows to the width its host gives it; in a block host nothing changes. The side-panel reference notes that the panel draws the footer's padding and divider, so a plain bar (not `sticky`) belongs there.
- **`u-page-header`: a long subtitle no longer pushes the actions below it.** The heading's flex basis was `auto`, which is the
  subtitle's one-line width; once that exceeded the page body the row wrapped instead of the heading shrinking, so the primary
  action sat under the subtitle on the left on some screens and at the top right on others at the same width. The heading now
  takes the remaining width and shrinks (`flex: 1 1 0`), and the actions drop to their own line only below the existing 640px
  own-width threshold. A header with a short subtitle renders as before.
- **`u-page-header`: the back link keeps its 24px touch target in Safari.** The target size was topped up with padding computed
  from the line height (`1lh`), and Safari resolves `1lh` once for elements sharing a stylesheet — a header drawn after one with
  a taller line height kept the first header's value, so its back link could shrink to the 15.6px line box and miss WCAG 2.2
  SC 2.5.8. The 24px floor (or `--u-target-size`) is now a declared minimum block size with the text centred in it. Layout is
  unchanged: the link is a centred flex item of the header row, whose height the title decides.
- **`u-info-field`: the value and the trend text keep their own direction in a right-to-left page.** A Latin value took the
  page's direction as its paragraph direction, so a trailing full stop or a leading sign jumped to the wrong end
  (`Blue Harbor Co.` read `.Blue Harbor Co`; `+3.2% MoM` lost its sign to the other end). The formatted value and `trendLabel`
  are now isolated and read in their own order; the box's alignment is unchanged and a left-to-right page renders as before.
  The label, the description and a slotted value follow the page as before (prose and widgets, not data). This relies on
  `@iyulab/components` ≥ the release that adds the shared `bdi { unicode-bidi: plaintext }` rule; with an older components
  the value still renders, isolated by the browser default.
- **`useUnsavedChanges` (`/react`): the latest `dirty` is recorded after the render commits, not during the render.** Writing the
  ref while rendering is impure: a render that React discards (concurrent rendering, Strict Mode's double render) could leave
  the leave-guard reading a `dirty` that never committed. The guard now reads the value of the last committed render; behaviour
  for committed renders is unchanged.

### Changed

- **Requires `@iyulab/components` ≥ 3.2.0** (the peer range was `>=2.39.0`). The enumerated-attribute lists above use
  `enumeratedValues` from that release; with an older components the module fails to load.
- **Runtime dependency range follows the current minor release** (`i18next` `^27.1.3`). No behaviour change.

## [0.63.0] - 2026-11-11

### Changed

- **`u-action-bar`, `u-page-header`, `u-timeline-item`, `u-master-detail-layout`, `u-sidebar-group` and `u-wizard` mirror under `dir="rtl"`.**
  Their margins, borders and text alignment were physical (`margin-left: auto` pushed the main actions to the right whatever the
  direction; the detail pane's divider and close button, the timeline rail and the sidebar group's indent sat on the left). They are now
  logical properties, so the danger group stays at the start and the main actions at the end in a right-to-left page.
  **Left-to-right rendering is unchanged.**
  The sidebar shell `u-sidebar-layout` mirrors too: the sidebar sits at the start edge (the right in a right-to-left page) and its
  separating border faces the page content, the modal drawer slides in from the start edge, the skip-to-content link appears at the
  start edge, and a sidebar menu opens its popup toward the end side (`left-start` instead of `right-start`). The horizontal step
  header of `u-wizard` follows the screen as well: in a right-to-left page the left arrow goes to the next step.

### Added

- **`u-info-field` takes `href` — a figure you can press.** A KPI tile that opens the list behind it had to be built by hand
  (`role="link"`, `tabindex`, click and Enter/Space handling, focus and hover styles outside the component). With `href` the
  whole field is a real link (`part="base"` becomes an `<a>`), with the same `target`, `rel` and `download` as `u-card`; a tile
  darkens its border on hover and keeps its focus ring inside its edge. Without `href` nothing changes.

- **`onUnsavedChange(listener)` — know when «unsaved changes» starts or stops.** A shell that shows unsaved work (a dot
  on a document tab, a mark in the window title) could only call `hasUnsavedChanges()` on a timer, running every
  screen's check each time. The listener is now called when the answer changes. The registry checks again when a check
  is registered or removed, when `useUnsavedChanges` gets a different `dirty`, when a `UnsavedChangesController` host
  updates, and on `markClean()`; a screen with a plain `trackUnsavedChanges` check calls the new `notifyUnsavedChange()`
  after changing what it reads. One check per tick, none while nobody listens. React: `useHasUnsavedChanges()` from
  `@iyulab/modern-app/react`.

### Changed

- **i18next 27.** The `i18next` dependency moves from `^26.3.6` to `^27.0.1`, and the package now asks for Node 22 or later
  (`engines`), as i18next 27 does. i18next 27 changes some defaults, so check the `i18n` you pass to `app.load()`:
  `fallbackLng` no longer defaults to `['dev']` (set your source language, as the setup guide does); an empty translation
  falls back like a missing one (`returnEmptyString: true` restores the old behaviour); a language code without a region
  is lower-cased (`cleanCode: false` keeps it as written); the default escape no longer rewrites `/`. `t()` is typed more
  strictly: a string with `{{variables}}` needs its options. The complete list is in the i18next 27 migration guide.
  The package's own calls (`translate()`, sidebar labels) behave the same.

### Fixed

- **Sidebar item names wrap instead of being cut off.** In the expanded sidebar, the names of links, groups, buttons
  (and their description line) and section titles were a single line ending in «…», with no tooltip or title, so a
  name longer than the sidebar — a long translated name, 200% text, or user text-spacing overrides — could not be
  read in full. They now wrap; a name that fits stays on one line at the same row height, and the collapsed
  (icon-only) sidebar is unchanged. The app title and subtitle in the sidebar header and the mobile header wrap the same
  way.

## [0.62.0] - 2026-10-31

### Fixed

- **Screen readers no longer announce «clickable» on the shell's and screens' buttons.** Measured with NVDA in browse
  mode, the sidebar toggler and button items, the overlay close button, the master-detail close button and the wizard's
  back and next buttons were announced as «clickable»: each carried a click listener on its host. The handlers are now
  heard on the shadow root (`delegate` from `@iyulab/components`).

### Changed

- Requires `@iyulab/router` 0.25.0 (peer `^0.25.0`): its `u-link` no longer reads as «clickable» either.
- Requires `@iyulab/components` 2.39.0 or later: the click handlers above use its `delegate` directive.

## [0.61.1] - 2026-10-30

### Fixed

- **The command palette opens a screen the way its sidebar link does.** A sidebar link with `navigate: 'document'` (a
  help site on the same origin) went through `app.navigate` when chosen in the palette, and the router drew «page not
  found». The screen items now carry the link's `navigate` and `target`: `'document'` leaves the app with a browser
  navigation, `target: '_blank'` opens a tab, and recent items keep that. `ShellCommandItem` takes the same two
  fields, so an app source can open an item the same ways.

## [0.61.0] - 2026-10-25

### Added

- **`u-side-panel` — the right-hand panel for an edit form or a selected item's detail.** It is `u-drawer` with the
  defaults a side panel wants: it comes in from the right and has a close button at the top right of its header. Below
  640px it covers the whole screen (the drawer's own behaviour; `@iyulab/components` with the safe-area fix keeps the
  header and footer off a notch). Use it for work you open and close; keep `u-master-detail-layout` for a detail that
  stays beside its list.
  React: `SidePanel` from `@iyulab/modern-app/react/SidePanel.js`, with `onShow` / `onHide` (cancel `hide` to keep it
  open, e.g. to ask about unsaved input).

## [0.60.1] - 2026-10-24

### Fixed

- **The shell's Find palette is named «Find».** The dialog and its search field took the palette's own default
  name («Search») while the sidebar button that opens them reads «Find» (`commandFind`) — assistive technology now
  hears the name of the control the user pressed. The name and the placeholder also follow a language change made
  after `app.load`, the next time the palette opens.
- **A toned `u-info-field` tile keeps its description readable.** On a `positive`, `warning` or `negative` tile the
  description line now takes the weak text step instead of the weaker one — under a palette whose weaker step only
  clears 4.5:1 on white, it fell to about 4.4:1 on the tinted face. An untoned tile keeps the quieter step.

## [0.60.0] - 2026-10-24

### Added

- **Find — the shell's command palette (`app.load({ commands })`).** A «Find» button heads the sidebar (an icon when
  it is collapsed) and Ctrl/⌘ K opens it — not from inside an edit field or during IME composition, so an editor's
  own Ctrl+K keeps working; `shortcut` changes the key and `false` turns it off. The Screens group is the sidebar's
  links after `hasPermission`, named with their group or section; the app adds domain `sources` (records, actions).
  Choosing an item runs its `run` or navigates to its `href` with `app.navigate`. `recent: true` (or a count) keeps
  recently chosen items at the top of the empty search, in `localStorage` per app. `app.showCommands()` opens it from
  code. Built on `u-command-palette` from `@iyulab/components` 2.35. New types `CommandsConfig`, `ShellCommandItem`,
  `ShellCommandSource`; new locale keys `commandFind`, `commandPlaceholder`, `commandScreens`, `commandRecent`.

- **`<u-stage-flow>` — how many records wait at each stage.** For the first row of a screen where work moves through
  fixed stages: each stage's count is drawn as a bar on one scale (the largest stage, or `max`), a flow mark sits
  between stages, a stage can be toned `warning` or `negative` with a `note` that says why, and a stage with `href` is
  a single link. Narrow containers wrap the stages onto more rows. Exported types: `StageFlowItem`, `StageFlowTone`.
- **`<u-attention-list>` — what is waiting on a person.** One line each: an urgency rail, what and why, the count
  and the action that goes to it. The lines share one grid, so counts and buttons stand in the same columns; a line
  with a count of `0` stays, quieter, with no action. Exported types: `AttentionItem`, `AttentionTone`.
- **A sidebar count can say work has piled up.** A link's `countTone: 'warning' | 'negative'` draws its count as a
  filled pill (`count-tone` on `u-sidebar-link`); `app.setNavCount(href, value, tone)` sets it live. Exported type
  `SidebarCountTone`.
- **React wrappers `StageFlow` and `AttentionList`** from `@iyulab/modern-app/react`, so their property-only
  `items` work on React 18 too.

## [0.59.0] - 2026-10-23

### Fixed

- **`<u-info-section layout="strip">` type-checks in JSX.** The `@iyulab/modern-app/react` augmentation of
  `JSX.IntrinsicElements` declared only `min` for `u-info-section`, so the documented strip layout was a `TS2322`
  for raw-tag JSX consumers. It now takes `layout?: InfoSectionLayout`. Types only — runtime is unchanged. A test now
  compares every augmented tag with the attributes its element declares, so the two cannot drift apart again.
- **Padding, borders and spacing survive a document-wide reset.** Under Tailwind's preflight
  (`* { padding: 0; border: 0 solid; margin: 0 }`) a `u-info-section layout="strip"` cell lost its padding, a
  `u-info-field appearance="tile"` lost its border and padding, a `u-group-box` lost its border, and `u-empty-state`,
  `u-action-bar` and `u-page-header` lost their padding or the space under them, and a `u-info-field` trend icon
  touched its caption. Document rules beat `:host` and
  `::slotted()` rules whatever their specificity, so a box drawn on the host is a box any reset removes. These elements
  now draw their box on a new `base` part inside the shadow root; the host only takes its place in the layout.
  Restyle the box with `::part(base)` — padding or a border you set on the host now adds outside it. A strip cell that
  is not a `u-info-field` still gets its padding as host padding.

## [0.58.0] - 2026-10-23

### Added

- **A screen without the shell.** A route with `metadata: { shell: 'hidden' }` takes the whole viewport while it is
  current — no sidebar, mobile header or page padding — for a wall display or a kiosk. The next ordinary route gets
  the chrome back. The layout reflects it as `immersive`.
- **A screen with its own theme.** `metadata: { theme: 'dark' | 'light' }` applies that theme while the route is
  current without changing or storing the user's choice, and the next route returns to it. Needs `@iyulab/components`
  with `Theme.override` (the next minor).

### Fixed

- **A sidebar link's count meets the text contrast floor under every palette.** It was dimmed with `opacity: 0.8`,
  which fell below 4.5:1 where the resting link colour is already a mid grey (about 4.2:1 for `#5B5E63` on white).
  The count now paints in the label's colour; it stays one type step smaller.

## [0.57.0] - 2026-10-23

### Added

- **Sidebar `subtitle`** — one line under the app title (what the app is), in the expanded sidebar header. It hides with
  the title when the sidebar is slim; the mobile header keeps one line.
- **`u-info-field` `visual` slot** — a small picture at the end of the value line (a trend sparkline, a progress ring),
  for KPI tiles. The field gives it a place and draws nothing itself; an empty slot takes no room.
- **Logo from a registered icon library** — `logo: { icon, lib }`, the same pair the menu items take. A string logo
  could only be found at `u-icon`'s default path. `SidebarLogoIcon` is exported.

### Changed

- **The sidebar group holding the current screen opens.** A group whose link matches the current address expands when
  it becomes current and folds again when the current screen moves elsewhere — a group the user opened or folded by
  hand stays as they left it. The group header now states its state with `aria-expanded`.
- Links inside a sidebar group draw no icon unless one is given. The default icon keeps a link visible when the sidebar
  is slim, and inside a group the group's own icon does that.

### Fixed

- The sidebar header is no taller than its content: the collapse button's icon is 20px, but the size was set on the
  button, so its em-based height and padding grew with it (the header was 85px tall). The header's vertical padding is
  also 12px instead of 16px, and the mobile header matches it.
- The open mobile panel starts below the mobile header. It used to start at the top of the screen and rely on its own
  header, hidden under the mobile header, being the same height — when the two differed, the first menu item slid
  under the mobile header, and the hidden header's toggle still took keyboard focus. The panel no longer draws that
  duplicate header, and a popover opened inside the panel no longer flips up under the mobile header.

## [0.56.2] - 2026-10-17

### Fixed

- The unsaved-changes guard still asks when its dialog cannot load — a deployment replaced the hashed chunk while a tab
  with an edited form stayed open, or the network is gone. The import failure reached the router as «the guard threw»,
  so the screen stayed and every navigation was silently blocked; it now asks the same question with `window.confirm`
  (and warns). The dialog module also loads when the first screen registers a check, not at the moment of asking.

## [0.56.1] - 2026-10-17

### Fixed

- `u-info-field appearance="tile"`: the corner is the card step (`--u-radius-xl`, as `u-card` and `u-group-box`) — 0.56.0
  drew it a step smaller (`--u-radius-lg`, the control step).
- `u-info-field`: the `trend-icon` slot keeps a gap before the caption and sits on its middle — 0.56.0 set the icon
  against the first letter.

## [0.56.0] - 2026-10-17

### Added

- `u-info-field` KPI tiles: `appearance="tile"` (a bordered surface — border, radius, padding, surface colour; with a
  `tone` the whole tile takes that tone's soft face and border), `size="xl"` (the figure read at a glance — the
  `display` step, or `--info-field-xl-size`), `blank-reason` (`—` stays on the value line at figure size, the reason
  goes on the line under it) and a `trend-icon` slot at the start of the trend line. `tone` now reflects to the
  attribute.
- Sidebar `type: 'menu'`: `avatar` (`{ src, initials }`, drawn in place of the icon) and `description` (a second,
  weaker line) — the account block at the foot of the sidebar. The trigger's accessible name is both lines; a slim
  sidebar shows the avatar alone. `SidebarAvatar` is exported.

## [0.55.2] - 2026-10-17

### Fixed

- `u-master-detail-layout` overlay mode in a right-to-left document: the covering detail pane sat outside the layout
  (0.55.1 placed it with a physical left margin). It now covers the list in both directions.
- `u-master-detail-layout` overlay mode: something in the list with its own `z-index` — a table's sticky header row —
  was painted over the covering detail pane. While covered, the list is its own stacking context.

## [0.55.1] - 2026-10-17

### Fixed

- `u-master-detail-layout`: in a container with no height of its own (the page scrolls a long list), the detail pane
  sticks to the top of the scroll container instead of stretching to the list's height with the record at its top —
  a row picked far down the list showed its detail above the visible area. The pane is capped at the visible height of
  that container and scrolls inside past it. In overlay mode the covering pane is placed over the visible part of the
  list the same way (it covered the whole list from its top). With a height from the parent the panes look as before.
  A `top` set through `::part(detail)` moves the pane below a sticky bar.
- React: the `u-master-detail-layout` JSX attribute map includes `detail-size`.

- Skill reference `u-master-detail-layout`: the `detailSize` row of the properties table is no longer split by the `|` in its type.

## [0.55.0] - 2026-10-16

### Added

- `u-master-detail-layout` `detail-size`: the detail pane takes that width and the master fills the rest — a wide
  list with a record summary beside it. `masterSize` keeps the opposite shape (narrow list, wide detail).
- `u-master-detail-layout` `slot="detail-placeholder"`: shown in the detail place while nothing is chosen (side by side).
- `useUnsavedChanges(dirty)` returns `{ markClean }`, and `UnsavedChangesController` has `markClean()`: the current state
  is saved, so navigations until the next render (React) or update (Lit) do not ask. A save handler that navigates in
  the same tick — `await post(draft); navigate(...)` — was asked «Discard unsaved changes?», because the check still
  read the pre-save render’s `dirty`.

### Changed

- Console diagnostics begin with `[@iyulab/modern-app]`, so a message in a console shared by several packages says which one wrote it (several also say what to do next).
- **Breaking:** `u-master-detail-layout`: while the `detail` slot is empty the master takes the whole width (it stayed at
  `masterSize` beside an empty area). To keep the narrow master with a message beside it, use `detail-placeholder`.

### Removed

- An unused custom property on `u-sidebar-group` (`--group-accent`) — nothing read it; group colours come from the
  `--app-sidebar-group-*` tokens.

## [0.54.0] - 2026-10-14

### Added

- **`u-action-bar` `summary` slot** — what the main action will do («1 change · Order number»). It follows the
  danger actions and fills the free width; below 420px it takes its own line between the main actions (on top) and
  the danger actions. Label-size, weak text.
- `--action-bar-padding-inline` — inline padding for a bar that runs to a side sheet's edges (default `0`).
- **`u-info-section layout="strip"` — a stat strip.** The totals of a result as cells on one bordered surface, split
  by 1px dividers: all side by side, or all stacked once the strip is narrower than 640px — never three plus one.
- `u-info-field` `description` — a supporting line below the value (its basis, or the same amount in another unit).

### Fixed

- The `u-action-bar` skill reference placed the main actions at the leading edge and the danger actions at the
  trailing edge — the reverse of what the bar does. It now describes the actual layout.

## [0.53.1] - 2026-10-13

### Fixed

- **Group headers and sidebar buttons follow the navigation item tokens.** `--app-sidebar-item-gap`,
  `--app-sidebar-item-padding` and `--app-sidebar-item-radius` were read by links only, and `--app-sidebar-icon-size` by
  links and group headers — a theme that set them got three different label starts in one sidebar (links, group
  headers, and footer buttons such as a theme toggle). All three item kinds now read all four. Without the tokens the
  defaults are unchanged.

### Documentation

- The unsaved-changes examples are complete snippets for Lit and React, and hold `UnsavedChangesController` in a
  `readonly` field (a `private` one is flagged by `noUnusedLocals`).

## [0.53.0] - 2026-10-13

### Added

- **Unsaved changes are not dropped without asking.** A screen registers one check —
  `UnsavedChangesController(host, () => dirty)` (Lit), `useUnsavedChanges(dirty)` (`/react`) or
  `trackUnsavedChanges(() => dirty)` — and both ways of leaving ask it. Before a navigation (a link,
  `app.navigate()`, the sidebar, a selection channel, Back and Forward) the shell asks «Discard unsaved changes?» in
  an in-app dialog — **Discard** leaves, **Keep editing** stays with the screen and the address unchanged. Leaving
  the document (reload, another site, closing the tab) gets the browser's own `beforeunload` confirmation. When
  nothing is unsaved, nothing is asked and nothing waits. A check that throws counts as unsaved. Keep the draft on
  `input` rather than `change` — `change` fires only when a field is left.
- `confirmDiscardChanges(options?)` asks the same question anywhere — a modal drawer's cancellable `hide` event is
  the place for «close without saving». `hasUnsavedChanges()` reads every registered check. `unsavedChangesGuard`
  wires the same behaviour into a `Router` an app builds itself (`new Router({ leave: unsavedChangesGuard })`).
- `AppConfig.leave` — a global check of your own, asked before the unsaved-changes one (`@iyulab/router`'s
  `RouterConfig.leave`). `RouteLeaveContext` is re-exported.
- Built-in strings `discardTitle`, `discardMessage`, `discardConfirm`, `discardCancel` (English and Korean).

### Changed

- **Requires `@iyulab/router` 0.24** (peer `^0.24.0`) — the version with `leave` guards.

### Documentation

- The installation section says how to check the 0.51 peer move: `npm ls @iyulab/router @iyulab/modern-app` should
  list one version of each. An upgrade does not always fail when an older copy stays — in a workspace where another
  package declares them as broad peers (`"*"`), the older copy keeps satisfying that package and stays installed with
  no install error. Remove the older entries from the lockfile and `node_modules`, then install again.
  `@iyulab/router` 0.23.1 names this cause when a second copy loads.

## [0.52.1] - 2026-10-12

### Fixed

- The Korean hidden new-tab hint reads `, 새 창에서 열림` instead of `(새 창에서 열림)`. NVDA's Korean symbol table speaks
  parentheses at the default punctuation level, so every sidebar link that opens a new tab was announced as «… 여는 괄호 새 창에서 열림 닫는
  괄호 …»; a comma is only a pause there.

## [0.52.0] - 2026-10-12

### Changed

- 🔴**`u-group-box`, `u-page-header` and `u-action-bar` no longer use size containment.** In Chromium a
  `container-type: inline-size` box — on the host, and after 0.49.1 on an inner box — could stay collapsed to its
  border (2px high) after a commit that changed layout elsewhere on the page (a sibling `fieldset` turning
  `disabled`, a block appearing above it), until something forced a relayout. The three still fold by their own
  width at the same points (480px, 640px, 420px); the threshold is now an item's `flex-basis`. Consequences:
  - Unnamed `@container` queries in content slotted into `u-group-box` no longer resolve to the card. Lay that
    content out intrinsically, or give it a container of your own.
  - A card in a box that sizes to its content (a flex row item without `flex: 1`, `inline-block`, a grid `auto`
    column) now sizes to its content instead of shrinking to its border.
  - `u-group-box`'s header folds when the card is narrower than 480px, measured on the card's border box as before.
  - The inner `.frame` wrapper `u-group-box` gained in 0.49.1 is gone; the header and body are direct children of
    the shadow root again.

## [0.51.0] - 2026-10-12

### Changed

- **`@iyulab/router` is a peer dependency** (`^0.23.0`), not a dependency. The app shell and the app share one
  router: `RouteContext` and the other router types re-exported from this package, `<u-link>`, `navigate()` and the
  new selection channels (`selection()`, `SelectionController`, `useSelection` from `@iyulab/router/react`) all
  need the same copy the shell uses. As a dependency, an app that also installed `@iyulab/router` itself could end up
  with two copies — two registrations of `u-link`, and a selection channel that does not see the shell's router.
  npm 7+ and pnpm install the peer for you; an app that lists `@iyulab/router` should list `^0.23.0`.
- Requires `@iyulab/router` 0.23 (selection channels — no change to the routing contract).

## [0.50.0] - 2026-10-12

### Added

- **The shell returns to where you were reading.** `app.load()` turns on `@iyulab/router`'s scroll restoration with
  the sidebar layout's main box — the shell scrolls that box, not the document, so the browser's own restoration
  never reached it. Back, Forward and a reload bring a screen back at the position you left it, waiting for content
  that grows after rendering; a new navigation starts at the top. `AppConfig.scrollRestoration: false` turns it off,
  and a layout `scrollBehavior` hook keeps scrolling to itself (restoration is then off).

### Changed

- Requires `@iyulab/router` 0.22. Route contexts carry `navigation` (`{ type, entryKey }` — `push`, `replace`,
  `reload`, `traverse`), so a hand-built `RouteContext` needs one. `<u-link>` asks the router to navigate instead of
  pushing an entry and dispatching a synthetic `popstate`, so a `popstate` the app hears is a real Back or Forward;
  code without the router navigates with `navigate()` from `@iyulab/router`.
- The `u-group-box` reference says where its width comes from: it folds by its own width, so where a box sizes to
  its content (a flex row item without `flex: 1`, `inline-block`, a grid `auto` column) give the card a width.

## [0.49.1] - 2026-10-12

### Fixed

- `u-group-box` is no longer a size container itself; the query container for its narrow layout is a box inside its
  shadow root of the same width. In Chromium a card whose content changed in the same commit that disabled a sibling
  `<fieldset>` could stay collapsed to its border (2px tall) until something forced a relayout, and the host's
  `container-type` was the ingredient. Narrow-width rules — the card's own header, and unnamed `@container` queries
  in slotted content — resolve to the same width as before.

## [0.49.0] - 2026-10-09

### Added

- `defaultFallback` — the failure screens `app.load()` draws when it gets no `fallback` (403 → `no-access`, 404 →
  `not-found`, anything else → `error`, with matching tab titles). An app that constructs its own `Router` passes it
  as `fallback` to get the same screens instead of copying the mapping, and keeps getting the fixes made to it.

### Documentation

- `FallbackRouteConfig` was shown with a string-only `title` and a required `render`; `title` also takes a function
  of the failure, and `render` is optional.

## [0.48.0] - 2026-10-09

### Changed

- Comments inside the components' `css` styles are no longer shipped. A tagged template's body is a string, so a
  consumer's bundler could not remove them; they were design notes, sent to every browser.

### Removed

- **Breaking** — `registerLocale()` and `setDefaultLocale()`, deprecated since 0.26.0. The language is chosen in one
  place, `Locale.set()` of `@iyulab/components`; a `setDefaultLocale()` call used to override it for this package only.
  Migrate:
  - `registerLocale(lang, strings)` → `modernAppLocale.register(lang, strings)`. A function-valued
    `wizardStepAnnouncement` becomes a template: `'Step {index} of {total}: {label}'`.
  - `setDefaultLocale(lang)` → `Locale.set(lang)`; `setDefaultLocale(undefined)` has no replacement (there is
    nothing to hand back).

### Documentation

- Examples import `Locale`/`Theme`/`formatCurrency` from their own module in `@iyulab/components`
  (`dist/utilities/…`) — the components barrel registers every component even when one value is taken from it.

## [0.47.1] - 2026-10-08

### Fixed

- **The default fallback titles the tab like the screen** — "You don’t have access", "Page not found" or
  "Couldn’t open this page" (localized). The tab showed the router's diagnostic message instead
  (`Page not found: http://…/x`, `Access denied: /admin`). Requires `@iyulab/router` 0.21, whose `fallback.title`
  may be a function of the failure; the dependency range is now `^0.21.0`.
- A route whose `render()` throws `NotFoundError` (the record does not exist) now gets the `not-found` screen —
  router 0.21 passes a `RouteError` from `render()` through instead of wrapping it as a load failure.

## [0.47.0] - 2026-10-08

### Changed

- **An app with no `fallback` draws a failed route as `<u-empty-state>`**, inside the shell: a route `enter` guard's
  refusal (403) as `no-access`, an address with no route (404) as the new `not-found`, and any other failure (the
  route could not be loaded or rendered) as `error`, titled "Couldn’t open this page" with the error message as its
  description. Before, the router's own error page (a large status code) was drawn — outside this package's look, and
  a refusal looked like an outage. A `fallback` you pass is used as before and replaces the default entirely.

### Added

- **`u-empty-state variant="not-found"`** — nothing at this address; the next step is checking the address or going
  back. Not announced as an alert. Default wording in English and Korean (`notFoundTitle`/`notFoundDescription` in
  `modernAppLocale`), and `routeErrorTitle` for the default fallback's error screen.

### Documentation

- The empty-state reference's blocked-routes example passes a complete app config (the published 0.46.0 skill
  document left out the required `layout`).

## [0.46.0] - 2026-10-08

### Added

- **`u-empty-state variant="no-access"`** — a screen this user may not see (a route `enter` guard returned
  `false`). It is the fourth fact next to `no-data`, `no-results` and `error`, with its own next step (asking for
  access) and its own default wording (English and Korean built in, `noAccessTitle`/`noAccessDescription` in
  `modernAppLocale`). Unlike `error` it is not announced as an alert — a 403 is not an outage.
- **The router's error classes and route types are exported from this package** — `RouteError`,
  `AccessDeniedError`, `NotFoundError`, `ContentLoadError`, `ContentRenderError`, `OutletMissingError` and the
  `RouteConfig`/`RouteContext`/`FallbackRouteConfig` types. A `fallback.render(ctx)` can tell a blocked screen from a
  missing one (`ctx.error instanceof AccessDeniedError`) without declaring `@iyulab/router` itself.
- `EmptyStateVariant` type.

### Fixed

- The React `IntrinsicElements` entry for `<u-empty-state>` (from `@iyulab/modern-app/react`) accepted only
  `no-data` and `no-results`, so `variant="error"` did not type-check in JSX. It now uses the element's own type.

## [0.45.0] - 2026-10-08

### Changed (breaking)

- **The boot auth gate reads `me()`'s answer by `status`.** `me()` returns an `AuthSession` —
  `{ status: 'authenticated', user }`, `{ status: 'anonymous' }` or `{ status: 'unknown', error }` — the same shape
  `@iyulab/enterprise`'s `createAuthClient().fetchMe()` returns, so the two connect as `me: () => auth.fetchMe()`.
  Before, any value meant "signed in": a session client that answers "signed out" with an object (`fetchMe()` gives
  `{ status: 'anonymous' }` on a 401) opened the shell to a user who had not signed in, with that object as
  `app.user` — and `me`'s `unknown` return type let it type-check.
  `anonymous` renders `renderLogin`; `unknown` (or `me()` throwing) renders `renderUnavailable` with the answer's
  `error`. An answer whose `status` is not one of the three makes `app.load()` reject with a `TypeError` instead of
  being guessed to mean signed in.
  **Migrating:** return `{ status: 'authenticated', user }` where you returned the user and `{ status: 'anonymous' }`
  where you returned `null`; with `@iyulab/enterprise`, drop the adapter and pass `auth.fetchMe` through.

## [0.44.3] - 2026-10-08

### Fixed

- `u-wizard` keeps its live announcement inside the element — the absolutely positioned announcement escaped an
  unpositioned scroll container and could stretch the document.

## [0.44.2] - 2026-10-07

### Fixed

- **`u-empty-state variant="error"` announces the reason, not only the title.** The alert was the title alone, so a
  screen reader heard "Couldn't load" while the screen showed why — and the reason decides the next step (try again,
  ask for permission, change the query). The alert is now the title and the description together (a new `message`
  part wraps them); the actions stay outside it. The other variants stay quiet.

## [0.44.1] - 2026-10-07

### Fixed

- The master›detail examples (`docs/lob-primitives.md` and the `u-master-detail-layout` skill reference) read the
  selection from `e.detail.selected`, which `u-rich-table`'s `selection-change` does not carry, and typed the event as
  a `SelectionChangeEvent` that no package exports. They read `e.detail.selectedRows[0]`, typed by `RichTableEventMap`.

## [0.44.0] - 2026-10-07

### Added

- **`u-empty-state variant="error"`** — the list could not be loaded, a third fact next to `no-data` (create one)
  and `no-results` (change the query); its next step is trying again. Its own default wording (English and Korean
  built in, `errorTitle` / `errorDescription` for other languages), and its title is announced (`role="alert"`) —
  the other two variants are not alarms and stay quiet. `variant` now reflects to the attribute.

## [0.43.0] - 2026-10-07

### Added

- **Sidebar toggle buttons** — `SidebarButtonConfig.pressed` (`boolean` or a function). The button carries
  `aria-pressed` and, when on, a soft surface and an accented icon (`--app-sidebar-pressed-bg`,
  `--app-sidebar-pressed-icon-color`), visible in the slim sidebar and distinct from the current page's link. A
  setting such as a field or dark mode no longer has to rename itself "turn on / turn off" to show its state. The
  shell reads `pressed` on every render and re-renders after the button's `onClick`.

## [0.42.2] - 2026-10-07

### Fixed

- The sidebar layout registers the `u-progress-bar` it renders with an explicit import. It imported `UProgressBar` for
  a type only, and the published module kept the import by accident (decorator metadata).

## [0.42.1] - 2026-10-07

### Fixed

- **A long screen with no controls can be scrolled from the keyboard.** The sidebar layout's content region carries
  `tabindex="-1"` for programmatic focus (skip link, route change) — and a negative tabindex is the explicit opt-out
  from the browser's own rule that makes a scroller with nothing focusable inside a Tab stop (Chrome 130). So a
  keyboard user who tabbed past a document or notice screen had no way to scroll it (axe
  `scrollable-region-focusable`). The region is now a Tab stop exactly when it overflows and holds nothing reachable
  by Tab (shadow roots included), and re-judges when the content's size or slotted elements change; screens with
  controls keep `-1`.

## [0.42.0] - 2026-10-07

### Added

- **`u-info-field` names the widget it labels** — an unnamed progress bar or meter in its slot (`u-progress-bar`,
  `u-progress-ring`, native `<progress>`/`<meter>`) takes `label` as its accessible name and follows it when it
  changes. The label sat next to the widget on screen with nothing tying them together, so a "Completion" field
  held an unnamed progressbar (axe `aria-progressbar-name`, WCAG 1.3.1). A widget with its own name — including the
  spinner's default — keeps it; text values are unchanged (they are read right after the label).

## [0.41.1] - 2026-10-07

### Documentation

- The `level` row of the `u-group-box` reference had unescaped `|` in its type cell, which split the row into extra
  columns and put a stale `3` in the default column — the level is derived when unset.

## [0.41.0] - 2026-10-07

### Changed

- **`u-group-box` derives its heading level when `level` is unset** — `h2` for a box in no other `u-group-box`
  (the usual place, directly under `u-page-header`'s `h1`), one level deeper than the nearest enclosing box otherwise
  (shadow roots included, capped at `h6`). The default was `h3`, so the most common composition skipped a heading
  level on every screen (axe `heading-order`). An explicit `level` still wins; an out-of-range one now falls back to
  the derived level instead of `3`. A box under a heading of your own should set `level`.

### Fixed

- **The sidebar layout's route-loading bar is out of the accessibility tree while idle, and named while it loads**
  (new locale key `pageLoading` — en *Loading page*, ko *페이지 불러오는 중*). It was hidden with `opacity` only, so
  every screen carried an unnamed progress bar for screen readers to meet (axe `aria-progressbar-name`).

## [0.40.0] - 2026-10-07

### Changed

- **With `i18n` configured, i18next's language drives the whole app** — at load and on every `changeLanguage()` it is
  handed to `@iyulab/components`' `Locale` (shell, primitives and component chrome follow, re-rendering on screen) and
  to `<html lang>` (WCAG 3.1.1). Before, `changeLanguage('ko')` changed the app's own text while button names, empty
  states and validation messages stayed in the old language, and a first load could show two languages when i18next's
  `lng` differed from `<html lang>` or the browser's. Without `i18n` nothing changes — `Locale.set()` chooses.
- **Requires `@iyulab/components` 2.8.0** (peer `>=2.8.0`) — the version whose components re-render on a locale switch.

## [0.39.0] - 2026-10-06

### Fixed

- **`u-sidebar-layout` marks the current menu on arrival.** It learned the current route only from `route-begin`, so
  when the layout is rendered by a route (a React shell as a nested route's parent), the first navigation's event
  had passed before the layout connected: after typing an address or reloading, no link was `selected` and none
  had `aria-current`, until the user navigated once. It now starts from the current location (`currentRoutePath()`
  from `@iyulab/router` 0.20).
- **Sidebar group icons follow `--app-sidebar-icon-size`**, like links. They used a fixed 20px, so a theme setting
  the token (16px in `@iyulab/house-style`) drew two icon sizes in one rail.

### Added

- **`--app-sidebar-group-active-fg`** — text of a group header whose group holds the active menu. It sits on the
  panel, but its default is derived from the active *background* (85% + black), which works for a dark active
  background and leaves a light one (`--hs-brand-soft`) with near-invisible text (about 1.6:1). A theme with a
  light active background sets this to its ink color. Unset, nothing changes.

### Changed

- Requires `@iyulab/router` `^0.20.0`.

## [0.38.0] - 2026-10-06

### Added

- **`u-info-field` `tone="warning"`** — "needs attention, not wrong" (a deadline coming up, a rate under target
  but within limits). Paints the value and the trend with `--u-warning-color-strong`, like `positive`/`negative`
  use the success/danger tokens. It is never inferred from `trend`, so existing fields are unchanged.
- **`auth.renderUnavailable({ root, error, retry })`** on the boot auth gate — drawn when `me()` throws, that is,
  when the session could not be checked (server down, offline). The gate no longer has only "signed in" or
  "show the login screen": `me()` should throw rather than return `null` when it got no answer, and `retry()`
  checks again. Without `renderUnavailable`, `app.load()` rejects with the error as before.

### Documentation

- The auth gate examples follow the three-state session lookup of `@iyulab/enterprise` 0.25
  (`fetchMe()` returns `{ status }`): the README example used to pass the lookup straight through, which with
  0.25 would treat every answer as signed in.

## [0.37.2] - 2026-10-06

### Fixed

- **`TimelineItem` has a React wrapper** — `@iyulab/modern-app/react/TimelineItem.js` (and the barrel).
  The entry lived in the same module as `u-timeline`, and the wrappers are generated one element per
  module, so only `Timeline` was wrapped. `u-timeline-item` now has its own module; importing
  `Timeline` still registers both.
- `u-timeline` exposes a `list` part (the column the entries stack in), and the reference page's
  parts table lists what the elements actually expose.

## [0.37.1] - 2026-10-06

### Fixed

- **The `u-timeline` rail is visible.** It used the weak border step, about 1.25:1 against a card — the
  line joining the entries all but disappeared. It now uses `--u-border-color-strong`.

## [0.37.0] - 2026-10-06

### Added

- **`u-timeline` and `u-timeline-item` — a status or activity history** for detail screens ("what
  happened, and when"). Each entry is a marker on a rail, a `heading`, a `datetime` rendered as
  `<time datetime>` and formatted for the active locale (a date alone as that calendar day, a
  date-time with its time; the `time` slot replaces the text), and an optional body. `color` takes the
  role colours of `u-tag`/`u-badge` — the marker is drawn with the role's fill, the colour on it and its
  strong step as an edge, so a warning marker still shows on the page — and `icon` draws inside it. The
  list is announced as a list. Parts: `rail` · `marker` · `line` · `content` · `header` · `heading` ·
  `time` · `body`; knobs `--app-timeline-rail-width` and `--app-timeline-marker-size`.

## [0.36.0] - 2026-10-06

### Added

- **`type: 'menu'` sidebar items — a button that opens a popup menu.** `{ type: 'menu', label, icon,
  items: [{ label, icon, onClick, disabled }] }`. The shell draws the trigger and the menu together and
  owns what only it knows: the menu opens beside the sidebar and downwards on the full-width mobile
  panel; the trigger carries `aria-haspopup="menu"` and `aria-expanded`; opening moves focus into the
  menu, and Escape or choosing an entry closes it and returns focus to the trigger. Entries take
  `requirePermission`/`requireAnyPermission`, and a menu left with no entries is dropped.
- The sidebar config types (`SidebarItem`, `SidebarLinkConfig`, `SidebarMenuConfig`, …, `SidebarState`)
  are exported from the main entry too — they were only on `/react`, so a TypeScript app without React
  could not name them.

### Removed (breaking)

- **`SidebarButtonConfig.id`.** It was meant for anchoring a `u-popover` you place outside the layout,
  but the button renders inside the layout's shadow root, where `for="#id"` never reaches — it never
  worked. Use `type: 'menu'` for a menu, or `type: 'html'` with the trigger and the popover in one
  template for any other flyout.

## [0.35.1] - 2026-10-06

### Fixed

- **`u-wizard`'s `step-change`, `u-master-detail-layout`'s `detail-close` and `u-sidebar-layout`'s
  `overlay-close` are typed for TypeScript listeners** (`WizardEventMap`, `MasterDetailLayoutEventMap`,
  `SidebarLayoutEventMap`, exported). `wizard.addEventListener('step-change', (e) => e.detail.to)` no
  longer needs a cast; the React `onStepChange`/`onOverlayClose` props use the same types.

## [0.35.0] - 2026-10-06

### Changed

- **Breaking — the JSX types for the plain content-primitive tags moved to `@iyulab/modern-app/react`.**
  The main entry's type declarations imported `react`, so a TypeScript app without React (`react` is
  an optional peer) failed to type-check with `skipLibCheck: false` — seven `TS2307: Cannot find
  module 'react'` errors from `ActionBar`, `EmptyState`, `GroupBox`, `InfoField`, `InfoSection`,
  `MasterDetailLayout` and `PageHeader`. The main entry no longer references React. A React app
  that imports anything from `@iyulab/modern-app/react` keeps the tag types as before; one that
  only writes the plain tags in JSX adds `import type {} from '@iyulab/modern-app/react'` once.

### Documentation

- **The Quick Start's menu icons render.** Its `icon: 'home'` / `'users'` had no `lib`, so they were
  looked up in the app's own `/assets/icons/` and, in a fresh app, drawn as the placeholder. The
  example now names `lib: 'tabler'`, and a new «Icons» section explains where names resolve from.
- **`routerMode: 'hash'` is described** under Navigation, for static hosts that serve one document.
- Requires `@iyulab/router` 0.19.1 for shell links to carry the `#` address on a first visit in hash mode.

## [0.34.2] - 2026-10-06

### Fixed

- **The content area's scroll keys yield to the control that owns them** (`SidebarLayout`). With focus
  on a button in the content, Space scrolled the page by a screen and the button never fired; with
  focus in a widget that moves with the arrows itself (a tree, a menu, a radio group, a grid), each
  arrow moved inside the widget and also scrolled the content. A key a widget already handled is left
  alone, and Space on a button or link presses it.

## [0.34.1] - 2026-10-05

### Fixed

- **The sidebar footer was cut off when the menu was longer than the screen** and the shell's parent
  had no height of its own (a custom `root`, or `SidebarLayout` mounted from React). The shell is
  capped at the viewport, but the sidebar took `height: 100%`, which cannot resolve against a cap, so
  it grew to the menu's length and the shell clipped the footer out of reach. The sidebar now takes
  the shell's height, the menu scrolls inside `part="sidebar-main"`, and the footer stays at the
  bottom — in the default, slim, drawer and mobile states.

### Documentation

- The layout guide now says that a custom `root` also keeps the browser's default body margin, and
  shows `:where(body) { margin: 0; }` next to the height rule.

## [0.34.0] - 2026-10-05

### Added

- **Press targets follow `--u-target-size`** (`@iyulab/components` 2.0). When it is set, sidebar links,
  buttons and group headers, the page header's back link, the shell logo and wizard steps are at least
  that size (the logo image and the back link keep their visible size and layout). Unset, nothing changes.
- **`routerMode` in `app.load()`** — `'hash'` puts the route after `#` (`/app/#/orders/7`), so refreshes and
  deep links work on a static host with no server fallback. Forwarded to `@iyulab/router`'s `mode`
  (router 0.18.0); the default stays `'history'`.
- **`eyebrow` on `u-page-header`** — a small line above the title for the menu group or the parent
  path, on the overline step. A `slot="eyebrow"` replaces the text when it needs links (a breadcrumb).
  The row takes no space when neither is given (`part="eyebrow"`).
- **`description` on `u-group-box`** — one line under the title saying what the box holds or what
  its numbers are based on, at caption size in the weak text color (`part="description"`). A
  description alone opens the header, like `title`.
- **`--app-sidebar-active-icon-color` and `--app-sidebar-active-indicator-color`** (with
  `--app-sidebar-active-indicator-width`, default `3px`) — a shell with a light active background
  can color only the active icon and draw a bar on the start edge of the active menu, instead of
  filling the whole item. Defaults keep today's look: the icon follows `--app-sidebar-active-fg` and
  the bar matches the active background.
- **`count` on sidebar links, and `app.setNavCount(href, value)`** — a link can show the work waiting
  behind it at the end of the item (`part="count"`, tabular figures). Set it in the item config or
  change it while the app runs; `undefined` clears it. In the compact sidebar it stays in the
  accessible name and is hidden visually.
- **Shell size tokens** — `--app-main-padding` (32px), `--app-sidebar-item-radius` (8px),
  `--app-sidebar-item-gap` (12px), `--app-sidebar-item-padding` (8px 12px),
  `--app-sidebar-icon-size` (20px), `--app-sidebar-active-shadow` and
  `--app-sidebar-active-shadow-hover`. A theme can now set a denser navigation or a flat current item
  without reaching into the shadow DOM. Defaults keep today's look.

### Changed

- 🔴**Requires `@iyulab/components` 2.0.** Internal buttons (the shell's sidebar toggler and
  overlay close, the master-detail close, the wizard's back button) use the 2.0 `appearance` vocabulary
  (`appearance="plain"`, was `variant="ghost"`); with a 1.x components they render as solid buttons.
- **The routed page sits on `--u-canvas-bg-color`** (new in `@iyulab/components` 2.0 — the
  application background), not on `--u-bg-color`, which is the surface components paint their own
  face with. With the built-in defaults the page is a near-white `#FAFAFA`; cards and tables on it
  keep their white surface.
- **`u-group-box` is a card like `u-card`**: `--u-panel-bg-color` face, `--u-border-color` line,
  `--u-radius-xl` corners (was the chrome tint `--u-bg-color-raised`, a weak line and `2xl`). The page
  now sits on the canvas, so a card no longer needs a tint to stand apart from it.
- **Sidebar section title and subtitle read role tokens** (`--u-txt-color-weak` · `--u-txt-color-weaker`)
  instead of the neutral palette, so a theme reaches them. Same values with the built-in defaults.
- **`u-page-header`'s `subtitle` reads at body size** (was caption). It is the screen's one-line
  description; at caption size it read as a footnote under a 26px title. Color stays
  `--u-txt-color-weak`.

## [0.33.3] - 2026-10-05

### Fixed

- **The sidebar stays on screen while a long screen scrolls.** The shell is now capped at the
  viewport height (`max-height: 100dvh`), so route content always scrolls inside `part="main"`.
  Before, a shell whose parent gave it no height grew to the length of the route content; the
  document scrolled instead of `part="main"`, and the navigation and the sidebar footer scrolled off
  the top with the content (the mobile header too). A parent that gives the shell a height lower
  than the viewport still sets it.

## [0.33.2] - 2026-10-03

### Changed

- **Sidebar transitions follow the motion tokens**, so the sidebar's open/close, group expand and
  hover transitions stop for users who prefer reduced motion (`--u-duration-*` from
  `@iyulab/components` drops to zero under `prefers-reduced-motion: reduce`). The slide-in moves from
  300ms to the scale's `slow` step (320ms).

## [0.33.1] - 2026-09-30

### Fixed

- **Sidebar links with `target: '_blank'` now say so to screen readers** — their accessible name ends
  with a visually hidden "(opens in a new tab)", in the collapsed sidebar too. The text is the new
  `opensInNewTab` string of the `modern-app` locale namespace (English and Korean built in).

### Changed

- Optional React peers promise only the tested majors: `@lit/react ^1.0.8` and
  `react ^18.0.0 || ^19.0.0` (were `>=` ranges with no upper bound).

### Documentation

- README: the Accessibility section links the KWCAG 2.2 table in `@iyulab/components`.

## [0.33.0] - 2026-09-30

### Added

- **«Skip to main content» link in the sidebar layout** — the shell's first Tab stop, shown only while
  it has focus (`part="skip-link"`). Activating it moves focus the way a finished route does: to the
  screen's `[autofocus]` element, else to the route area. A keyboard user no longer tabs through the
  whole menu on every screen (WCAG 2.4.1 Bypass Blocks). The text is the new `skipToContent` key of
  `modernAppLocale` (English and Korean built in).

### Changed

- **The route area (`part="main"`) is a `<main>` element**, so screen readers list it as the main
  landmark. It was a `<div>`. Styling through `::part(main)` and `layout.styles` is unchanged. If your
  route screens render their own `<main>`, change it to a `<div>` or `<section>` — a page should have
  one main landmark.

## [0.32.0] - 2026-09-28

### Changed

- **The shell's overlay panel is a layer in `@iyulab/components`' layer stack.** Escape inside the
  panel still fires `overlay-close`, and a drawer, dialog or popover opened inside the panel still
  closes first — the order now comes from `OverlayManager` (layers stack in the order they opened)
  instead of the shell waiting a task to see who else handled the key. The Escape that closes the
  panel is now marked consumed (`defaultPrevented`), like every layer's; an Escape pressed outside
  the panel is still left alone. Requires `@iyulab/components` 1.49.0 or later.
- The sidebar and the mobile header read `--u-layer-shell` (1000 and one above it, as before), the
  shared stacking token from `@iyulab/components`.

## [0.31.0] - 2026-09-28

### Changed

- **Depends on `@iyulab/router` `^0.17.0`**, where `@lit/react` is an optional peer. Apps that import
  `@iyulab/modern-app/react` already install `@lit/react` (an optional peer here too); nothing else
  changes.

### Fixed

- **`document.querySelector('u-sidebar-layout')` is typed as `SidebarLayout`.** The shell was the
  one element without an `HTMLElementTagNameMap` entry, so reaching `mainElement` from a query
  needed a cast.

## [0.30.2] - 2026-09-28

### Fixed

- **An overlay panel that is a component now gets focus inside it.** The shell looked for the
  panel's `[autofocus]` element and first input control with `querySelector`, which stops at shadow
  roots — so when the panel was a custom element rendering its controls in its own template, the
  shell found neither and fell back to the close button. The search now goes through shadow roots
  and waits for the panel's first render, as route focus does since 0.30.1.
- **Route and overlay focus skip a `u-select`'s closed popover.** Searching through shadow roots
  (0.30.1) also reached the popover every `u-select` keeps inside, which carries an `autofocus`
  attribute of its own — a screen with a `u-select` before its `autofocus` field got the content
  area instead. Only elements that can actually take focus are candidates now.

### Changed

- **Requires `@iyulab/components` 1.47.1 or later** (peer) — the shell now uses its
  `querySelectorDeep` / `isFocusCandidate`, the same lookup `u-dialog` and `u-drawer` use.

## [0.30.1] - 2026-09-28

### Fixed

- **A route screen can declare its first focus.** On every route change the shell moved focus to
  the content area unconditionally, so a screen that focused its own input on entry — a scan field,
  a search box — had that focus taken back, and `autofocus` in the screen did nothing. Route
  changes now follow the overlay panel's rule: focus the screen already moved into the content
  stays; else an `[autofocus]` element in the content (through shadow roots, after the screen's
  first render) receives it; else the content area, as before.

## [0.30.0] - 2026-09-27

### Added

- **`noticesAriaLabel`** in the sidebar layout config. When set, the app-level notice stack
  (`slot="notice"`) is a `role="region"` landmark with that name, so screen-reader users can jump
  back to the notices currently shown. Without it, the only way to name the stack was to wrap the
  notices in your own labelled section — which moved the stack's spacing and full width from each
  notice onto the wrapper. The same shape as `mainAriaLabel`; unset keeps today's unnamed container,
  and an empty stack is not rendered, so no empty landmark appears.

### Fixed

- **Escape inside the overlay now closes a drawer or dialog opened in the panel before the
  overlay.** 0.28.0 promised that an Escape consumed inside the panel closes only that layer, but
  that held only for layers listening before the shell: the shell listens on `window` from the
  moment the overlay opens, so a `u-drawer` or `u-dialog` opened afterwards listened later. The
  shell judged first, closed the overlay and marked the key consumed — and the drawer, seeing it
  consumed, stayed open: the outer layer closed and the inner one remained. The shell now decides
  after every layer has, and no longer marks the Escape consumed.

## [0.29.0] - 2026-09-27

### Fixed

- 🔴 **A filling screen with a long table works again — do not use 0.28.2.** 0.28.2 made the
  `main-content` wrapper a grid box with `min-height: 100%` to keep the bottom gutter on long
  screens. A grid track is sized from its item's content, and during that sizing a screen's
  `height: 100%` counts as `auto` — so a screen that fills the area with a table holding more rows
  than fit (a toolbar plus `flex: 1; min-height: 0`) grew to every row, and the table never
  scrolled. The wrapper now creates no box at all (`display: contents`), and neither does the
  outlet (`@iyulab/router` 0.16.0, now required): route content sits directly in the scroll
  container, which is the only arrangement where filling screens, filling screens with long tables
  and long flowing screens all behave — including the bottom gutter 0.28.2 set out to restore.

### Changed

- `::part(main-content)` no longer takes box styling (`padding`, `background`, `border`) outside
  the overlay; style `::part(main)` or the screen instead. While the overlay is open it becomes a
  box at the area's height — the overlay's stacking boundary — as before.
- With an app notice showing, a screen that fills the area overflows by the notice's height (as in
  0.28.1). 0.28.2 avoided that only by breaking long tables; the two kinds of screen cannot be told
  apart in CSS.
- Requires `@iyulab/router` `^0.16.0`, where `<u-outlet>` also has no box.

## [0.28.2] - 2026-09-27

### Fixed

- **Long route screens keep the bottom gutter again.** Since 0.23.0 the `main-content` wrapper was
  fixed to the height of the content area, so a screen taller than that overflowed the wrapper and
  the scroll container dropped its bottom padding: scrolled to the end, the content sat flush on the
  bottom edge. The wrapper now passes the height down *and* grows with the content
  (`display: grid; min-height: 100%` — the same rule as `u-outlet`). Screens that fill the area
  (`height: 100%`) are unchanged; with app notices shown, a filling screen gets the height below
  them. If you worked around this with `u-sidebar-layout::part(main-content) { … }`, you can remove it.
  ⚠ Do not set `align-content` on `::part(main-content)` — the height hand-down relies on its default.

### Documentation

- The layout reference now says that `part="main"` already has a 32px gutter and is the scroll
  container — route screens should not add their own outer padding — and how to change it.

## [0.28.1] - 2026-09-24

### Fixed

- **No logo, no logo element.** With no `logo` configured, the shell rendered an empty `u-icon` as
  a placeholder. Even at zero width it took one gap in the header, indenting the title; with
  `@iyulab/components` 1.46.0, where icons reserve their box before loading, it became an
  invisible 24px box. It is gone — update both together if you do not configure a logo.
- `u-sidebar-link` now defines the `<u-link>` it renders instead of relying on the shell having
  loaded the router first.

## [0.28.0] - 2026-09-24

### Added

- **`slot="notice"` on `u-sidebar-layout` — a place for app-level notices.** A connection-lost
  banner or a new-version notice belongs to the shell, not to one screen; a screen that places its
  own fixed banner collides with the next notice someone adds. Slotted notices stack at the top of
  the route content, in flow (they scroll away with the content instead of holding a strip of a
  small screen, and never cover it), each at the full content width. The stack takes no space
  while empty and goes inert with the route content while the overlay is open. New `notices` part.

### Changed

- **The shell now owns the overlay's keyboard contract.** It already made route content `inert`
  while the overlay is open — and the control that opened the overlay lives in that content, so
  its focus fell to `<body>` the moment the panel appeared. Every consumer re-implemented the same
  three steps; the shell now does them:
  - **focus moves into the panel** when it opens — an `[autofocus]` element, else the first input
    control, else the close button. If you already moved focus into the panel, it stays there.
  - **focus returns to the opening control** when it closes, if focus fell to `<body>`; if you
    moved it elsewhere on purpose, that stands. With no opening control, it goes to `part="main"`.
  - **Escape inside the panel fires `overlay-close`**, the same event as the close button — you
    still empty the slot. An Escape already consumed inside the panel (an open list or popover)
    closes only that layer.
  Existing consumer code that does any of this itself keeps working: the shell steps aside when
  focus is already where it would put it, and emptying the slot twice is harmless.
- Requires `@iyulab/components` 1.45.2 or later (`u-button.focus()`).

### Fixed

- A route transition that completes while the overlay is open no longer pulls focus out of the
  panel onto the (inert) route's scroll container.

## [0.27.0] - 2026-09-24

### Added

- **`u-group-box[meta]` — secondary text beside the title.** List-like sections of a detail screen
  almost always carry a count (`3 items`, `2/5 done`), and with `title` being a plain string the
  count was drawn at the title's size, weight and color, so the section name and its current
  state read as one heading. `meta` draws that text one step below the title — body size and
  weight, weak color, tabular figures — on the same baseline. It sits inside the heading, so the
  heading's accessible name includes it. It is not drawn without a `title`. New `meta` part.
- **Korean built-in strings.** 0.26.0 moved the language choice to `Locale.set()`, but the namespace
  held only an English table, so an app that already called `Locale.set('ko')` still got the
  sidebar toggle's and overlay close button's accessible names, the back link, empty-state copy and
  wizard labels in English. A Korean table now ships alongside English — the same scope as
  `@iyulab/flex-table`. English stays the default; a Korean registration of your own overrides only
  the keys it gives.

## [0.26.0] - 2026-09-23

### Changed

- 🔴 **Built-in strings follow `Locale` of `@iyulab/components` — the language is chosen once, with
  `Locale.set()`.** This package kept a registry of its own (`registerLocale`/`setDefaultLocale`)
  while the primitives and `@iyulab/flex-table` follow `Locale`, so an app that set the language
  once got the shell's `Toggle sidebar`/`Toggle menu`/`Close` labels, the back link and empty-state
  copy in English in the middle of a translated screen — silently. The strings now live in a
  `Locale.namespace('modern-app')`, and resolve through the same chain as the primitives (so
  `lang="zh"` reaches a `zh-CN` table). An element's own `locale` attribute still overrides the
  active language for that element.

### Added

- **`modernAppLocale`** — the namespace handle, for translations:
  `modernAppLocale.register('ko', { back: '뒤로' })`, the same shape as `flexTableLocale.register`.
  `wizardStepAnnouncement` is a template there (`'{total}단계 중 {index}단계: {label}'`).
  **`ModernAppMessageKey`** is its key type.

### Deprecated

- **`registerLocale` and `setDefaultLocale`.** Both keep working: `registerLocale` forwards to
  the namespace (a function-valued `wizardStepAnnouncement` still works), and a `setDefaultLocale()`
  call still takes precedence over `Locale` until it is called with `undefined` — an app that
  calls both with the same language sees no change and can drop `setDefaultLocale` at its leisure.

⚠ **Requires `@iyulab/components` 1.45.0** (for `LocaleNamespace.textIn`, which resolves an
element's own `locale`).

## [0.25.0] - 2026-09-23

### Added

- **`u-info-field` takes a `unit` — `'건'`, `'%'`, `'h'` — drawn after the value one step below
  it: label size, body weight, weak color.** A KPI figure almost always carries a unit, and
  written into the value it was drawn at the `size="lg"` title step, as large and as bold as the
  number; the only way back was restating size, weight and color by hand at every tile, and a tile
  that missed one showed a unit as big as its figure. The unit is hidden while the value is blank
  (`— 건` is not a reading) and follows slotted value content too. Exposed as `::part(unit)`.
- **`u-group-box` takes a `level` (`2`–`6`, default `3`) for its title's place in the document
  outline.** The title was always an `h3`. A box placed directly under `u-page-header` (the
  page's `h1`) — the usual spot on a detail screen — skipped a level and sat deeper than its sibling
  sections, which screen-reader heading navigation exposes. The box cannot know its own depth, so
  the page that composes it says so: `<u-group-box level="2">`. The level changes semantics only;
  the title looks the same at every level. The default is unchanged.

### Fixed

- 🔴 **`SidebarLayout`'s toggle follows the screen size it was told about, with or without
  `app.load()`.** Size *changes* arrived as `screen-resize` events, but the toggle read the
  `app.screen` singleton, which only exists when `app.load()` created the observer. Assembling the
  shell yourself — as the `/react` entry point does, with `SidebarLayout` and `ScreenObserver` —
  left it empty, so it fell back to `'large'`: on a phone-width screen, opening the menu switched to
  the desktop sidebar squeezed beside the content instead of the mobile overlay, and the close glyph
  never appeared. The layout now remembers the last size it received; `app.screen` remains a
  fallback before the first event.

### Changed

- **At `size="lg"`, a blank value is drawn at body size rather than the title step**, so `blank`
  can carry a short reason when a figure cannot be computed. The value row keeps its height, so
  tiles in one strip stay level.

- 🔴 **`u-info-field`'s `numeric` no longer right-aligns the value — it only sets tabular
  figures.** The same applies to `format="number"` and `format="currency"`, which imply it. A
  field is a label/value pair that owns one `u-info-section` grid cell; there are no
  neighbouring figures in that cell to line up, so right-aligning only pushed the value to the far
  side of the cell from its label. It was most visible in `size="lg"` KPI tiles — label at the
  top left, value at the bottom right — and it was inconsistent: in one tile strip a currency
  figure sat on the right while a plain count sat on the left. Tabular figures stay, so digits
  keep their width as a value changes.

⚠ **Visible change:** numeric values in info fields now start under their label. If a layout of
yours genuinely needs right-aligned figures, style the part:
`u-info-field::part(value) { text-align: end; }`.

### Documentation

- The `u-info-field` reference describes `numeric` as tabular figures only, says why it no longer
  aligns, and gives the `::part(value)` rule for layouts that need it.

## [0.24.0] - 2026-09-22

### Fixed

- **The shell draws its own chrome without reaching the network.** The mobile and sidebar
  toggles were hard-coded to `lib="bootstrap"`, which `@iyulab/components` resolves over a CDN.
  An app that registers its own bundled icons still could not reach those two, because the shell
  never routed through that registration — so on a network-isolated deployment the toggles
  stayed blank and a failing request repeated on every render. Working around it from outside
  meant intercepting a globally registered library name, with an unclear blast radius. Both
  toggles now resolve from the bundled internal set, as the overlay close button already did.
- That asymmetry was a small defect of its own: one shell drew two different close glyphs, a
  CDN-backed one in the mobile header and a bundled one on the overlay. **The visible change is
  a slightly different stroke on three controls.**

### Added

- **`icons` config.** Overrides both the source and the individual names, per key. It takes
  names as well as the library because the defaults are bundled-set names and another set is not
  guaranteed to carry them — pointing the shell at your own icons needs both halves. See
  `docs/configuration.md`.

### Changed

- 🔴 **The `@iyulab/components` peer range is now `>=1.43.0`** (was `>=1.42.0`). The shell's
  chrome depends on `menu-2` and `layout-sidebar` existing in that package's built-in set, and
  those names arrive in **1.43.0**. The old range admitted 1.42.x, which would have let
  `components@1.42.4` install alongside this version with no warning at all — and then the shell
  icons would be blank whether or not the deployment had network access, which is a wider
  failure than the one this release fixes. Publishing in the right order does not prevent that:
  ordering is a property of how we release, while the range is what a consumer is allowed to
  install.

### Notes

- The regression test resolves each default name **against the bundle** rather than only
  asserting which name the shell asks for. Asserting the name alone would let a typo blank the
  icon with every assertion still passing.

## [0.23.0] - 2026-09-21

### Fixed

- **Route content no longer paints through an open overlay.** The overlay frame sits at
  `z-index: 1`, while route content routinely holds positioned descendants with a higher one —
  a data grid's sticky header row and pinned columns sit at 2–4. Neither the content area nor
  its wrapper established a stacking context, so those competed with the overlay frame in the
  same context and won: the list showed through the panel meant to cover it. While the overlay
  is open, the wrapper holding route content is now its own stacking context, so no `z-index`
  in route content can outrank the panel. Raising the frame's own `z-index` was rejected as a
  fix — it only moves the finish line, and a larger value in route content would win again.
  The boundary applies only while the overlay is open, so nothing else about how route content
  paints changes.

### Added

- **`part="main-content"`** on the wrapper holding route content, so the `inert` the shell
  applies while the overlay is open is visible from outside. It is applied to this wrapper and
  not to `part="main"` — that one is the scroll container and stays interactive — which made it
  easy to read `inert` off `part="main"`, see `false`, and conclude the shell was not applying
  it at all.

### Documentation

- **The overlay's ownership contract is now written down** — what the shell provides (placement,
  paint order, `inert`, the close affordance, keeping the route mounted) and what stays with the
  consumer (moving and restoring focus, Escape-to-close, any scrim, the panel's accessible
  name). `docs/layout.md` had never documented the overlay slot at all, and its parts table was
  missing `overlay` and `overlay-close`; both now match the skill pack's reference.

## [0.22.1] - 2026-09-19

### Fixed

- **A wide route content no longer pushes the desktop shell past the viewport.** In 0.22.0 the
  scroll region's wrapper lacked a horizontal minimum-size override, so a body wider than the
  available width (a data grid whose columns sum past the viewport) grew the wrapper beyond the
  viewport: the right-hand columns were clipped and neither the content area nor the page scrolled
  horizontally. The wide content now scrolls inside the content area again, as it did before 0.22.0.
  This is the horizontal counterpart of the mobile height fix shipped in 0.22.0.

## [0.22.0] - 2026-09-18

### Added

- **`SidebarLayout` gained a `slot="overlay"`** — a route-independent panel shown above the main
  content (e.g. a record detail), independent of the current route, without wrapping every route in
  a shared layout or losing that route's scroll position. Fill the slot to show it; remove or
  reassign the slotted node to dismiss it (`hidden` does not close it). Mirrors
  `u-master-detail-layout`'s existing `slot="detail"` idiom rather than a new one. Adds a
  `:state(overlay)` custom state, `inert` on the route content while the overlay has content, and a
  built-in close button that fires a non-cancelable `overlay-close` event; the React wrapper maps
  this to `onOverlayClose`. Documented in the layout skill reference under "Overlay content".

### Fixed

- **The shell's keyboard scroll handling no longer intercepts a scrollable container nested inside
  route content.** Space, Page Up/Down, Home, End and the arrow keys inside a nested scroll box
  (a detail pane, a split view) were previously captured and cancelled by the shell instead of
  scrolling that box.
- **The mobile layout (`state="mobile"`/`"mobile-open"`) no longer loses internal scrolling.** The
  shell's scroll region lacked an explicit minimum-size override, so it could grow to the full
  content height and stop scrolling within the viewport instead.
- **An open overlay prints in normal document flow instead of being clipped** to the main content's
  box, and no longer renders off-screen if opened while the content underneath was scrolled.
- The documented "Overlay content" example now actually closes the overlay (it previously toggled
  `hidden`, which does not empty the slot).

## [0.21.0] - 2026-09-17

### Added

- **`translate()` — a reactive translation directive**, exported from `@iyulab/modern-app`. It is
  bound to the i18next instance `app.load({ i18n })` initializes and re-renders its part when the
  language changes, when resources arrive later, and once i18next finishes initializing (until then
  it renders an empty string rather than the key). A disconnected template stops listening and
  catches up when reconnected. Sidebar item labels already accept a directive result, so
  `label: translate('nav::home')` now works without a third-party package; the documentation
  previously pointed to `lit-i18n` for this. Migrating is an import swap plus dropping
  `initLitI18n` from `i18n.plugins`.

### Fixed

- **A collapsed sidebar no longer leaves translated items without an accessible name.** In the
  collapsed state the item label was removed with `hidden`, which also removes it from the
  accessibility tree; an `aria-label` was substituted only when the label was a plain string, so an
  item labelled with a directive was announced with no name. The label is now hidden visually and
  stays in the accessibility tree, so it names the link, button or group whatever its type. Items
  no longer carry an `aria-label` in the collapsed state.

## [0.20.1] - 2026-09-17

### Fixed

- **`u-master-detail-layout` no longer adds a trailing blank page when a single pane is printed.**
  The layout is a flex row with scrolling panes, and both keep the bottom margin of a pane's last
  block inside the layout, so the layout grew by that margin; content ending just short of a page
  boundary then spilled onto a page holding only the margin. When a single pane is showing
  (overlay mode, or no detail) the layout now prints as block flow, which lets the margin collapse
  past it and be truncated at the page break. Side-by-side printing is unchanged: two columns are
  flex items and each keeps its own margin.

### Added

- `u-master-detail-layout` exposes a `:state(detail)` custom state while its `detail` slot has
  content.

### Changed

- Requires `@iyulab/router` `^0.15.1`, which prints the route outlet as a block box. The shell's
  guarantee that a screen's trailing margin collapses out of the page in print depends on it.

## [0.20.0] - 2026-09-16

### Added

- **React wrappers for the LOB content primitives**, published at `@iyulab/modern-app/react/<Name>.js`:
  `PageHeader`, `InfoSection`, `InfoField`, `GroupBox`, `EmptyState`, `ActionBar`,
  `MasterDetailLayout` and `SidebarButton`. Until now only `SidebarLayout` and `Wizard` were
  wrapped, so a React consumer reaching for any of the others had no typed path to it and had to
  declare the custom element in JSX by hand, once per element. The wrappers are generated by the
  same generator `@iyulab/components` uses for its own components rather than a second copy of it,
  so events and properties stay in step with the elements automatically, and a typed consumption
  smoke test now runs as part of the build.
- `u-info-field`'s `value` stays `unknown` through the wrapper, so `null`, numbers and strings are
  all accepted, matching the element and its documentation.

### Changed

- **`@iyulab/modern-app/react` is now a superset of the per-component subpaths.** The barrel used to
  be hand-curated and carried only `SidebarLayout`, `Wizard`, `ScreenObserver` and the sidebar
  configuration types, so what a consumer got depended on which specifier they reached for: the
  generated wrappers existed only under `@iyulab/modern-app/react/<Name>.js` and could not be
  imported from the barrel at all. The barrel is now generated and re-exports the hand-written
  wrappers alongside the generated ones, so every React export is reachable from one specifier.
  Nothing was removed and no name changed: existing barrel imports keep working, and the
  per-component subpaths are still published for importing one wrapper at a time. This matches how
  `@iyulab/components` has always exposed its own React surface.

## [0.19.7] - 2026-09-16

### Changed

- **Follow `@iyulab/router` 0.14.0, which declares the outlet's own box model.** Until now the
  route outlet the shell inserts had no `display` declaration, so it fell back to the default
  `inline` — a box that stays in layout but does not pass a height down. The shell gives its
  content area the full height, and that chain stopped at the outlet: a route screen asking for
  `height: 100%` resolved against the shell instead, or not at all. Router 0.14.0 declares
  `:where(u-outlet) { display: block; height: 100%; }`, and this release widens the dependency
  range so the fix actually reaches apps that install the shell rather than the router directly
  (a `^0.13.0` range does not admit 0.14.0 — semver treats a 0.x minor as a major).
  Override either declaration from your own stylesheet without `!important`; the rule carries
  zero specificity.

## [0.19.6] - 2026-09-15

### Fixed

- **Printing an `app.load()` screen printed the sidebar and cut the page off after one sheet.** The
  shell is a viewport-height box whose `main` area scrolls, and `app.load()` pinned `document.body`
  to `100vh` with inline styles — on paper the sidebar took a third of the width and anything below
  the first page's height was lost. `u-sidebar-layout` now has print rules: the sidebar, mobile
  header, modal backdrop and progress bar are hidden, the host is no longer a fixed-height box, and
  `main` stops scrolling and drops its screen padding (page margins come from `@page`), so content
  flows across pages. A part can be brought back on paper with
  `@media print { u-sidebar-layout::part(sidebar) { display: flex; } }`.
- **A narrow `u-master-detail-layout` printed its overlay detail cut off at the master's height**,
  with the close button on the page. In overlay mode the detail is an absolutely positioned box
  over the master; on print it now returns to the flow and prints in full, instead of the covered
  master and without the close button. An empty detail still prints the master.
- **`document.body` sizing from `app.load()` could only be overridden with `!important`.** It is now
  a document stylesheet instead of inline styles — `margin: 0` always, `width: 100vw; height: 100vh`
  on screen only — at zero specificity, so any `body { … }` rule of your own takes precedence. The
  sheet is adopted (`document.adoptedStyleSheets`), so it is not blocked by a CSP that disallows
  inline styles.

## [0.19.5] - 2026-09-15

### Fixed

- **`u-page-header`'s back link could still be under 24px tall, depending on the font.** 0.19.4 added
  a fixed 4px of block padding on top of the text line, but with `line-height: normal` the line height
  comes from the font's metrics — 17px with some fonts (a 25px target) and 15px with others (23px,
  still under WCAG 2.2 SC 2.5.8). The padding is now whatever the line box lacks to reach 24px
  (`max(0px, (24px - 1lh) / 2)`), with the same negative margin, so the target is at least 24px tall
  with any font or line height and the header's layout still does not move. The target-size gate now
  also measures the back link with a short line box.

## [0.19.4] - 2026-09-15

### Fixed

- **`u-page-header`'s back link was a 41×17 pointer target**, under the 24×24 CSS px minimum of
  WCAG 2.2 SC 2.5.8. It now carries block padding with an equal negative margin, so the target is
  ~25px tall while the header's layout does not move (host, title and following content keep their
  exact positions). A new browser gate measures every pointer target this package renders — nav
  items expanded and compact, group headers, the sidebar logo and toggle, wizard steps, and the back
  link — and fails when one is undersized or not actually hit at its own position.
- **A sidebar `logo` given as an icon name vanished when the name did not resolve** (a 404 or a
  typo) — the icon drew nothing and the home target collapsed to 0×0, which in the slim sidebar left
  only the toggle. It now falls back to the same default icon the navigation items use. Omitting
  `logo` still draws no logo.
- **The sidebar logo could not be reached from the keyboard.** Every logo form (icon name, image,
  render function) was a click-only element — no focus, not announced as a link. The logo is now a
  `u-link` to `href` (or the base path, as before). An image logo is named by its `alt`; icon and
  custom logos are named by the app `title`.

## [0.19.3] - 2026-09-13

### Fixed

- **The "shell has no sized ancestor" dev-mode warning was a complete no-op** — its own guard used
  `import.meta.env.DEV`, which Vite resolves statically at this package's own build time, so the
  published dist always shipped with the check baked to `false` and the warning removed entirely
  by dead-code elimination. Replaced with `process.env.NODE_ENV !== 'production'`. The
  `@iyulab/components` peer floor moves to `>=1.40.3`, which fixes the identical defect in the
  shared `createDevWarner` helper this warning calls into — installing 0.19.3 without that
  components fix would still produce no warning.

## [0.19.2] - 2026-09-13

### Changed

- **The development-mode "shell has no sized ancestor" warning now goes through
  `@iyulab/components`' shared `createDevWarner`** instead of an inline copy — same message, same
  `[@iyulab/modern-app]` prefix, once per layout, compiled out of production builds. The
  `@iyulab/components` peer floor moves to `>=1.40.2`, the version that exports the helper.
- **Docs: `RouteConfig` snippets now show `key` instead of the removed `force`** (`docs/routing.md`,
  `docs/configuration.md`, the skill's `api.md`) — they were still describing the option
  `@iyulab/router` deprecated in 0.12.0 and removed in 0.13.0, and did not yet mention its
  replacement.

## [0.19.1] - 2026-09-13

### Added

- **Development-mode warning when the sidebar shell has no sized ancestor.** `u-sidebar-layout`
  fills its parent with `height: 100%`; when a custom root has no height the shell sits at its own
  chrome height (about 133px) and the route area is a few lines tall, with no error. It now says so
  once (`[@iyulab/modern-app]`, development builds only) and points at the fix
  (`#app { height: 100vh }` — `app.load()` already does this for `document.body`).

### Changed

- **`@iyulab/router` range is now `^0.12.0`** (was `^0.11.0`, which a 0.x caret does not extend
  to 0.12). Router 0.12.0 adds `RouteConfig.key`, so a route rendered through `app.load()` can now
  keep its content across query-string-only navigations by declaring `key: ctx => ctx.pathname`.
  Nothing in this package's own behaviour changes.

## [0.19.0] - 2026-09-10

### Changed

- **Fallback literals for `--u-txt-color-weak` follow `@iyulab/components` 1.40.0.** They are
  only used when that stylesheet is not loaded; with it, nothing changes here.

### Fixed

- **`u-master-detail-layout` ignored a change to `overlayBreakpoint` until the element
  happened to resize.** The overlay decision has two inputs — the component's own width
  and the breakpoint — but it was only ever evaluated inside the `ResizeObserver`
  callback, so setting the prop at runtime left the `overlay` attribute on its previous
  verdict. Setting it once before first render always worked, which is why the gap went
  unnoticed. It is now re-evaluated whenever either input changes.

### Changed

- **`@iyulab/components` moved from `dependencies` to `peerDependencies`.** It owns
  process-global state — the custom element registry and module-level singletons — so a
  duplicate copy in the install tree splits that state with no error: the notification layer
  stops seeing overlays that a different copy registered, which is exactly the failure the
  1.39.0 toast fix addresses. Consumers already installing `@iyulab/components` are unaffected;
  the declaration now says that this package uses the copy they installed.

## [0.18.19] - 2026-09-04

### Added

- **`SidebarLayout` had no way for a consumer to control scroll position on route
  change, and no official way to reach its scroll container at all** — only an
  undocumented shadow-DOM `part="main"` selector, a style-only CSS hook rather than a
  JS access contract. Added `layout.scrollBehavior(context, main)`, called on every
  `route-done` before focus moves to the container, and a public `mainElement`
  accessor on the element for reading/writing scroll position outside the hook (e.g.
  saving a position from a `route-begin` listener). Unset `scrollBehavior` does
  nothing, matching Vue Router's own default for an unset `scrollBehavior`.

## [0.18.18] - 2026-09-04

### Fixed

- **The React JSX declaration for `<u-info-field>`'s `value` prop was narrowed to
  `string`, while the component's own class field type (`unknown`) and documented
  behavior explicitly accept `null` and numbers.** TypeScript-strict consumers hit
  `TS2322` passing a nullable or numeric value — a very common shape for
  API-sourced data — even though rendering already coerces whatever is passed via
  `String()`/the format helpers. Widened the JSX type to `unknown` to match. Added
  a compile-only regression fixture (`tests/types/react-consumption.tsx`) covering
  the `string | null` and `number | undefined` shapes that previously failed.

## [0.18.17] - 2026-09-03

### Fixed

- **`AppConfig.auth` (the boot-time auth gate) and its `AuthGateConfig`/`AuthGateContext`
  types were entirely undocumented in both reference docs** — the feature has a full worked
  example in the README but no type reference anywhere a consumer would look one up. Also
  documented `app.user` (the authenticated-user getter), and added `enter`/`initialLoad`/
  `useIntercept` — three more real `AppConfig` fields missing specifically from
  `skills/modern-app/references/api.md`.
- **`FallbackRouteConfig.title` was dropped by `0.18.13`**, which only touched the `render`
  callback's context type and didn't notice it removed the field. Restored in both docs.
  Found by a new internal tool (`type-doc-check.js`) that diffs hand-copied TS interface doc
  snippets against source.

## [0.18.16] - 2026-09-03

### Fixed

- **`ThemeInitOptions.store`'s type documented a `'sessionStorage'` value that has
  never existed.** The field's real type is re-exported unchanged from
  `@iyulab/components`' `BrowserStorageOptions`, which only supports
  `'localStorage' | 'cookie'` — confirmed against `BrowserStorage.ts` and its test
  suite, which uses `'sessionStorage'` specifically as the invalid-type negative
  case. All three docs (`docs/theme.md`, `docs/configuration.md`,
  `skills/modern-app/references/api.md`) listed it as valid.

## [0.18.15] - 2026-09-02

### Fixed

- **`NotificationOptions.position` documented only 4 of the 9 valid values in
  four places** (`docs/notifications.md`, `docs/configuration.md`,
  `skills/modern-app/references/api.md`, `skills/modern-app/SKILL.md`).
  The field's actual type is `ToastPosition` (`@iyulab/components`, re-exported
  unchanged) and `App.ts` passes `options` straight through to `Toast.*()` with
  no restriction — `app.success(msg, { position: 'middle-center' })` genuinely
  works today. Docs narrowed it to `'top-right' | 'top-left' | 'bottom-right'
  | 'bottom-left'`, silently hiding `top-center`, `middle-left`,
  `middle-center`, `middle-right`, and `bottom-center`.

## [0.18.14] - 2026-09-02

### Fixed

- **`SidebarLayoutConfig`'s `mainAriaLabel` and `hasPermission` fields were
  undocumented in all three reference docs** (`docs/layout.md`,
  `docs/configuration.md`, `skills/modern-app/references/layout.md`). Both
  are real, shipped features — `mainAriaLabel` sets the main nav landmark's
  `aria-label`, `hasPermission` filters sidebar items by permission — and
  the README already has a working usage example for `hasPermission`, but
  a consumer reading only the type reference had no way to discover either
  field. Added to all three snippets.

## [0.18.13] - 2026-09-02

### Fixed

- **`RouteContext`'s documented field list had drifted independently of
  `RouteConfig`'s.** `0.18.12` fixed `RouteConfig`'s snippet in two of three
  docs but left `RouteContext` untouched everywhere, and `configuration.md`'s
  `RouteConfig` snippet was missed entirely. `docs/configuration.md` and
  `docs/routing.md` were both missing `origin`, `path`, and `hash`
  (`routing.md` also missing `metadata`, despite `RouteConfig.metadata`'s own
  doc comment on the line above pointing to it); `skills/modern-app/references/api.md`
  was missing `origin`, `path`, `query`, `hash`, and `metadata` — a consumer
  reading only that doc had no way to discover `ctx.query` exists at all.
  `configuration.md`'s `RouteConfig` snippet gained `id`, `ignoreCase`, and
  `children`, matching the other two docs. `FallbackRouteConfig`'s `render`
  callback is now typed `RouteContext & { error: RouteError }` — what
  `Router.ts` actually passes — instead of plain `RouteContext` or an
  untyped prose note.

## [0.18.12] - 2026-09-01

### Fixed

- **Routing docs never mentioned nested routes (`RouteConfig.children`).**
  `@iyulab/router`'s `RouteConfig` supports it and its own README documents
  it, but `modern-app`'s `docs/routing.md` and `skills/modern-app/references/api.md`
  only reproduced a partial `RouteConfig` snippet that omitted `children`,
  `id`, `ignoreCase`, and `enter`, and narrowed `path` to `string` only. A
  consumer reading only `modern-app`'s docs had no way to discover the
  feature and would flatten routes that share a layout into a single list.
  Both docs now cover the full shape and link to `@iyulab/router`'s README
  as the source of truth, and `docs/routing.md` gained a "Nested routes"
  section with an example.

## [0.18.11] - 2026-09-01

### Changed

- Cleaned up an internal reference left in a few source comments by `0.18.10`.
  No code or type behavior changed.

## [0.18.10] - 2026-09-01

### Fixed

- **`0.18.9`'s `JSX.IntrinsicElements` fix didn't actually reach consumers who
  deep-import these components** (`import '@iyulab/modern-app/dist/components/
  MasterDetailLayout.js'` and similar for `InfoField`/`PageHeader`/`EmptyState`/
  `GroupBox`/`InfoSection`/`ActionBar`). The augmentation lived in a separate
  file pulled in only via a side-effect-only type import, which the
  declaration bundler stripped from each component's published `.d.ts` as
  "unused". Each component's JSX augmentation now lives directly in its own
  source file instead, so it survives declaration bundling regardless of
  import path. Verified against the actual published tarball this time
  (`npm pack`), not just the local workspace.

## [0.18.9] - 2026-08-31

### Fixed

- **JSX couldn't type-check `InfoField`, `PageHeader`, `EmptyState`, `GroupBox`,
  `InfoSection`, `ActionBar`, or `MasterDetailLayout` in a `.tsx` consumer** —
  these seven have no `/react` wrapper by design (plain
  String/Number/Boolean properties work as a raw custom element in JSX on
  both React 18 and 19), but only `HTMLElementTagNameMap` was declared for
  them; `JSX.IntrinsicElements`, what `.tsx` actually checks against, never
  was. Every one of them failed `TS2339` the moment a consumer wrote it in
  JSX. Declared now, and pulled in from each component file itself (not just
  the barrel), so a deep import for tree-shaking still sees it.

## [0.18.8] - 2026-08-30

### Fixed

- **`SidebarLayout` ignored an explicit `collapsed: false` on a group config** — a
  group always rendered collapsed regardless of the configured initial state.
  `SidebarGroup.collapsed` defaults to `true`, and the binding used a
  boolean-attribute directive, which only ever adds the attribute — it never
  removes an already-absent one to force `false`, so the default silently won.
  Switched to a direct property binding, which sets the value regardless of the
  component's own default.

## [0.18.7] - 2026-08-27

### Fixed

- **`SidebarButton`, `SidebarLink`, and `SidebarGroup` lost their accessible
  name entirely in compact (icon-only) sidebar mode.** Compact mode hides the
  visible text label (`part="label"`), and hiding it also removes it from the
  accessibility tree — with no fallback, a screen reader announced these as
  unnamed buttons/links. When `label` is a plain string, it is now promoted to
  `aria-label` while compact; the visible label still drives the name when
  expanded, so nothing changes there.

## [0.18.6] - 2026-08-24

### Fixed

- **`SidebarLayout`'s sidebar and mobile-header backgrounds now fall back to
  `--u-bg-color-raised` instead of `--u-panel-bg-color`.** The sidebar is persistent chrome, not
  a floating overlay (card/menu/dialog) — `--u-panel-bg-color`'s light value is the same white as
  the page background, so an app that never set `--app-sidebar-bg` got a sidebar visually
  indistinguishable from the page (and, since `u-group-box` also read `--u-panel-bg-color`, from
  its own cards too — a three-way collapse). `--u-bg-color-raised` is the token this library
  already documents for chrome surfaces adjacent to the page background, and `u-group-box`
  switched to it in `0.18.2`; the sidebar now matches. Visual change for any consumer relying on
  the unset default — light: sidebar goes from `#FFFFFF` to `#FAFAFA`; dark: `#1E1E1E` to
  `#2A2A2A`, which also fixes the reported card/input collapse (`u-input`'s background stayed on
  `--u-panel-bg-color`, so the sidebar now reads one step lighter than form fields instead of
  identical to them). `--app-sidebar-bg`/`--app-header-bg` overrides still take precedence
  exactly as before.

## [0.18.5] - 2026-08-23

### Fixed

- **`App.load()` now initializes i18next before checking the `auth` gate.** Same ordering bug as
  `0.18.4`'s theme fix, one layer down: when `auth.me()` resolves to `null`, `load()` renders the
  login screen and returns before the shell is built, but `i18next.init()` used to run only after
  the auth check passed. Any `renderLogin` screen that calls `i18next.t()` for its copy rendered
  with i18next uninitialized (falling back to raw keys or an empty string, depending on
  `returnEmptyString`/`returnNull`). i18n setup is pure display configuration independent of auth
  state, so it now runs unconditionally before the gate alongside theme and icon setup — every
  render path, including the pre-auth login screen, has translations available.

## [0.18.4] - 2026-08-23

### Fixed

- **`App.load()` now initializes the theme before checking the `auth` gate.** When `auth.me()`
  resolves to `null`, `load()` calls `auth.renderLogin()` and returns before the shell is built —
  but `Theme.init()` used to run only after the auth check passed, so any `renderLogin` screen
  that relies on `--u-*` design tokens (background, spacing, accent colors) rendered with no
  stylesheet in the document at all. `Theme.init()` and `iconBasepath` setup are pure display
  configuration independent of auth state, so they now run unconditionally before the gate —
  every render path, including the pre-auth login screen, has tokens available.

## [0.18.3] - 2026-08-22

### Fixed

- **`SidebarButtonConfig.id`'s docs no longer claim external light-DOM `u-popover` anchoring
  works.** It doesn't: the rendered `<u-sidebar-button>` lives inside `<u-sidebar-layout>`'s own
  shadow root, and `for="#id"` lookups never cross a shadow boundary — a popover placed outside
  the layout can never find the anchor, no matter how the `id` is passed. Documents the recipe
  that does work instead: assemble the trigger and its `u-popover` together inside a single
  `type: 'html'` item, with `placement` chosen from the sidebar's own state (a sideways flyout
  has no room once the sidebar widens on mobile; a vertical one always does). Not a code change —
  `id` still passes through exactly as before.

## [0.18.2] - 2026-08-19

### Fixed

- **`SidebarLayout`'s mobile-header and sidebar-header toggle buttons now have an accessible
  name.** Both are icon-only `<u-button>`s with no `aria-label`, text, or `title` — a
  screen-reader user only ever heard an unnamed "button". Wired through the same locale
  registry `MasterDetailLayout.detailClose` already uses (`toggleMobileMenu` /
  `toggleSidebar`), so translations follow `registerLocale` automatically; default English
  labels preserve current behavior for everyone who hasn't set a `locale`.

### Added

- **`SidebarButtonConfig.id?: string`.** Passed straight through to the rendered
  `<u-sidebar-button>` host, so a consumer can anchor a `u-popover` (or any `for="#id"`
  pattern) to a sidebar button using only public API — previously the only way to get an
  anchorable id was to reach into the internal, unexported `<u-sidebar-button>` tag name.
  Unset behaves exactly as before (no `id` attribute) — not a breaking change.

## [0.18.1] - 2026-08-19

### Fixed

- **`GroupBox`'s background no longer matches the surrounding page/sidebar in light mode, or
  input fields in dark mode.** It referenced the same token as those surfaces
  (`--u-panel-bg-color`); switched to `--u-bg-color-raised`, which both themes already define
  distinctly.

## [0.18.0] - 2026-08-17

### Added

- **`SidebarLink` now sets `aria-current="page"` on its inner `<u-link>` when `selected` is
  true.** Previously `selected` only drove visual emphasis (a host attribute for CSS) — a
  screen-reader user had no way to tell which item was the current page.
- **`SidebarLayoutConfig.mainAriaLabel?: string`.** When set, it's reflected as `aria-label`
  on the sidebar's main `<nav>` landmark. That `<nav>` lives inside `SidebarLayout`'s shadow
  root, so a consumer had no way to name it from the outside. Unset behaves exactly as
  before (no landmark name) — not a breaking change.
- **`InfoField`'s `tone` now colors the value text itself, not just the trend indicator.**
  Previously `.trend.tone-*` was the only CSS surface for `tone`, so a static figure shown
  without a `trend` (e.g. a balance due) couldn't be toned at all. `trend`'s existing
  behavior is unchanged; this only widens where `tone` is visible.
- **`ScreenObserver` is now exported from both the main entry and `/react`.** `SidebarLayout`'s
  responsive state (large→slim, medium→modal, small→mobile) depends entirely on the
  `screen-resize` event this class dispatches; `app.load()` instantiates it internally, but a
  consumer mounting `SidebarLayout` standalone through `/react` (without `app.load()`) had no
  public way to drive that behavior.

## [0.17.0] - 2026-08-11

### Added

- **`/react` subpath**, wrapping `SidebarLayout` and `Wizard` with `@lit/react`'s
  `createComponent`. `Wizard` is the only component that dispatches a custom event
  (`step-change`) — a raw custom element in JSX maps an `onStepChange` prop to a listener
  for a literal `"StepChange"` DOM event, which `Wizard` never fires, so the event never
  reaches a consumer without this wrapper. Both components also carry object/array
  properties (`config`, `steps`) that a raw custom element handles correctly under React 19
  (which assigns matching properties directly) but not under React 18 (where non-primitive
  JSX attributes stringify) — the wrapper keeps that working on both. Every component in
  this package (not just these two) also inherits an object-typed `styles` property from its
  base class for part-level style overrides; on React 18 that still needs a ref without a
  wrapper.

## [0.16.0] - 2026-08-11

### Changed

- **`SidebarLayout`'s main content area now ships a default padding**
  (`var(--u-space-3xl, 32px)`) instead of none. Every consumer previously had to add this
  themselves to keep route content off the viewport/sidebar edge. Full-bleed layouts (e.g. a
  dashboard whose table should reach the panel edge) can still opt back to `0` via
  `styles.main`. This is a visible rendering change for any consumer that never set
  `styles.main` — hence the minor bump rather than a patch.

## [0.15.0] - 2026-08-11

### Added

- **`u-info-field` accepts `size` (`'default' | 'lg'`), `trend` (`'up' | 'down' | 'flat'`),
  `trendLabel`, and `tone` (`'positive' | 'negative' | 'neutral'`).** `size="lg"` renders the
  value at title type-scale for dashboard KPI tiles, composed inside the existing
  `u-info-section` grid — no new component. `tone` resolves from `trend` when unset
  (`up→positive`, `down→negative`, `flat→neutral`) but an explicit `tone` always wins, since some
  metrics invert the usual direction-to-sentiment mapping. `trendLabel` wording is the consumer's
  responsibility. New `trend` part.
- **`u-master-detail-layout`** — a responsive master›detail split-pane shell (default slot =
  master, `slot="detail"` = detail; appears when filled, disappears when emptied). Below
  `overlayBreakpoint` (self width, default 760px) the detail pane becomes a full overlay with a
  close button that fires `detail-close`. `masterSize` sets the fixed master-pane width. Parts:
  `master`, `divider`, `detail`, `detail-close`.
- **`u-wizard`** — a step indicator + panel + Back/Next for multi-step flows. `steps`/
  `active`(controlled)/`orientation`/`linear` props; cancelable `step-change` event
  (`{from, to}`) for validation gating; validation and save/resume stay outside the component.
  Keyboard-operable end to end, focus moves to the panel on every step change, and an
  `aria-live` region announces each transition. Parts: `indicator`, `step`, `panel`, `actions`.

## [0.14.0] - 2026-08-10

### Added

- **`SidebarButtonConfig`, `SidebarLinkConfig`, and `SidebarGroupConfig` accept `lib?: string`.**
  When set, `icon` resolves through `@iyulab/components`' `IconRegistry.resolve(lib, name)`
  (a named, registered icon library) instead of only the default URL-fetch fallback path.
  Existing usage without `lib` is unaffected.

### Fixed

- **`SidebarLink` selected-state icon color no longer gets overridden by a consumer-set
  icon tint.** Adds a `--link-icon-color` custom property and a `:host([selected]) u-icon`
  rule so the selected state's contrast wins regardless of an inherited or inline icon
  color.

## [0.13.0] - 2026-08-08

### Added

- **`u-info-field` accepts `format` (`'number' | 'currency' | 'date'`) and `currency`.**
  When set, the value renders through `@iyulab/components`' `formatNumber`/`formatCurrency`/
  `formatDate` instead of a plain `String(value)`, and `format="number"`/`"currency"` implies
  the existing `numeric` (right-aligned, tabular-nums) styling automatically. `currency` has
  no default — omitting it while `format="currency"` degrades to plain number formatting
  rather than throwing. Existing usage without `format` is unaffected.

### Changed

- **`@iyulab/components` dependency floor raised to `^1.27.0`** (the feature above needs
  `formatNumber`/`formatCurrency`/`formatDate`, added in that release).

## [0.12.0] - 2026-08-07

### Added

- **`u-info-field` now accepts `value` as a plain HTML attribute**, not just a property binding.
  `value` was declared `attribute: false`, so `<u-info-field value="42">` was silently ignored —
  no error, no warning, the field just stayed blank. Property binding (`.value=${x}`) is
  unaffected and still accepts any type (numbers, dates); the attribute converter only applies
  when the value arrives as a string attribute.

- **Sidebar links can point outside the app.** `SidebarLinkConfig` accepted only `href` and could
  not say whether that link was a SPA route. `SidebarLink` rendered a `<u-link>` without passing
  `target` either, so even the one escape the lower layer offered was unreachable from config.
  A same-origin help site placed in the menu had its click intercepted by the router and fell
  through to not-found.

  Real menus are not all SPA screens: a documentation site, a report endpoint, an admin console
  and a legacy page sit in the same list. `navigate: 'document'` hands the click to the browser;
  `target` is passed through for new-tab links.

  ```ts
  { type: 'link', icon: 'help', label: 'Help', href: '/help/', navigate: 'document' }
  ```

  The entry stays an anchor, which is the point — the alternative was a `type: 'button'` with an
  imperative navigation, which loses middle-click and Ctrl+click, address copying, the link role
  for screen readers, and `pattern`-based highlighting, and cannot sit inside a section or group.

### Changed

- **`@iyulab/router` requirement raised to `^0.11.0`.** The sidebar `navigate: 'document'` support
  above needs `<u-link navigate="document">`, added in that release; `^0.10.2` does not resolve to
  it (a 0.x range's minor segment behaves like a major boundary under semver).

### Fixed

- **`sideEffects` omitted the source-resolved entry barrel.** The allowlist covered the component
  and layout modules but not the barrel that `exports["."]` resolves to. The published artifacts
  were unaffected — the shipped allowlist already covered them — but a consumer resolving this
  package from source (a workspace sibling) could have the barrel elided, dropping the element
  registrations it pulls in. The failure is silent: no error, and unregistered custom elements
  render nothing. The source-form entry points are now declared alongside the artifact ones.

## [0.11.1] - 2026-08-04

### Fixed

- 🔴**`@iyulab/components` 의존 범위가 실제로 필요한 것보다 느슨했다** — `^1.21.0` 이었으나
  `0.11.0` 의 **내비 아이콘 폴백은 `u-icon[fallback]`(1.24.0)** 을 쓴다. 범위가 그것을
  «요구»하지 않으므로, components 를 `1.22.x` 에 고정한 소비자에게는 폴백이 **조용히
  동작하지 않는다** — 아이콘 없는 그룹 항목이 접힌 사이드바에서 다시 빈 버튼이 된다.
  ⇒ `^1.24.0` 으로 좁혔다.

  ★**이것을 드러낸 것은 CI 였다** — `0.11.0` 태그 직전의 main 빌드가 아직 게시되지 않은
  `1.24.0` 대신 `1.23.0` 을 설치했고, 그 조합에서 폴백 회귀 7건이 실패했다.
  ***«범위가 담는다»와 «범위가 요구한다»는 다르다.***

## [0.11.0] - 2026-08-04

### Fixed

- 🔴**`u-action-bar[sticky]` 가 부모 밖으로 넘쳤다 — 가로 스크롤바가 생기고 주 액션이 잘렸다.**
  좌우 음수 마진(`margin: 0 calc(-1 * var(--u-space-md))`)으로 «가장자리까지» 늘리고 있었는데,
  그것은 ***부모가 정확히 그만큼의 가로 패딩을 갖고 있다***는 가정이다. 라이브러리가 소비자의
  여백을 알 수는 없다 ⇒ 음수 마진을 제거하고 세로 패딩만 남겼다.
  실측: 1034px 뷰포트에서 우측 12px 초과 → 저장 버튼 클리핑.

### Added

- 🔴**내비게이션 항목에 아이콘이 없거나 해석에 실패하면 기본 아이콘(큐브)을 그린다.**
  사이드바가 접히면 라벨이 숨고 아이콘만 남는데, 그 아이콘이 없으면 그 메뉴는 **높이만 있고
  아무것도 없는 빈 줄**이 되어 ***그 화면으로 갈 수단이 통째로 사라진다.***
  ⚠«이름이 없을 때»만 막으면 부족하다 — 실측 사례는 *이름은 있는데 파일이 없는* 쪽이었다.
  그래서 폴백은 `u-icon` 의 **해석 실패 지점**에 걸린다(`u-icon[fallback]`, `@iyulab/components`).
  폴백 SVG 는 **인라인**이다 — 다시 네트워크에 의존하면 같은 실패가 재현된다.

  🔴**그리고 그 폴백이 호출부 셋 중 둘에만 걸려 있었다** — `u-sidebar-group` 은
  `?hidden` 으로 폴백을 무력화한 채였고, 접힌 상태에서는 라벨과 캐럿도 함께 숨으므로
  ***그룹 버튼이 통째로 비어 있었다.*** 세 종류를 한 목록으로 도는 회귀 7건을 신설했다
  (종전에는 이 축의 테스트가 **0건**이었고, 그래서 누락이 조용했다).

### Documentation

- 🔴**LOB 프리미티브 6종이 스킬 문서에 아예 없었다** — `u-page-header`·`u-group-box`·
  `u-info-section`·`u-info-field`·`u-empty-state`·`u-action-bar`. 여섯 다 `index.ts` 에서
  **공개**되고 화면이 그것으로 서는데, 스킬은 `app.load()` 설정만 설명하고 있었다.
  스킬은 소비자(그리고 에이전트)가 API 를 찾는 자리이므로 **거기 없으면 없는 것과 같다.**
  ⇒ `references/components/*.md` 여섯과 목차 절을 더했다.

### Changed

- **셸 크롬의 타이포가 디자인 토큰 스케일의 단을 읽는다**(`--u-text-*`).
  종전에는 사이드바 계열 5개 파일이 **20건 전부 리터럴**이었고, 같은 패키지의 콘텐츠
  프리미티브(`u-page-header`·`u-group-box`·`u-info-field`·`u-empty-state`)는 **23건 전부
  토큰**이었다 — 스케일이 있는데 셸에는 닿지 않는 상태였다.
  단 배정은 관측값 근사가 아니라 **용도**로 했다: 앱 제목 → `subtitle` · 섹션 제목 →
  `overline` · 섹션 부제 → `caption` · 내비 항목 → `label`.

  ⚠**소비자 영향 — 사이드바 글자가 바뀐다**: 내비 항목 `14px/500` → `13px/600`(작고 굵게),
  앱 제목 `18px/700` → `16px/600`, 섹션 제목 `12px` → `11px`.
  ★**배치는 바뀌지 않는다** — 내비 행 높이(라벨 줄 박스 19.5px가 20px 아이콘 아래에 들어간다)와
  헤더 제목 줄 박스(16 × 1.5 = 24px, 종전 `line-height` 와 동일)를 실측으로 고정했다.
  ⚠**아이콘 크기는 타이포가 아니다** — `u-icon`·`.caret`·`.logo`·`.toggler` 의 `font-size` 는
  도형 크기라 그대로 두었다.

### Added

- **`u-action-bar` — 상세·편집 화면의 푸터 액션 바.** 초안 R4 의 잔여였다.

  ```html
  <u-action-bar sticky>
    <u-button slot="danger" color="danger" variant="ghost">삭제</u-button>
    <u-button variant="ghost">취소</u-button>
    <u-button color="primary">저장</u-button>
  </u-action-bar>
  ```

  **위험 액션은 왼쪽 끝, 주 액션은 오른쪽 끝** — 같은 무리에 두면 «저장»을 누르려다
  «삭제»를 누른다. **거리가 안전장치**이므로 이 분리는 취향이 아니라 기능이다.
  좁아지면 두 무리가 각자 한 줄을 갖고 **주 액션이 위로** 온다(엄지 위치에 위험 액션을
  두지 않기 위해서다). `sticky` 로 스크롤 컨테이너 하단에 고정한다.

### Changed

- 🔴**접힘 기준이 «화면»에서 «자기 폭»으로 바뀌었다** — `u-page-header` · `u-group-box`.

  종전에는 `@media (max-width: …)` 였고, 그러면 이 프리미티브들이 **자기가 얼마나 좁은지와
  무관하게** 접혔다: 사이드바가 열려 본문이 500px 인 1280px 화면에서는 접히지 않고, 넓은
  본문을 가진 좁은 화면에서는 불필요하게 접혔다. 컴포넌트가 스스로 판단할 수 있는 것은
  **자기 컨테이너 폭**뿐이다 ⇒ `@container` 로 옮겼다(`container-type: inline-size`).

  ⚠**시각 변화가 있을 수 있다** — 좁은 컬럼 안의 페이지 헤더는 이제 접히고(종전에는 화면이
  넓으면 접히지 않았다), 넓은 본문을 가진 태블릿에서는 접히지 않는다(종전에는 접혔다).

- **`u-group-box` 의 헤더 툴바가 좁을 때 제목 아래로 내려간다**(컨테이너 480px 이하).
  제목과 툴바가 한 줄에 남으면 제목은 잘리고 입력은 손가락보다 좁아진다 — 초안 R4 가
  *"좁은 화면에서 접히는 규칙을 라이브러리가 정한다"* 로 요구한 자리다.


## [0.9.0] - 2026-08-03

> **LOB 레이아웃 프리미티브 신설.** 이 패키지는 종전에 **셸 바깥 껍데기**(사이드바·라우팅·
> 테마·토스트)만 갖고 있었고 **셸 안쪽(페이지 본문)에 대한 제공물은 0개**였다. 그래서 소비앱이
> 화면마다 같은 구조를 손으로 다시 짰다 — 실측된 형태로 **라벨-값 그리드 41곳 · 카드 30여 곳**.
> 손으로 짜면 제목 크기·여백·열 수가 화면마다 조금씩 달라지고, 그 차이는 화면을 옮겨 다니는
> 사용자에게 *"제품이 하나로 만들어지지 않았다"* 로 읽힌다.

### Added

- **`u-page-header`** — 제목 + 상태 배지 슬롯 + 우측 액션 슬롯 + 뒤로가기. 좁은 화면에서
  액션이 아래로 내려가며 **왼쪽 정렬**이 된다(오른쪽 유지는 손가락이 닿기 어려운 쪽으로 몰린다).
- **`u-group-box`** — 제목이 붙은 카드. `u-card` 는 면만 주는데, LOB 에서 반복되는 것은
  *면 + 제목 + 우측 액션* 이라는 **묶음**이다. `divider`·`flush` 속성.
- **`u-info-section`** / **`u-info-field`** — 읽기 전용 라벨-값 그리드.
  ★열 수를 **컨테이너 폭**이 정한다(`auto-fit`). 미디어 쿼리로 고정하면 사이드 패널 같은
  좁은 컨테이너 안에서 화면 폭 기준으로 계산돼 칸이 짓눌린다.
  🔴**"아직 없음"과 "0"은 다른 사실이다** — `null`·`undefined`·빈 문자열은 `—`, `0`·`false`·`'0'`
  은 값 그대로. 규칙을 사람이 기억하는 방식으로 두면 반드시 어긋난다(실제로 *"부수 0인 주문"*
  과 *"부수가 아직 안 정해진 주문"* 이 똑같이 `—` 로 보인 소비앱이 있었다).
  숫자는 `numeric` 으로 우정렬 + `tabular-nums` — 자릿수가 세로로 맞아야 크기 비교가 눈으로 된다.
- **`u-empty-state`** — 🔴**`no-data`(아직 없음)와 `no-results`(조건에 안 맞음)를 가른다.**
  같은 문구로 보여 주면 사용자는 필터가 걸려 있는 줄 모르고 *"데이터가 사라졌다"* 로 읽는다.
  `--empty-state-icon-size` 훅.

- 🆕**로케일 레지스트리** — `registerLocale` · `setDefaultLocale` · `getLocaleStrings`.

  ```ts
  registerLocale('ko', { back: '뒤로', noResultsTitle: '조건에 맞는 결과가 없습니다' });
  setDefaultLocale('ko');
  ```

  🔴**기본값은 영어다.** 이 패키지는 3층 구분에서 **「범용」**이다(`components` = 중립
  프리미티브 / **`modern-app` = 범용** / `enterprise` = 이유랩 하우스 스타일).
  범용 층이 특정 언어를 기본값으로 가지면 **그 언어를 쓰지 않는 소비자를 배제**하며,
  그것은 이 리포가 `components` 에 대해 기각한 것과 **같은 형태**다.
  ⚠**언어는 미감보다 강하게 배제한다** — 어색한 기본값은 어색할 뿐이지만 읽을 수 없는
  기본값은 쓸 수 없다.

  ★**초판(미게시)의 `u-empty-state`·`u-page-header` 는 한국어 기본값을 갖고 있었다.**
  로케일 표준(*영어 기본 + 레지스트리*)은 이 리포가 **채택했지만 강제한 적이 없었고**,
  그래서 채택 이후에 만들어진 컴포넌트가 그대로 들어왔다. 회귀 테스트가
  **`src/**` 문자열 리터럴에 한글 0건**을 지킨다(주석·JSDoc 은 대상 아님 — 이 리포의
  내부 문서 언어는 한국어다). 부분 등록은 영어와 병합되고, `ko` 등록이 `ko-KR` 에도
  걸린다(소비자는 `ko` 를 등록하고 브라우저는 `ko-KR` 을 준다).

### Docs

- 🆕`docs/lob-primitives.md` — 카탈로그 · 오버라이드 경로 · **아직 만들지 않은 것과 그 이유**.
- ★**등급 정책을 명시했다.** 이 패키지에는 `enterprise` 같은 카탈로그·등급 문서가 없었다.
  프리미티브를 다섯 개 얹으면서 **정책을 조용히 만들어 버리는 것**을 피하려고 적었다 —
  *"현대적 앱이 보통 제공하는 것"* 이면 들어오되, **오버라이드 경로(`part`+slot)와 토큰 전용**
  둘을 요구한다.
- ➡**`EmptyState` 소유권을 `@iyulab/enterprise` 카탈로그에서 이관받았다.** 빈 상태는 프레임워크
  중립이 맞고, 그쪽 L2 는 React 전용이다. 같은 표면을 두 패키지가 각각 만들면 **소비자가 둘 중
  무엇을 쓸지 매번 고르게 되고, 그 비용은 만드는 쪽이 아니라 쓰는 쪽이 낸다.**

### 🔴 실브라우저 검증에서 잡힌 것 — 소스는 멀쩡했다

- **`:not(:has(*))` 로 빈 슬롯 래퍼를 접으려던 것이 동작하지 않았다.** `<slot>` **자신이
  자식 요소**라 `:has(*)` 가 항상 참이다. 소스 검사도 jsdom 도 통과시킨다 — 브라우저에서만
  드러난다. ⇒ 배정 상태를 `slotchange` 로 추적한다(`internals/slotted.ts`).
- **`render()` 안의 `this.querySelector()`** 는 **자식이 늦게 붙으면 못 본다.** 소비자가
  `requestUpdate()` 를 부를 이유가 없으므로 헤더가 사라진 채로 남는다. ⇒ 같은 방식으로 교체.
  헤더는 이제 **DOM 에서 빼지 않고 접는다** — 슬롯이 렌더되지 않으면 `slotchange` 가 영영 오지
  않아 나중에 붙는 자식을 못 보기 때문이다.

### 계약 테스트

`tests/browser/lob-primitives.browser.test.ts` — **실제로 렌더해** 검증한다(23건).
`0` 이 `0` 으로 · 빈 값이 `—` 로 DOM 에 나오는가, 빈 슬롯 래퍼가 정말 접히는가,
좁은/넓은 컨테이너에서 열 수가 바뀌는가. ★`isBlank()` 단위 테스트는 **술어**를 증명할 뿐
컴포넌트를 증명하지 않는다 — 이 파일이 그 간격을 메운다.

`tests/lob-primitives.test.ts` — 색·크기 리터럴 0(예외는 헤어라인 `1px solid` 하나, 이유 명시) ·
`part` 노출 · `u-` 접두어 · export · **빈 값 대 0** · 빈 상태 두 variant 의 문구 분리.

### 요구 사항

`@iyulab/components` **1.21.0 이상**(타입 스케일 · 여백/반경 상단 축) — `dependencies` 상향.
⚠**폴백 리터럴은 아직 1.20.0 시트 값이다.** `tests/token-fallbacks.test.ts` 는 **설치된 시트**와
대조하므로, 1.21.0 을 설치하면 그 테스트가 빨개진다 — **회귀가 아니라 갱신 부채**다.
업그레이드 시 `node scripts/token-fallbacks.mjs` 로 다시 굽는다.
⚠**1.20.0 이하에서는 폴백 값으로 렌더된다** — 깨지지는 않지만 *"조용히 예전 모양"* 이 된다.
시트 부재 내성과 같은 기제다.

## [0.8.2] - 2026-08-03

### Fixed

- **`SidebarLayout` 토글 버튼에 테두리가 남던 문제** — 토글러는 `<u-button>` 을 variant 없이
  쓰고 있었고, `@iyulab/components` 의 기본값은 `solid` 이라 내부 버튼이
  `--btn-border-color: var(--btn-color)` 로 **자기 테두리를 그렸다.**

  ⚠**시트의 `.toggler { border: none }` 으로는 지워지지 않는다** — 그 규칙은 `<u-button>`
  **호스트**에만 닿고, 선을 그리는 것은 그 섀도 루트 안의 `<button>` 이다. 그래서 호스트를
  재면 `0px` 로 보이고(테스트도 그렇게 통과한다) 화면에는 선이 남는다.

  ⇒ 마크업에 `variant="ghost"` 를 명시해 컴포넌트가 스스로 투명하게 그리도록 했다
  (실측: 내부 버튼 테두리 `1px solid <주색>` → `1px solid transparent`).
  중복이 된 `.toggler` 의 `border`·`background` 선언은 걷어냈다. `color: inherit` 는
  헤더 색을 따르게 하려는 의도이므로 유지한다.

  주색을 진하게 잡은 소비자일수록 눈에 띄던 자리다 — 테두리가 그 주색으로 그려졌다.

## [0.8.1] - 2026-08-02

### Fixed

- **토큰 폴백 리터럴 7곳이 정본 시트와 어긋나 있던 문제** — `--u-txt-color-hover`(5곳) ·
  `--u-primary-color`(2곳). `@iyulab/components` 1.16.0 이 텍스트 용도를 `-strong` 으로
  라우팅하면서 값이 바뀌었다.

### Changed

- 셸 활성 메뉴 색이 주색을 따라 한 단 진해진다(`#1E88E5` → `#1976D2`, hover 파생
  `#1A74C3` → `#1564B3`). 업스트림의 AA 수정을 그대로 따르는 것이며 이 패키지의 결정이 아니다.

  ⚠**이 결함은 개발 환경에서 절대 드러나지 않는다.** 토큰 시트가 있으면 폴백은 아예
  평가되지 않는다 — 깨지는 곳은 시트를 로드하지 않은 소비자의 화면이고, 우리가 보지
  못하는 자리다. 모노레포 루트의 `npm run tokens:sync` 가 이제 정본 시트와 대조한다.

## [0.8.0] - 2026-08-01

### Added

- ★**셸을 브랜드 색으로 다시 칠할 수 있다** — 사이드바의 활성 메뉴 색이 파랑 프리미티브
  (`--u-blue-600`)에 하드와이어돼 있었다. 소비자가 브랜드를 다른 색으로 잡아도 **화면에서
  가장 눈에 띄는 좌측 메뉴만 파랑으로 남았고**, 이를 고치는 길이 둘 다 나빴다 — 팔레트를
  덮으면 *진짜 파랑*이 필요한 배지·차트까지 오염되고(팔레트는 이름이 곧 값의 약속이다),
  섀도 DOM 내부 CSS 를 뚫으면 구조 변경에 조용히 깨진다.

  이제 셸은 역할 토큰을 경유한다. **재브랜딩이 한 줄이다**:

  ```css
  :root { --u-primary-color: #7B1FA2; }
  ```

- **셸 표면 토큰을 소비자 계약으로 공개했다** — `--app-sidebar-{bg,fg,active-bg,active-fg,width,width-slim}`
  · `--app-header-{bg,fg}`. **전부 선택**이며 미지정 시 역할 토큰에서 파생되므로, 아무것도
  하지 않으면 브랜드를 따라오고 원하면 셸만 따로 조절한다. 문서: [docs/theme.md](docs/theme.md).

  활성 메뉴의 hover 는 **별도 토큰이 아니라 파생**(`color-mix(… 85%, black)`)이다 — 한쪽만
  덮은 소비자가 어긋난 색 쌍을 얻는 것이 이 계약이 막으려는 결함이기 때문이다.

- **브라우저 테스트 프로젝트** — 실제 렌더에서만 드러나는 것을 검증한다
  (`npm run test:browser`). `color-mix` 계산과 커스텀 프로퍼티 캐스케이드는 jsdom 이
  재현하지 못한다.

### Fixed

- **라우팅 실패 표시가 컴포넌트의 위험색 규약을 따르지 않던 문제 수정** — `u-progress-bar` 의
  API 에 없는 `error` 속성을 세우고 색을 자체 CSS 로 덮고 있었다. 컴포넌트가 제공하는
  `status="error"` 를 쓰도록 고쳤다 — 막대 색이 규약값으로 정정되고, 종전에는 정정되지 않던
  버퍼 색도 함께 따라온다.
- **진행 표시 트랙 색 지정이 오타로 동작하지 않던 문제 수정** — `--progres-bar-track-color`
  (`s` 누락)라 트랙이 투명해지지 않고 기본 회색으로 남아 있었다.
- **키보드 포커스 링이 테마를 따르지 않던 문제 수정** — 사이드바 그룹·버튼의 포커스 윤곽선이
  하드코딩된 색(`#6666ff`)이었다. 브랜드와 무관했고 다크 테마에서도 그대로였다.

### Changed

- ⚠**활성 메뉴 hover 배경이 미세하게 어두워진다** — 고정된 `--u-blue-700`(#1976D2) 대신
  활성 색에서 파생하므로 기본 팔레트에서 #1A74C3 이 된다. 소비자가 브랜드를 바꿔도 hover 가
  함께 따라오게 하려면 파생이어야 한다(고정 단은 따라오지 않는다).
- ⚠**사이드바 그룹의 강조 텍스트 색이 바뀐다** — 같은 파생식을 쓴다. 대비는 오히려
  올라간다(4.60:1 → 4.85:1, WCAG AA 통과 유지).
- **사이드바 본문 텍스트가 `--u-neutral-800` 에서 시맨틱 토큰 `--u-txt-color` 로 바뀌었다.**
  소비자의 텍스트 색 지정을 따르게 된다.

## [0.7.0] - 2026-08-01

### Fixed

- ★**토큰 시트를 로드하지 않으면 앱 셸이 깨지던 문제 수정** — 사이드바·레이아웃의 색 선언
  **34곳**이 `@iyulab/components` 의 시트 토큰을 폴백 없이 참조하고 있었다. 시트가 없으면
  `var(--u-*)` 가 무효가 되어 **그 선언이 통째로 버려지므로**, 메뉴 텍스트가 보이지 않고
  사이드바 배경이 투명해졌다. 앱 셸이라 화면 전체가 영향을 받는다.

  이제 각 참조가 기본 테마 값을 폴백으로 갖는다(`var(--u-txt-color, #212121)`).
  **시트를 로드하는 경우 시각 변화는 없다** — 폴백은 시트가 없을 때만 평가된다.
  리터럴이 업스트림 시트와 어긋나지 않도록 대조 테스트가 강제하며, 폴백은 손으로 쓰지 않고
  생성한다.

  ⚠**폰트(`--u-font-base`)는 예외**다 — 폴백을 배선하지 않았다. 시트가 없으면 브라우저 기본
  폰트로 대체되어 화면이 깨지지 않는다(색은 깨진다).

## [0.6.0] - 2026-07-03

### Added
- **`AppConfig.auth`** — 부팅 인증 게이트. 지정하면 앱 셸(레이아웃·라우터)을 만들기 전에 `me()` 로 세션을 판정하여, 인증 시 셸을 로드하고 미인증 시 `renderLogin` 으로 로그인 UI 를 띄운다. 로그인 성공 시 `onSuccess()` 를 호출하면 앱이 (재)로드되어 셸이 나타난다. `onAuthenticated(user)` 로 셸 구성 직전 훅(권한 set 등)을 제공한다.
  - 프레임워크는 인증 **오케스트레이션**(판정→분기→재로드)만 소유. 세션 조회/로그인 HTTP·사용자/권한 형태·세션-중 401 은 앱/`@iyulab/enterprise`(`createAuthClient`/`createODataService`)가 소유한다. 소비앱이 `app.load()` 앞단에 손으로 짜던 부팅 게이트를 표준화.
- **`app.user`** getter — 인증 게이트 사용 시 인증된 현재 사용자(미인증/미사용이면 `undefined`).
- **사이드바 네이티브 권한 메뉴 필터** — 모든 메뉴 항목(link/section/group/button/html)에 `requirePermission?`/`requireAnyPermission?` 지원(공통 `SidebarPermissionGuard`). `SidebarLayoutConfig.hasPermission` 판정 함수를 주면 만족하지 않는 항목을 숨기고, 항목이 모두 걸러진 section/group 은 통째로 숨긴다. 소비앱이 손으로 짜던 `filterMenu` 를 표준화. 순수 헬퍼 `filterSidebarItems(items, hasPermission)` 도 export.

### Notes
- `auth`/`hasPermission` 미지정 시 동작은 완전히 하위호환(게이트·필터 없이 기존대로 셸 로드).

## [0.5.0] - 2026-07-02

### Added
- `AppConfig.enter` — global route guard, forwarded to the underlying `@iyulab/router` `Router`. Previously `@iyulab/router` already supported this via `RouterConfig.enter`, but `App.load()` never passed it through, so the global guard path was unreachable from modern-app. Return a `string` to redirect, `false` to cancel (403), `true`/nothing to proceed. See [docs/routing.md#authentication--guards](./docs/routing.md#authentication--guards).
- `AppConfig.initialLoad` / `AppConfig.useIntercept` — forwarded to `Router` alongside `enter` (previously also unreachable; `initialLoad: false` is needed for guard unit tests that drive navigation explicitly).
- Vitest + happy-dom test infrastructure (`npm test`) — first automated test suite for this package, covering `AppConfig.enter` redirect/cancel behavior.

### Changed
- `package.json` `scripts`: `"test"` now runs `vitest run` (was `vite`, which only started the dev server). The old behavior is available as `"start"`.

## [0.4.0] - 2026-07-02

### Added
- `SidebarLayoutConfig.logo` now accepts an image (`{ src, alt?, href? }`) or a custom render function (`(state) => TemplateResult | HTMLElement | string`), in addition to the existing icon-name string. Logo click navigates to `/` by default, or to `href` when given on the image variant.

### Fixed
- `README.md`/`docs/`/`skills/` previously documented `logo` as accepting an image URL string (e.g. `'/assets/logo.svg'`), but the implementation only ever rendered it as a `u-icon` name — an image URL string silently failed to render an image. Docs now use the image variant (`{ src, alt }`) for that case.

## [0.3.7] - 2026-06-09

### Fixed
- `SidebarLayout`: main-content keyboard scroll shortcuts (Space/arrows/Home/End/PageUp/PageDown) were swallowing input inside editable elements (input/textarea/select/contenteditable/ARIA textbox) — now skipped via `composedPath()`-based detection

## [0.3.6] - 2026-05-21

### Added
- `SidebarLayout`: keyboard scroll support for `.main` content area (`tabindex="-1"` + `@keydown` handler) — WCAG 2.1 SC 2.1.1 accessibility fix, focus moves to `.main` on route change

## [0.3.5] - 2026-04-07

### Changed
- Updated dependencies: `@iyulab/components` ^1.0.1 → ^1.0.3, `@iyulab/router` ^0.7.4 → ^0.9.1

## [0.3.4] - 2026-04-01

### Added
- Progress bar fade-in/out with CSS transition tied to `route-begin` and `route-done` events
- Progress bar error state (red) on `route-error` with auto-dismiss
- `docs/` topic guides and `skills/modern-app/` agent skill package

### Changed
- Rewrote `README.md` with accurate API references and links to docs and skills

## [0.3.3] - 2026-04-01

### Fixed
- Fixed missing `u-` prefix in `customElement` registration for `SidebarButton`, `SidebarGroup`, `SidebarLink`, and `SidebarSection` — components were referenced as `u-sidebar-*` in templates but registered as `sidebar-*`, causing them not to render

## [0.3.2] - 2026-04-01

### Changed
- **Breaking:** Upgraded `@iyulab/components` from `^0.4.0` to `^1.0.0`:
  - `Notifier` → `Toast` API migration
  - `AlertType` → `AlertStatus`, `ScreenPosition` → `ToastPosition` type renames
  - `IconRegistry` import path: `utilities/IconRegistry.js` → `utilities/icons.js`
  - Component import style: `.component.js` → side-effect import (e.g. `UIcon.js`, `UButton.js`)
- Removed `static dependencies` pattern — switched to `@customElement` decorator with side-effect imports
- Simplified Toast API: each notification method now calls `Toast.notice()` etc. directly; removed private `notify()` from `App` class
- Updated dependencies: `i18next` ^25.8.13 → ^25.10.10, `vite` ^7.3.1 → ^8.0.3, `@types/node` ^25.3.2 → ^25.5.0

### Fixed
- Changed `updated()` → `willUpdate()` in `SidebarLayout` to resolve update-in-update anti-pattern
- Switched `SidebarLayout` icon library from inline `sidebar-app` to `bootstrap`; removed inline SVG registration

## [0.3.1] - 2026-03-05

### Changed
- **Breaking:** Replaced `<u-outlet>` inside `SidebarLayout` with `<slot>`; moved `<u-outlet>` to Light DOM in `App` to allow external CSS during React routing
- Migrated base class of all components from `BaseElement` to `UElement`
- `SidebarLinkConfig.type` changed from optional to required
- Corrected import path casing for `Theme.js`, `Notifier.js`, etc.
- Updated dependencies: `@iyulab/components` ^0.2.0 → ^0.4.0, `@iyulab/router` ^0.6.2 → ^0.7.2, `i18next` ^25.8.0 → ^25.8.13, `@types/node` ^25.0.9 → ^25.3.2

### Fixed
- Removed duplicate `color` property in `SidebarButton.styles.ts`
- Cleaned up unused callback parameters in `repeat` directive

## [0.3.0] - 2026-01-21

### Added
- Mobile layout support with new states (`mobile`, `mobile-open`) and dedicated mobile header
- Route context tracking and active link highlighting
- `ScreenObserver` class replacing MobX observables for responsive behavior
- `title` and `iconBasepath` properties in app configuration

### Changed
- **Breaking:** `localization` config option renamed to `i18n`
- **Breaking:** `layout.menu` renamed to `layout.main`
- **Breaking:** `logo` type changed to string (icon name)
- Type definitions moved from `AppTypes.ts` to their respective modules
- Improved color scheme, typography, transition animations, layout spacing, and event handling

### Removed
- Removed `SidebarLogo` component — logo now rendered via `u-icon`
- Removed `observables.ts` (replaced by `ScreenObserver`)
- Removed `AppTypes.ts`

## [0.2.5] - 2026-01-06

### Changed
- Updated `@iyulab/components` to v0.1.11

## [0.2.4] - 2025-12-19

### Fixed
- Fixed case-sensitive import paths

## [0.2.3] - 2025-12-19

### Added
- `root` option in `AppConfig` to set the application root element

### Changed
- Updated `@iyulab/components` to v0.1.10

## [0.2.2] - 2025-11-17

### Added
- `fallback` config option in `AppConfig`

### Changed
- Improved `route-progress` handling in layout component

## [0.2.1] - 2025-11-13

### Changed
- `progress` property changed from a value to a function on the `app` instance
- `locales` option renamed to `localization` in `AppConfig`

### Fixed
- Fixed component and sidebar style issues

### Removed
- Removed `theme` setter property from `app` instance

## [0.2.0] - 2025-11-12

### Added
- Initial release