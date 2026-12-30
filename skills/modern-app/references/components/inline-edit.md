# u-inline-edit

**Tag:** `u-inline-edit`

One line of a settings or master-data page: what it is, its value, and a note. The value reads as text and becomes an editor
when it is pressed. Use it where a person reads dozens of values and changes two or three — a customer's terms, an
account's settings. For a form that is filled in from top to bottom, use ordinary fields; for values nobody edits here,
`u-info-field`.

```html
<u-inline-edit label="Payment terms" value="45 days" was="30 days"
  @edit-commit=${(e) => this.keep('terms', e.target.querySelector('input').value)}
  @edit-revert=${() => this.drop('terms')}>
  <input slot="editor" inputmode="numeric" value="45">
  <span slot="meta">Jun 2, 2025</span>
</u-inline-edit>
```

The element holds no value of its own. On `edit-commit`, read your editor — it is still in place — and set `value`. Until the
page is saved, give the saved value as `was`: the line then shows it struck through beside the new one, with Revert in place of
the note. Take `was` off when the page is saved, when `edit-revert` fires, and when the person types the saved value again.

**Opening and settling.** Pressing the value (or `Enter` on it) opens the editor, focuses its first field and selects the text.
`Enter` settles, and so does leaving the line by Tab or a press elsewhere — before the thing pressed reacts, so a Save button
sees the value. `Escape` gives up. After `Enter`, `Escape` and Revert, focus is on the value. `Enter` does not settle while an
input method is composing, in a `<textarea>`, or on a button. An editor that is done once something is picked — a select, a date —
calls `commit()` in its `change`. Call `commit()` on the open line, too, in the page's own Save shortcut.

**The editor** is anything you put in the `editor` slot: a native input, `u-input`, `u-select`, a group of toggles. Leave it there
always, or render it when `edit-start` fires. A field with no name of its own gets the line's `label` as its accessible name.

## Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `label` | `string` | `''` | What the value is of |
| `value` | `string` | `''` | The value as text |
| `placeholder` | `string` | `'—'` | Drawn faintly when the value is empty ("Not set") |
| `was` | `string` | — | The saved value of a line that has been changed. An empty string means it had none |
| `invalid` | `string` | `''` | Why the value cannot be used. Stands under the value, open or closed |
| `readonly` | `boolean` | `false` | The value is text, not a button |
| `editing` | `boolean` | `false` | The editor is open |

## Methods

| Method | Description |
|--------|-------------|
| `edit()` | Opens the editor (fires `edit-start`) |
| `commit()` | Settles the open editor (fires `edit-commit`) |
| `cancel()` | Gives up (fires `edit-cancel`) |
| `focus(options?)` | Focuses the value, or the editor while it is open |

## Events

| Event | Description |
|-------|-------------|
| `edit-start` | About to open. `preventDefault()` keeps it closed |
| `edit-commit` | Settled. `preventDefault()` keeps the editor open |
| `edit-cancel` | Given up |
| `edit-revert` | Revert was pressed |

## Slots

| Slot | Description |
|------|-------------|
| *(default)* | The value as more than text — a badge, a person. Wins over `value` |
| `editor` | What stands in the value's place while editing |
| `meta` | The note at the end of the line: when it was last changed, "Default" |

## CSS custom properties

| Property | Default | Description |
|----------|---------|-------------|
| `--inline-edit-label-width` | `8.5rem` | Width of the label column |
| `--inline-edit-padding-inline` | `--u-space-lg` | Inline padding of the line |

In a container narrower than 26rem the value stands under the label, and it is drawn with a border there and on touch
screens, where there is no hover to say that it can be pressed.

## CSS parts

| Part | Description |
|------|-------------|
| `base` | The line |
| `label` | The label |
| `value` | The value (`<button>`; `<span>` when `readonly`) |
| `was` | The value it had |
| `editor` | The place of the editor |
| `meta` | The place of the note |
| `revert` | Revert (`u-button`) |
| `invalid` | Why the value cannot be used |
