# u-stage-flow

**Tag:** `u-stage-flow`

How many records sit at each step of a fixed process, as bars on one scale — the first row of a
screen where work moves through stages in order (orders, work orders, approvals). Laying the stages
out as separate KPI tiles loses two things: the **order** between them and their **relative size**,
so finding the stuck stage means comparing numbers one by one. This element shows both as shape:
each bar is that stage's share of the largest stage, and a flow mark sits between stages.

`u-steps` is "how far has *this* record got". `u-stage-flow` is "how many records wait at each stage".

```html
<u-stage-flow label="Order flow" unit="orders" numbered .items=${[
  { label: 'Received', count: 403, description: '$626k', href: '/orders?stage=0' },
  { label: 'Proof sent', count: 0, description: 'none waiting', href: '/orders?stage=1' },
  { label: 'Billing', count: 669, description: '$187k', tone: 'negative', note: '2.1× usual', href: '/orders?stage=5' },
  { label: 'Paid', count: 399, description: '$433k' },
]}></u-stage-flow>
```

A stage with `href` is a single link — its name is the label, count, description and note — and the
app router follows it like any other in-app link. A stage without `href` is plain content.

⚠ **Colour is never the only carrier.** When you tone a stage, say why in `note` ("bottleneck",
"2.1× usual"); the note is drawn as a pale pill in the tone's strong colour and is part of the link's name. A stage
with a count of 0 shows its count fainter, so an empty stage reads as empty before its number is read.

Narrow containers wrap the stages onto more rows; each stage keeps at least
`--stage-flow-min-width`.

## Properties

| Property | Type | Default | Reflect | Description |
|----------|------|---------|---------|-------------|
| `items` | `StageFlowItem[]` | `[]` | | The stages, in flow order. Property only |
| `unit` | `string` | `''` | | Unit after each count (e.g. `'orders'`, `'건'`) |
| `label` | `string` | `''` | | Accessible name of the list (e.g. `'Order flow'`) |
| `numbered` | `boolean` | `false` | ✓ | Puts a sequence number (01, 02 …) before each label — when the order itself is information. The number is not part of the accessible name |
| `max` | `number` | — | | Value the bars are scaled against; unset uses the largest stage. Set it to put several flows on one scale |
| `appearance` | `'bars'\|'cells'` | `'bars'` | ✓ | `cells` gives each stage a cell — name, count, supporting line, picture, slot — with a rule between cells; the selected one stands on a raised ground with a top rule (a side rule when the cells are rows) |
| `descriptionPlacement` | `'below'\|'beside'` | `'below'` | ✓ | In `cells`: `beside` sets the supporting line next to the count, so the cell is one line shorter (attribute `description-placement`) |
| `per` | `number` | `1` | | Records one mark stands for, in stages drawn as a pile (`groups`) |
| `selectable` | `boolean` | `false` | ✓ | Stages are selected in place: each is a pressed-state button (`href` is not used), one tab stop, moved with the arrow keys, Home and End |
| `selected` | `number` | — | | Index of the selected stage |
| `stackBelow` | `number` | — | | In `cells`: below this element width (px) the cells become rows — name and supporting line on the left, count on the right, the pile across underneath. The up and down keys then move the selection too (attribute `stack-below`) |

### `StageFlowItem`

| Field | Type | Description |
|-------|------|-------------|
| `label` | `string` | Stage name |
| `count` | `number` | Records at this stage — sets the bar height. Formatted for the active locale |
| `description` | `string` | Supporting line under the count (the amount tied up at the stage) |
| `href` | `string` | Where the stage leads — makes the whole stage a link |
| `tone` | `'neutral'\|'warning'\|'negative'` | `warning` for a stage starting to back up, `negative` for a blocked one. Colours the bar, baseline, count and note |
| `note` | `string` | Why the stage is toned — a pill under the stage, read with it |
| `noteTone` | `'neutral'\|'warning'\|'negative'` | Tone of the pill alone; unset follows `tone`. Use it to mark a stage without colouring its count |
| `remark` | `string` | A short aside ("+58 since yesterday") — at the end of the name line in `cells`, under the pill in `bars` |
| `remarkTone` | `'neutral'\|'warning'\|'negative'` | Tone of the remark; `neutral` is the fainter text colour |
| `groups` | `StageFlowGroup[]` | The count split into groups `{ count, tone?, label?, hollow? }` — draws a pile of marks (`u-unit-chart`, one mark per `per` records, each group in its tone) in place of the bar. The pile is read as the total and each labelled group |

## Selecting a stage

With `selectable` the flow is the index of something beside it — the reasons a stage is backed up, the list of what waits there. Listen for `stage-change` (`detail: { index, item }`) and set `selected`; the element also sets it when a stage is pressed or reached with the arrow keys.

```html
<u-stage-flow selectable appearance="cells" label="Order flow" .items=${stages} .selected=${at}
  @stage-change=${(e) => (at = e.detail.index)}>
  <span slot="stage-4">6.4 days here · usually 2</span>
</u-stage-flow>
```

## Slots

| Slot | Description |
|------|-------------|
| `stage-N` | Content at the end of stage N (from 0) — a remark that belongs to that stage. When `cells` are rows it stands beside the stage's second line, above the pile. Nothing that is pressed: with `selectable` it sits inside the stage's button |

## Events

| Event | Detail | Description |
|-------|--------|-------------|
| `stage-change` | `{ index, item }` | Another stage was selected (`selectable`) |

## CSS custom properties

| Property | Default | Description |
|----------|---------|-------------|
| `--stage-flow-bar-height` | `6.5rem` | Height of the bar well. `0px` (with the unit) folds the picture and its margins away in `cells`; the pile keeps its accessible name |
| `--stage-flow-min-width` | `7rem` | Narrowest a stage gets before the stages wrap |

## CSS parts

| Part | Description |
|------|-------------|
| `base` | The stage list (`<ol>`) |
| `stage` | One stage — a `<button>` when `selectable`, an `<a>` when it has `href`, otherwise a `<div>` |
| `count` | The count |
| `bar` | The relative-size bar |
| `pile` | The pile of marks of a stage with `groups` (a `u-unit-chart`) |
| `label` | The stage name, with its number |
| `description` | The supporting line |
| `note` | The pill that says why a stage is toned |
| `remark` | The short aside of a stage |
