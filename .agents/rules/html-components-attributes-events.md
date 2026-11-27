---
trigger: model_decision
description: Apply when working with Web Components, Declarative Shadow DOM, Scoped Custom Element Registries, safe HTML parsing (setHTML/Trusted Types), HTML global attributes, or DOM event listeners.
---

# Semantic HTML: Web Components, Safe HTML, Global Attributes & Events

## Declarative Shadow DOM & Scoped Custom Element Registries

- **Declarative Shadow DOM (✅ Widely available since Aug 2026, Baseline Feb 2024):** A `<template>` with `shadowrootmode` lets the parser attach a shadow root so server-rendered components are encapsulated before any JS runs.
- **Scoped Custom Element Registries (🆕 since 27 Oct 2026 — Firefox 159 joined Chrome 146 & Safari 26):** `new CustomElementRegistry()` lets shadow roots register isolated tag names without global collisions.

```html
<user-card>
  <template shadowrootmode="open">
    <style>
      p {
        color: var(--accent);
      }
    </style>
    <p>Jane Smith, Lead Engineer</p>
  </template>
</user-card>
```

| Attribute | Meaning |
| :--- | :--- |
| `shadowrootmode="open"` or `"closed"` | Required. Same as `attachShadow` mode. |
| `shadowrootclonable` | Cloning the host clones the shadow root. |
| `shadowrootdelegatesfocus` | Focusing the host focuses its first focusable inner element. |
| `shadowrootserializable` | Include the shadow root when serializing (`getHTML()`). |
| `shadowrootslotassignment` | 🟡 `named` or `manual` slot assignment. New in Safari 27. |

## Safe HTML Parsing: Sanitizer API 🟡 & Trusted Types 🆕

- **HTML Sanitizer API (`Element.setHTML()`, `Document.parseHTML()`, `new Sanitizer()`):** 🟡 Native, XSS-safe replacement for `innerHTML` (with `setHTMLUnsafe()` when explicitly opting out of default sanitization); actively updated in Firefox (Oct 2026). Feature-detect `setHTML()` and fall back to a sanitizer (e.g., DOMPurify) where unavailable.
- **Trusted Types:** 🆕 (since 24 Feb 2026, Firefox 148). CSP-enforced guard against DOM XSS sinks.

## Global Attributes

| Attribute | Notes |
| :--- | :--- |
| `id`, `class`, `style`, `title` | Unique `id`; CSS/JS hook; inline `style` sparingly (avoid under strict CSP); `title` is an advisory tooltip, **not** a substitute for `aria-label`. |
| `lang`, `dir` | Language override; `ltr`, `rtl`, or `auto` (good for user-submitted text). |
| `tabindex` | `0` natural order; `-1` script-focusable only; avoid positive values. |
| `autofocus` | ✅ Global attribute. Works on any focusable element; moves initial focus on load or when opening a `<dialog>` or `popover`. At most one active element per page or open `<dialog>`. |
| `hidden`, `hidden="until-found"` | `until-found` keeps content findable by find-in-page and text fragments and reveals it on match, firing `beforematch`. 🟡 Chrome and Firefox only (still absent in Safari / iOS Safari as of Nov 2026); prefer `<details>` when cross-browser reveal is critical. |
| `inert` | ✅ Subtree becomes non-interactive, unfocusable, and hidden from the accessibility tree. |
| `popover` | ✅ Global attribute (`auto`, `manual`, or 🟡 `hint`). Note: invoker attributes (`popovertarget`, `command`, `commandfor`, `interestfor`) are element-specific, **not** global. |
| `focusgroup` | 🟡 Declarative arrow-key navigation (roving tabindex) for toolbars, tabs, menus, and lists (`focusgroup="toolbar wrap"`). Chrome/Edge 150+; Firefox/Safari missing—provide JS fallback. |
| `data-*` | Custom data, read via `element.dataset`. |
| `contenteditable` | `true`, `false`, or `plaintext-only` (🆕 since Mar 2025, Firefox 136; Widely expected Sep 2027). |
| `draggable`, `spellcheck`, `translate`, `accesskey` | Drag and drop; spell check; translation hint; keyboard shortcut (use cautiously). |
| `autocapitalize`, `enterkeyhint`, `inputmode` | Virtual-keyboard hints. Work on any editable element. |
| `is`, `nonce` | Customized built-in element; CSP nonce. |
| `part`, `exportparts`, `slot` | Web Component styling and slotting hooks. |
| `writingsuggestions`, `autocorrect` | 🟡 Not Baseline. |

## DOM Events

Prefer `addEventListener` over inline `on*` attributes: inline handlers cannot be removed cleanly and break strict CSP setups.

| Event | Notes |
| :--- | :--- |
| `click`, `dblclick`, `contextmenu` | Pointer actions. |
| `pointerdown`, `pointermove`, `pointerup` | ✅ Unified mouse, touch, and pen input. Prefer over separate mouse/touch listeners. |
| `mouseenter`, `mouseleave` | Do not bubble. `mouseover` and `mouseout` do. |
| `keydown`, `keyup` | `keypress` is deprecated. |
| `focus`, `blur` / `focusin`, `focusout` | `focusin`/`focusout` bubble; use them for delegation. |
| `beforeinput` | ✅ Before text changes; cancelable. Not fired on `<select>`. |
| `input`, `change` | Live value change; committed value. |
| `submit`, `reset` | Form events. |
| `scroll`, `scrollend` | `scrollend` is 🆕 (since Dec 2025, Safari 26.2; Widely expected Jun 2028) for post-scroll work. |
| `cancel`, `close` | ✅ `<dialog>` dismissal events (`cancel` is cancelable and fired by `Esc`, light-dismiss, or `requestClose()`; `close` fires after closing). |
| `toggle` | Fires on `<details>` (✅), `popover` (✅), and `<dialog>` (🆕). |
| `beforetoggle` | Fires before state changes on `popover` (✅ Oct 2026) and `<dialog>` (🆕 2025); useful for animations. **Does not fire on `<details>`.** |
| `beforematch` | 🆕 (2025, Safari 26.2+). Fires before revealing a `hidden="until-found"` element, though `hidden="until-found"` itself remains 🟡 (unsupported in Safari). |
| `command` | 🆕 Fired on the target for custom invoker commands (`--*`). |
| `interest`, `loseinterest` | 🟡 Cancelable events fired on the target of `interestfor` (Chromium-only). |
| `location` | 🟡 Fired on `<geolocation>` when user grants/updates location. |
| `stream` | 🟡 Fired on `<usermedia>` when user grants camera/microphone access. |
| `pageswap`, `pagereveal` | 🟡 Cross-document View Transitions. |
| `pagehide`, `visibilitychange` | Use these—**not** `unload` or `beforeunload`—to save state. |
| `contextlost`, `contextrestored` | Canvas rendering context lost and restored. |
| `play`, `pause`, `ended`, `timeupdate`, `canplay`, `volumechange` | Media playback events. |
