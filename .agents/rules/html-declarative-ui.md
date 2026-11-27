---
trigger: model_decision
description: Apply when implementing modals (<dialog>), popovers/tooltips (popover), Invoker Commands (command/commandfor), interestfor, :open, or CSS Anchor Positioning.
---

# Semantic HTML: Declarative UI (`popover`, Invoker Commands, `<dialog>`, Anchors)

## `popover`

| Value or Attribute | Status & Behavior |
| :--- | :--- |
| `popover` or `popover="auto"` | ✅ Widely available since Oct 2026 (Baseline Apr 2024). Global attribute. Top layer, light-dismiss, closes other auto popovers. |
| `popover="manual"` | ✅ Widely available since Oct 2026. Closed only by script or an invoker. Several can stay open (e.g. toasts). |
| `popover="hint"` | 🟡 For tooltips: dismisses other hints but not auto popovers. Chrome/Edge 133, Firefox 149, Safari 27.3 Beta (16 Nov 2026, awaiting stable). Fall back to `popover="auto"`. |
| `popovertarget`, `popovertargetaction` | Original declarative invoker (`<button>` and button-type `<input>` only—not global). Still valid. |
| `::backdrop`, `:popover-open` | Styling hooks. |

## Invoker Commands (`command` and `commandfor`) 🆕

Baseline Newly available since 12 Dec 2025 (Widely expected 12 Jun 2028). **`<button>` elements only** (not global). `commandfor` is the target `id`; `command` is the action.

| `command` | Effect |
| :--- | :--- |
| `show-modal`, `close`, `request-close` | On a `<dialog>`. |
| `toggle-popover`, `show-popover`, `hide-popover` | On a popover. |
| `--custom-name` (starts with `--`) | Fires a `command` event on the target for a custom handler. |

```html
<button type="button" commandfor="confirm" command="show-modal">Delete</button>
<dialog id="confirm" closedby="any">
  <form method="dialog">
    <p>Are you sure?</p>
    <button value="cancel" autofocus>Cancel</button>
    <button value="delete">Delete</button>
  </form>
</dialog>

<button type="button" commandfor="menu" command="toggle-popover">Menu</button>
<div id="menu" popover>…</div>
```

- For popover invokers, the browser exposes an implicit expanded state in the accessibility tree (without mutating a visible `aria-expanded` DOM attribute) and manages focus.
- Modal `<dialog>` invokers (`show-modal`) do **not** expose an expanded state.
- If a `<button>` carries both `commandfor` and `popovertarget`, `commandfor` wins.
- Built-in commands target `<dialog>` and `popover` only—not `<details>`.

## `<dialog>`

| Feature | Status & Behavior |
| :--- | :--- |
| `showModal()`, `show()` | ✅ Modal (focus trap, inert page, top layer) or non-modal. |
| `<form method="dialog">` | ✅ Submits and closes the enclosing `<dialog>` without JS, setting `dialog.returnValue` to the clicked submit button's `value`. |
| `close()`, `requestClose()` | `requestClose()` fires a cancelable `cancel` event first (🆕 since 27 May 2025). |
| `closedby="any"`, `"closerequest"`, `"none"` | 🟡 Who may dismiss it. Chrome/Edge 134, Firefox 141; **Safari missing** (feature-detect `'closedBy' in HTMLDialogElement.prototype` and provide a backdrop-click fallback or rely on `Esc` dismissal). Does not apply to `<dialog popover>`—use `popover="auto"` or `"manual"` there. |

## `interestfor` 🟡

Chromium-only (Chrome/Edge 142+, Oct 2025). Hover, long-press, or keyboard-focus reveal for a `popover="hint"` element. Works on `<button>`, `<a>`, `<area>`, and SVG `<a>` (not global). Delay is tuned with CSS `interest-delay` properties; fires cancelable `interest` and `loseinterest` events on the target and exposes `:interest-source` / `:interest-target` pseudo-classes. Treat strictly as progressive enhancement.

```html
<button type="button" interestfor="tip">Info</button>
<div id="tip" popover="hint">Extra detail.</div>
```

## `:open` Pseudo-Class 🆕

One Baseline 2026 pseudo-class for the open state of `<details>`, `<dialog>`, and native pickers of `<select>` and date/color inputs:

```css
dialog:open,
details:open {
}
```

## CSS Anchor Positioning 🆕 (since Jan 2026, Firefox 147)

```css
.trigger {
  anchor-name: --a;
}
.tip {
  position: absolute;
  position-anchor: --a;
  position-area: top span-right;
  position-try-fallbacks: flip-block;
}
```

- **Safari 27.0 changes:** Anchors follow transformed anchors; the `position-anchor` default is now `normal` (`none` opts out); `anchors-valid` and `anchors-visible` are renamed `anchor-valid` and `anchor-visible` (old keywords still accepted for now).
- A popover invoker already creates an implicit anchor relationship, so you often need no `anchor-name` at all.
- The HTML `anchor` attribute is non-standard—use the CSS properties.
