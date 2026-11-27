---
trigger: model_decision
description: Apply when building or auditing <form>, <input>, <textarea>, <select>, <button>, <fieldset>/<legend>, <label>, <output>/<meter>/<progress>, or <geolocation>/<usermedia> controls.
---

# Semantic HTML: Forms, Inputs & Controls

## Mandatory Form Rules

- Every input must have an associated `<label>` (never rely on `placeholder` alone).
- Group related radios and checkboxes with `<fieldset>` and `<legend>`.
- Set appropriate `autocomplete` tokens (including `one-time-code` and `username webauthn`).
- Always set `type="button"` on non-submit `<button>` elements inside a `<form>` (`<button>` defaults to `type="submit"` inside forms).
- Give `<form>` an accessible name (`aria-label`, `aria-labelledby`, or `title`) when it should be exposed as a `form` landmark; do **not** add `role="form"` to `<form>`.

## `<form>` Attributes

| Attribute | Meaning |
| :--- | :--- |
| `action` | Submission URL. Omit when JS handles submission or when using `method="dialog"`. |
| `method` | `GET` (appends to URL), `POST` (sensitive or large data), or `dialog` (✅ closes an enclosing `<dialog>` on submit and sets `dialog.returnValue` from the clicked submit button's `value` with zero JS). |
| `enctype` | Must be `multipart/form-data` when the form includes file inputs. |
| `target` | Where the response renders. |
| `autocomplete` | `on` or `off` for the whole form. |
| `novalidate` | Skip built-in constraint validation (when using custom validation). |

## `<input>` Attributes

| Attribute | Meaning |
| :--- | :--- |
| `type` | Control type. Defaults to `text`. |
| `name` | Key sent on submit. Without it the field is not submitted. |
| `id` | Must match the `<label>`'s `for`. |
| `value`, `placeholder` | Default value; hint text (never a substitute for a label). |
| `required`, `disabled`, `readonly` | Must be filled; not submitted and not focusable (`disabled`); submitted but not editable (`readonly`). |
| `autofocus` | Global attribute. At most one active element per page or open `<dialog>`. |
| `autocomplete` | `email`, `new-password`, `current-password`, plus `one-time-code` (✅ SMS code autofill) and `webauthn` appended to another token, e.g. `username webauthn` (✅ conditional-UI passkeys). |
| `min`, `max`, `step`, `minlength`, `maxlength`, `pattern` | Native validation constraints. |
| `multiple`, `accept`, `capture` | Several emails/files; file-type filter; front or rear camera on mobile. |
| `list` | Links to a `<datalist>` for suggestions. |
| `inputmode`, `enterkeyhint` | Virtual keyboard layout; Enter key label. |
| `form` | Associate the input with a `<form>` by `id` from outside it. |

## `<input>` Types

| Type | Notes |
| :--- | :--- |
| `text`, `search`, `password` | Single-line text; search may show a clear button; password is masked. |
| `email`, `url`, `tel`, `number` | Format-validated (`email`, `url`); phone keypad (`tel`); numeric with `min`, `max`, `step` (`number`). |
| `date`, `time`, `datetime-local`, `month`, `week` | Native pickers. `datetime-local` has no time zone. |
| `color`, `range` | Colour picker (`#rrggbb`); slider. |
| `checkbox`, `radio` | Radios in a group share a `name`. |
| `checkbox` with `switch` | 🟡 Native toggle switch. Safari only—provide standard checkbox styling fallback. |
| `file` | Add `multiple` and `accept`. |
| `hidden` | Submitted silently (CSRF tokens, IDs). |
| `submit`, `reset`, `button`, `image` | Buttons. Avoid `reset`. |

## Other Form & Capability Elements

| Element | Notes |
| :--- | :--- |
| `<label for>` | Clicking it focuses the control. Every input needs one. |
| `<textarea>` | Add `field-sizing: content` (🆕 Jun 2026) to auto-grow without JS; keep an `@supports` fallback. `rows` and `cols` are ignored once set. |
| `<select>` | Add `multiple` or `size`. A bare `<hr>` between `<option>`s draws a separator (✅). |
| `<optgroup>`, `<option>` | Group label; selectable items. |
| `<datalist>` | Suggestions for an `<input>` with `list`. |
| `<fieldset>`, `<legend>` | Group related controls under a caption. |
| `<button>` | `type="submit"`, `reset`, or `button`. **Defaults to `type="submit"` inside `<form>`**—always set `type="button"` for non-submit controls. Also hosts `command`/`commandfor`, `popovertarget`, and `interestfor`. |
| `<output>`, `<meter>`, `<progress>` | Computed result; gauge in a known range; task progress (omit `value` for indeterminate). |
| `<geolocation>` | 🟡 Browser-mediated declarative location button (Chrome/Edge 144+). Fires `location` event with `.position` on user click; provide a JS `navigator.geolocation` fallback. |
| `<usermedia>` | 🟡 Browser-mediated declarative camera/microphone permission button (Chrome 2026). Fires `stream` event delivering a `MediaStream`; provide a `navigator.mediaDevices.getUserMedia()` fallback. |

- Submit buttons can override the form per click via `formaction`, `formmethod`, `formenctype`, `formtarget`, and `formnovalidate` (useful for "Save draft" or `formmethod="dialog"`).

## Customizable `<select>` (🟡 Progressive Enhancement)

```html
<select>
  <button><selectedcontent></selectedcontent></button>
  <option value="a">🍎 Apple</option>
  <option value="b">🍌 Banana</option>
</select>
```

```css
@supports (appearance: base-select) {
  select,
  select::picker(select) {
    appearance: base-select;
  }
}
```

- **Status:** Chrome/Edge 135+ and Safari 27.0 (with new default UA styles); Firefox behind a flag. Leave the native `<select>` as the working fallback.
- **Parts:** `::picker(select)`, `::picker-icon`, `::checkmark`, `<selectedcontent>`, and rich HTML inside `<option>`.
- **Behavior:** The picker stays inside the browser pane, and `<select>` no longer auto-sizes to its longest option. Keyboard, screen-reader, and form submission behavior stay native.
