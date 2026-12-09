# u-attention-list

**Tag:** `u-attention-list`

One line per thing that could not move on by itself and is waiting on a person — an urgency rail,
what it is and why, how many, and the action that goes to it. The "needs a person" block of a work
home: late orders, things due in three days, records that do not reconcile. Built by hand, the tag,
text, number and button land in different columns on every screen; this element fixes the line.

```html
<u-attention-list label="Needs a person" .items=${[
  { title: 'Late', description: 'Past the promised date — oldest 39 days', count: 14, tone: 'negative', href: '/orders?view=late', action: 'Open' },
  { title: 'Due in 3 days', description: 'Ship today or it is late', count: 8, tone: 'warning', href: '/orders?view=soon', action: 'Open' },
  { title: 'Quantity mismatch', count: 31, tone: 'info', href: '/shipments/check', action: 'Reconcile' },
  { title: 'Partner requests', description: 'Nothing new', count: 0 },
]}></u-attention-list>
```

The lines share one grid, so the counts and the action buttons stand in the same columns whatever
the length of each action's name. An action is a `u-button` link to `href`; the app router follows
it like any in-app link. A line whose `count` is `0` stays — "nothing waiting" is a fact — but its
rail goes neutral, its text steps back, and it has no action.

⚠ **Colour is never the only carrier.** The rail's colour repeats what `title` says ("Late",
"Due in 3 days"); write the urgency into the title.

## Properties

| Property | Type | Default | Reflect | Description |
|----------|------|---------|---------|-------------|
| `items` | `AttentionItem[]` | `[]` | | The lines, most urgent first. Property only |
| `label` | `string` | `''` | | Accessible name of the list |
| `selectable` | `boolean` | `false` | ✓ | Each line becomes one button (no action button; the `remark` and a chevron end the line). The chosen line is handled in a detail beside the list. One Tab stop; `↑` `↓` `Home` `End` move the selection. The chosen line stands on a tinted surface with an accent edge |
| `selected` | `number` | `-1` | | Index of the chosen line |
| `stackBelow` | `number` | | | `breakdown` only. Below this width of the element (px) a line stacks: the text beside the count, the share bar under it, the action under that. Attribute: `stack-below` |
| `appearance` | `'rail'\|'breakdown'\|'lead'` | `'rail'` | ✓ | `breakdown` reads a total in parts: the count first, a bar of its shares, the text, the action — no rail. `lead` puts the count first in the urgency colour, no rail — a list read by its numbers |

### `AttentionItem`

| Field | Type | Description |
|-------|------|-------------|
| `title` | `string` | What it is ("Late") |
| `description` | `string` | Why, or the rule ("Past the promised date — oldest 39 days") |
| `count` | `number` | How many. Formatted for the active locale. `0` makes the line idle |
| `tone` | `'negative'\|'warning'\|'info'\|'neutral'` | `negative` already wrong (late) · `warning` about to be · `info` to check · `neutral` for reference |
| `href` | `string` | Where the action goes |
| `action` | `string` | The action's name ("Open", "Reconcile"); with `href`, draws a link button. Without `href` it is done in place: pressing it fires `item-action` |
| `shares` | `AttentionShare[]` | The count in parts `{ count, tone?, label? }` — in `breakdown`, a bar whose pieces are sized by their counts, with the labelled parts written under it |
| `sharesNote` | `string` | The caption under the share bar. Defaults to the labelled shares with their counts; set it for the case with none ("Nothing urgent") |
| `remark` | `string` | Text at the end of a line that has no action ("Waiting") |
| `trend` | `number[]` | A short series drawn as small bars over the `remark`, in the line's urgency colour and scaled to the largest value. Decoration — the `remark` says what it means |
| `busy` | `boolean` | The in-place action is running — its button shows progress and does not fire again |

## Events

| Event | Detail | Description |
|-------|--------|-------------|
| `item-action` | `{ index, item }` | An action without `href` was pressed |
| `item-select` | `{ index, item }` | A different line was chosen (`selectable`) |

## CSS custom properties

| Property | Default | Description |
|----------|---------|-------------|
| `--attention-mix-width` | `7.5rem` | Width of the share bar column (`breakdown`) |

## CSS parts

| Part | Description |
|------|-------------|
| `base` | The list (`<ul>`) |
| `item` | One line |
| `rail` | The urgency rail |
| `title` | What it is |
| `description` | Why |
| `count` | How many |
| `action` | The action button (`u-button`) |
| `mix` | The share bar (`breakdown`) |
| `remark` | The text at the end of a line without an action |
| `trend` | The small bars over the remark |
