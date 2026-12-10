# u-page-header

**Tag:** `u-page-header`

The same skeleton at the top of every LOB screen: optional back link, an eyebrow (menu group or
breadcrumb), title, a one-line description, a status slot, and an actions slot.

Hand-rolling this per screen is where a product stops looking like one product — title sizes
drift, action alignment goes slightly off, and the narrow-viewport rule gets forgotten on the
screens nobody opens.

```html
<u-page-header eyebrow="Sales" title="Order G-2026-I-0629" subtitle="Received 2026-02-24" back="/orders">
  <span slot="status"><u-tag color="success">Confirmed</u-tag></span>
  <span slot="actions"><u-button>Edit</u-button></span>
</u-page-header>
```

## Slots

| Name | Description |
|------|-------------|
| `eyebrow` | Replaces the `eyebrow` text — e.g. breadcrumb links |
| `status` | Badge or tag beside the title |
| `actions` | Buttons on the trailing edge |

## Properties

| Property | Type | Default | Reflect | Description |
|----------|------|---------|---------|-------------|
| `title` | `string` | `''` | | Page title |
| `subtitle` | `string` | — | | One-line description under the title — what the screen is for. Body size, weak color |
| `eyebrow` | `string` | — | | Small line above the title — the menu group or parent path. Overline step; the `eyebrow` slot replaces it |
| `back` | `string` | — | | Back-link href; renders a back affordance before the title |
| `backLabel` | `string` | `''` | | Back-link text (`back-label`). Empty falls back to the locale registry, then English |
| `locale` | `string` | `''` | | Locale tag override for built-in strings |
| `loading` | `boolean` | `false` | ✓ | The page is still fetching: the title and the subtitle are placeholder bars of the same height, the status is hidden, the heading is marked busy. The eyebrow and the actions stay |

## CSS Parts

| Part | Description |
|------|-------------|
| `base` | The header's box — layout and the space under it are drawn here rather than on the host |
| `back` | Back link |
| `heading` | Eyebrow + title + subtitle wrapper |
| `eyebrow` | Eyebrow row (hidden when empty) |
| `title` · `subtitle` | Text elements |
| `subtitle-toggle` | Button that opens the rest of a folded subtitle — there only when text is cut |
| `status` · `actions` | Slot wrappers |

The host only takes its place in the layout. Padding, borders and spacing live on `base` inside the shadow root, so a document-wide reset such as Tailwind's preflight (`* { padding: 0; border: 0 }`) cannot strip them — document rules beat `:host` rules whatever their specificity. Restyle the box with `::part(base)`.

## CSS Custom Properties

| Property | Description |
|----------|-------------|
| `--u-text-display-size` / `-weight` / `-leading` / `-tracking` | Title typography |
| `--u-txt-color` | Title color |
| `--u-text-body-size` / `-weight` / `-leading` | Subtitle typography |
| `--u-text-overline-size` / `-weight` / `-leading` / `-tracking` | Eyebrow typography |
| `--u-txt-color-weak` | Subtitle and eyebrow color |
| `--u-link-txt-color` | Back-link color |
| `--app-page-header-gap` | Space below the header (default `--u-space-2xl`, 24px). Set it to `0` when the header sits in a column that already spaces its children with `gap` — margin and gap add up |
| `--app-page-header-subtitle-measure` | Longest line of the subtitle, e.g. `72ch` (default: the header's width). The loading bar stays inside it too |
| `--page-header-fold` | Own width below which the actions drop under the title and align to the start — `640px`. Give the narrowest width at which your title and actions still share a row (a header with one short action: about `300px`); above it the title shrinks and the actions stay, so too small a value squeezes the title |
| `--u-text-label-size` / `-weight` | Back-link typography |
| `--u-space-2xl` | Host bottom margin |
| `--u-space-md` | Row gap (heading vs. actions) |
| `--u-space-sm` | Title-row and actions internal gap |
| `--u-space-2xs` | Eyebrow-to-title and title-to-subtitle spacing |
| `--u-space-3xs` | Back-arrow-to-label spacing |

⚠ Built-in strings default to **English**, with Korean built in — choose the language with
`Locale.set()` of `@iyulab/components`. Register others with `modernAppLocale.register(lang, { back: … })`.
