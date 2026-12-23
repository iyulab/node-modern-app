# u-master-detail-layout

**Tag:** `u-master-detail-layout`

A responsive master›detail split-pane shell. Modeled on Vaadin's `MasterDetailLayout`, with a
deliberately smaller surface — no draggable splitter (`masterSize` is a fixed prop, not a v1
feature).

The default slot is the master area. `slot="detail"` is the detail area, and it **appears when
filled and disappears when emptied** — the same contract as Vaadin's. Selection state (what to
show in the detail pane) is not this component's job — it's a shell, not a design decision.
Swap the `detail` slot's content when the selection changes:

```html
<u-master-detail-layout>
  <u-rich-table @selection-change=${e => (detail = renderRecord(e.detail.selectedRows[0]))}>
    …
  </u-rich-table>
  <div slot="detail">${detail}</div>
</u-master-detail-layout>
```

While nothing is in the `detail` slot the master takes the whole width — a fixed master with an
empty two-thirds beside it reads as a broken page. To keep the detail place visible with a «pick a
record» message instead, put it in `slot="detail-placeholder"`; it shows while `detail` is empty
and steps aside once it is filled (not in overlay mode, where it would cover the master).

## A wide list with a side panel

`masterSize` fixes the master — the mail / settings shape (narrow list, wide detail). For the
opposite — a wide table with a record summary beside it — set `detail-size`: the detail takes that
width and the master fills the rest. With the detail empty the table takes everything.

```html
<u-master-detail-layout detail-size="24rem">
  <u-rich-table …></u-rich-table>
  <aside slot="detail">…selected record…</aside>
</u-master-detail-layout>
```

## An edit or registration panel docked before the list

With the app sidebar on the left, a form that opens from the list belongs beside the sidebar while the list's identifying columns stay in view. Set `detail-placement="start"` (default `end`): the detail pane stands before the list, appears when it is filled and goes away when it is emptied. The value is logical — a right-to-left page mirrors it. This is the layout for a form that stays beside the list; for a form you open, work in and close with the page behind it, use `u-side-panel`, which overlays.

```html
<u-master-detail-layout detail-placement="start" detail-size="34rem">
  <u-rich-table …></u-rich-table>
  <form slot="detail">…edit fields…</form>
</u-master-detail-layout>
```

On a narrow container (self width, not viewport — see below) the detail pane switches to a
full overlay above the master pane, with a small close button that fires `detail-close`.
Clearing the detail slot yourself (in response to the event) is what actually dismisses it —
the component does not own the detail content, so it does not clear it for you.

## Header, body, footer

The detail pane has three layers. `slot="detail-header"` and `slot="detail-footer"` stay put; `slot="detail"` is the
body and scrolls alone. An empty header or footer takes no room. With a short record the footer stands at the bottom
of the pane, not under the record — where the pane has a height to fill.

```html
<u-master-detail-layout detail-size="25rem" detail-label="Order preview">
  <flex-table …></flex-table>
  <header slot="detail-header">…title…</header>
  <div slot="detail">…facts, notes…</div>
  <u-action-bar slot="detail-footer">…the one action…</u-action-bar>
</u-master-detail-layout>
```

`detail-label` names the pane: the three layers are read as one complementary region with that name.

## A different container when narrow

The built-in narrow layout covers the list. When a screen wants something else there — a bottom sheet for a preview
that is opened by a tap — read the mode from the layout and fill the `detail` slots only when wide:

```ts
html`<u-master-detail-layout @overlay-change=${(e) => { this.narrow = e.detail.overlay; }}>
  …list…
  ${this.narrow ? nothing : html`<div slot="detail">…</div>`}
</u-master-detail-layout>
${this.narrow ? html`<u-drawer placement="bottom" closable .open=${this.sheet}>…</u-drawer>` : nothing}`
```

`overlay-change` fires when the layout crosses `overlayBreakpoint` (also on the first measurement, when that is
narrow); the `overlay` property holds the current state. One signal — the same self width the layout itself uses — so
the two containers never disagree.

## Why `ResizeObserver`, not `@container`

Every other primitive in this package (`u-page-header`, `u-group-box`, `u-action-bar`) folds at
a **fixed** self-width breakpoint via CSS `@container`. This component's breakpoint
(`overlayBreakpoint`) is a per-instance **prop** instead, because two panels sharing a screen
need more room than either alone — the right threshold depends on what the consumer puts in
each pane. CSS container-query conditions cannot read a runtime custom property, so honoring a
configurable breakpoint means measuring the host's own width in JavaScript and reflecting an
`overlay` attribute — same self-width philosophy, different mechanism, for a fixed reason.

## Sizing

This is a shell, not a sized box: `:host` is `height: 100%`, so **the parent decides its height**.
Inside a page shell that is already constrained (an `app.load()` layout, a grid or flex row with a
height) there is nothing to do.

Put it in a container with no height of its own and `height: 100%` has nothing to resolve against,
so the panes fall back to their content's height rather than the available space. That renders
fine — it simply is not the full-height split pane you asked for, and the independent per-pane
scrolling (`overflow: auto` on `master` and on the detail body) only means something once the height is
constrained.

```css
.page { height: 100%; }   /* or any constrained height on the parent */
```

A long list usually does the opposite on purpose — the page scrolls, and the layout is as tall as
the list. The detail pane is built for that too: it sticks to the top of the scroll container it
sits in, so a record picked far down the list is shown beside it, in view. Its height is capped at
what that container shows (a longer record scrolls inside the pane), and below it there is nothing
but the list. Beside a list shorter than the record the layout grows with the record, also when the
record loads later. In overlay mode the covering pane follows the same cap: as tall as the list or
the record, whichever is longer, up to the visible height.

With a height from the parent the pane fills it, as before. If a sticky bar sits at the top of the
scroll container, move the pane below it:

```css
u-master-detail-layout::part(detail) { top: 3rem; }  /* the cap leaves room for the offset */
```

## Printing

On print media the panes follow what was on screen. Side by side, both panes print and grow
with their content once the page shell releases its height (`u-sidebar-layout` does on print).
In overlay mode, a filled detail prints in full, in flow, instead of the covered master, and the
close button is not printed; with the detail empty, the master prints. The overlay state is the
one measured on screen when printing starts.

When a single pane is showing (overlay mode, or no detail), the layout prints as ordinary block
flow rather than a flex row with scrolling panes. Both of those create an independent formatting
context, which would keep the bottom margin of the pane's last block inside the layout and make
the layout that much taller — enough, when content ends just short of a page boundary, to print
a trailing page holding nothing but the margin. In block flow the margin collapses past the layout
and is truncated at the page break. Side by side, the two panes are flex items and each keeps its
own margin; that is inherent to printing two columns.

## Slots

| Name | Description |
|------|-------------|
| *(default)* | Master area |
| `detail` | Detail body — present ⇒ the pane is shown, empty ⇒ hidden (the master then takes the whole width). Scrolls alone |
| `detail-header` | Stays at the top of the detail pane |
| `detail-footer` | Stays at the bottom of the detail pane — the action row |
| `detail-placeholder` | Shown in the detail place while `detail` is empty — side by side only |

## Properties

| Property | Type | Default | Reflect | Description |
|----------|------|---------|---------|-------------|
| `masterSize` | `string` | `'22rem'` | | Fixed width of the master pane, a CSS length (`master-size`) |
| `detailSize` | `string \| undefined` | `undefined` | ✓ | Fixed width of the detail pane (`detail-size`) — the master then fills the rest and `masterSize` is not used |
| `detailPlacement` | `'start' \| 'end'` | `'end'` | ✓ | Side the detail pane stands on (`detail-placement`) — `start` docks it before the list; logical, so a right-to-left page mirrors it. The narrow-width overlay covers the list from either side |
| `detailFit` | `'content' \| 'master'` | `'content'` | ✓ | Height of the detail pane (`detail-fit`) — `content`: as tall as what it holds, ending where the visible area ends — also while the layout still starts below a page header; `master`: never taller than the list — a long record scrolls in the body and the footer stands at the list's bottom edge, so the pane's action is in view whenever the list is. `--detail-min-height` (default `20rem`) is the floor in both: beside a very short list, and when the layout starts close to the bottom of the visible area |
| `overlayBreakpoint` | `number` | `760` | | Below this self width in px, detail becomes a full overlay (`overlay-breakpoint`) |
| `detailLabel` | `string` | `''` | | Accessible name of the detail pane (`detail-label`) — with it the pane is a named complementary region |
| `overlay` | `(read-only)` | | | `true` below `overlayBreakpoint` — the same value as the host's `overlay` attribute |
| `locale` | `string` | `''` | | Language tag for the close button's accessible label |

## Events

| Event | Detail | Cancelable | Description |
|-------|--------|------------|--------------|
| `detail-close` | — | No | Overlay-mode close button clicked. Clear the `detail` slot's content in response — the component does not do this for you |
| `overlay-change` | `{ overlay: boolean }` | No | The layout crossed `overlayBreakpoint` |

## Custom States

| State | Description |
|-------|-------------|
| `:state(detail)` | Present while the `detail` slot has content |

```css
u-master-detail-layout:state(detail)::part(master) { border-inline-end: 0; }
```

## CSS Parts

| Part | Description |
|------|-------------|
| `master` | Master pane |
| `divider` | Hairline between panes — hidden when there's no detail, or in overlay mode |
| `detail` | Detail pane — the sticky box that holds the three layers; it does not scroll |
| `detail-header` | Header layer |
| `detail-body` | Body layer — the scroller |
| `detail-footer` | Footer layer |
| `detail-close` | Overlay-mode close button — hidden outside overlay mode |

## CSS Custom Properties

| Property | Description |
|----------|-------------|
| `--u-border-color-weak` | Divider color |
| `--u-panel-bg-color` | Detail pane background in overlay mode |
| `--u-shadow-lg` | Detail pane shadow in overlay mode |
| `--u-space-sm` | Close-button offset from the overlay edge |

⚠ The master pane's fixed width comes from the `masterSize` property (a CSS length, applied as
an inline style), not a custom property.
