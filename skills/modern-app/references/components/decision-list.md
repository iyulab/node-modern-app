# u-decision-list

**Tag:** `u-decision-list`

Questions only a person can settle, one line per cause, answered in the line. Rows an import could not read, deposits
that match nothing, records that overlap: the same cause takes the same answer, so group by cause and ask once. The
selected line opens with the reason and its answers; a settled line folds to how it was settled, with Undo.

For a list that *goes to* work waiting elsewhere, use `u-attention-list`.

```html
<u-decision-list label="Things to decide" .selected=${this.at} .items=${[
  { title: 'We have no department called “HR”', description: 'The closest one here is People.', measure: '9 rows',
    options: [{ label: 'Use People for all 9', note: 'remembered for the next file' }, { label: 'Leave these rows out' }] },
  { title: 'These dates can be read two ways', measure: '6 rows', settled: 'Read with the day first' },
]}
  @item-select=${(e) => { this.at = e.detail.index; }}
  @item-choose=${(e) => this.settle(e.detail.index, e.detail.option)}
  @item-undo=${(e) => this.reopen(e.detail.index)}></u-decision-list>
```

The element holds no answers. On `item-choose`, set `settled` on that item and point `selected` at the next open one;
on `item-undo`, take `settled` off. Put the answer you recommend first, and say in `description` what it rests on.

**Keyboard.** The list is one Tab stop per line's title: `↑` `↓` `Home` `End` move the selection, `1`–`9` pick an answer of the
selected line while focus is anywhere in the list. An answer's button is gone once it is chosen; focus moves to the
selected line. When `selected` changes from outside, the line is scrolled into view.

## Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `items` | `DecisionItem[]` | `[]` | The questions. Property only |
| `label` | `string` | `''` | Accessible name of the list |
| `selected` | `number` | `-1` | Index of the selected line |

### `DecisionItem`

| Field | Type | Description |
|-------|------|-------------|
| `title` | `string` | What is in the way |
| `description` | `string` | Why, and what the recommended answer rests on. Not drawn once settled |
| `measure` | `string` | How much hangs on it ("9 rows"), at the end of the title |
| `options` | `DecisionOption[]` | The answers `{ label, note? }`, the recommended one first. Drawn in the selected line only; `note` says what the answer leads to |
| `settled` | `string` | How it was settled ("HR is now People"). The line folds to this |
| `final` | `boolean` | It can no longer be undone — no Undo |
| `action` | `string` | An action of the line's own ("See the 9 rows"); pressing it fires `item-action` |

## Events

| Event | Detail | Description |
|-------|--------|-------------|
| `item-select` | `{ index, item }` | A different line was selected |
| `item-choose` | `{ index, item, option }` | An answer was chosen; `option` is its index |
| `item-undo` | `{ index, item }` | A settled line is to be opened again |
| `item-action` | `{ index, item }` | The line's own action was pressed |

## CSS custom properties

| Property | Default | Description |
|----------|---------|-------------|
| `--decision-padding-inline` | `--u-space-lg` | Inline padding of a line |
| `--decision-selected-bg` | the hover surface | Surface of the selected line |

## CSS parts

| Part | Description |
|------|-------------|
| `base` | The list (`<ul>`) |
| `item` | One line |
| `title` | What is in the way |
| `measure` | How much hangs on it |
| `description` | Why |
| `options` | The answers |
| `option` | One answer (`<button>`) |
| `settled` | How it was settled |
| `action` | The line's own action (`u-button`) |
