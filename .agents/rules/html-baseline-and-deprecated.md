---
trigger: model_decision
description: Apply when auditing HTML for deprecated or outdated tags/patterns, verifying November 2026 browser Baseline support status, or deciding whether an HTML feature needs progressive enhancement fallbacks.
---

# Semantic HTML: Nov 2026 Baseline Matrix, Deprecated Tags & What to Ship

**Verified:** 27 Nov 2026 against Web Platform Status (`webstatus.dev`), MDN, web.dev, WHATWG HTML Living Standard, HTML-AAM, and Safari 27.2 stable / 27.3 Beta release notes (16 Nov 2026). Reference stable engines: Chrome 158/159, Firefox 161, Safari 27.2.

- **✅ Widely available:** 30+ months in all core engines.
- **🆕 Newly available:** Current stable Chrome, Edge, Firefox, and Safari.
- **🟡 Limited:** Missing in an engine or held back by blocking bugs—feature-detect or wrap in `@supports` and keep a fallback.
- **⚗️ Experimental:** Flag or preview only.

## What to Ship Today (Decision Matrix)

| Feature | Decision |
| :--- | :--- |
| `popover` (`auto`/`manual`), Declarative Shadow DOM, `iframe loading="lazy"`, `<search>`, `inert`, `importmap`, `<math>`, `<dialog>`, `<form method="dialog">`, `command`/`commandfor`, `<details name>`, same-document View Transitions, CSS Anchor Positioning, `:open`, Scoped Custom Element Registries, Trusted Types | **Ship directly.** ✅ or 🆕. |
| `field-sizing: content` | **Ship (🆕).** Keep an `@supports` fallback. |
| `sizes="auto"` | **Ship with fallback (`sizes="auto, 100vw"`).** 🟡 until `WebKit Bug 324661` fix (resolved upstream 28 Oct 2026) ships to stable. |
| `popover="hint"`, `dialog closedby`, `interestfor` | **Enhancement (🟡).** Fall back to `popover="auto"`, or to `Esc`-only / JS backdrop-click dismissal. |
| `hidden="until-found"` | **Enhancement (🟡, Chrome/Firefox only; Safari missing).** Provide a disclosure (`<details>`) fallback if reveal-on-search is critical. |
| Customizable `<select>` | **Enhancement (🟡)** behind `@supports (appearance: base-select)`. Native `<select>` is the fallback. |
| Cross-document View Transitions | **Enhancement (🟡, Chrome 126+, Safari 18.2+; Firefox missing).** Navigation works normally without it. |
| HTML Sanitizer API (`setHTML()`), `<meta name="text-scale">`, `viewport` `interactive-widget` | **Progressive enhancement (🟡).** Feature-detect `setHTML()` with a sanitizer fallback (e.g., DOMPurify). |
| Speculation Rules, `<geolocation>`, `<usermedia>`, `focusgroup`, `<video>`/`<audio>` `loading="lazy"` | **Chromium enhancement (🟡 / ⚗️).** Provide `rel="prefetch"`, standard eager media, or JS API fallbacks. |
| `<model>`, `<img controls>`, `<input type="checkbox" switch>` | **Safari-only (🟡).** Always provide an `<img>`/`poster` fallback or standard checkbox styling. |

## Deprecated, Removed & Outdated Tags

| Tag | Replace With |
| :--- | :--- |
| `<center>`, `<font>`, `<big>`, `<basefont>` | CSS: `text-align`, `margin: auto`, `font-family`, `font-size`, `color` |
| `<tt>` | `<code>`, `<kbd>`, or `<samp>` |
| `<strike>` | `<s>` or `<del>` |
| `<acronym>` | `<abbr>` |
| `<dir>` | `<ul>` |
| `<marquee>`, `<blink>` | CSS animation (respect `prefers-reduced-motion`) |
| `<frame>`, `<frameset>`, `<noframes>` | `<iframe>` or app routing |
| `<applet>` | `<object>` or Web APIs |
| `<isindex>` | `<input type="search">` |
| `<rb>` | Obsolete—use `<ruby>` and `<rt>` directly. |
| `<keygen>`, `<menuitem>`, `<fencedframe>` | Removed / deprecated. Use Web Crypto API (for `<keygen>`); no replacement for `<menuitem>`; `<fencedframe>` deprecated and removed from Chrome (M156–157, late 2026). |

- Presentational attributes (`align`, `bgcolor`, `border` on `<img>`, `cellpadding`, `cellspacing`, `hspace`, `vspace`, `width`/`height` on most elements) are replaced by CSS. **`width` and `height` remain correct on `<img>`, `<video>`, `<canvas>`, and `<iframe>`.**

## Outdated Techniques -> Modern Replacements

| Outdated Technique | Use Instead |
| :--- | :--- |
| `<meta name="view-transition">` | `@view-transition` CSS at-rule |
| `<link rel="prerender">` | Speculation Rules (Chromium), or `rel="prefetch"` |
| `<div>` with `role="button"`, `dialog`, or `search` | `<button>`, `<dialog>`, `<search>` |
| Popper, Floating UI, or Tippy for simple tooltips | `popover` plus CSS Anchor Positioning |
| Hand-wired `aria-expanded` dropdown buttons | `command` and `commandfor` |
| JS auto-resize `<textarea>` | `field-sizing: content` behind `@supports` |
| Select2 or React Select just for styling | Customizable `<select>` as progressive enhancement |
| JS roving tabindex for toolbars/tabs | `focusgroup` attribute (with JS fallback) |
| `innerHTML` with untrusted HTML strings | `Element.setHTML()` / HTML Sanitizer API (🟡) + Trusted Types (🆕) |
| `unload` or `beforeunload` to save state | `pagehide`, `visibilitychange` |

## Key Nov 2026 Status Gotchas & Verification Notes

- `popover` / `popover="auto"` / `popover="manual"` are ✅ Widely available (Oct 2026); `popover="hint"` is 🟡 (Firefox 149, Chrome/Edge 133, Safari 27.3 Beta 16 Nov 2026).
- `contenteditable="plaintext-only"` (Mar 2025, ✅ expected Sep 2027) and `scrollend` (Dec 2025, ✅ expected Jun 2028) are 🆕 Newly available, not yet ✅ Widely available.
- `beforetoggle` fires on `popover` (✅) and `<dialog>` (🆕), **never** on `<details>`.
- `beforematch` is 🆕 (2025), but `hidden="until-found"` remains 🟡 (unsupported in Safari / iOS Safari).
- Only `popover` and `autofocus` are global attributes; `popovertarget`, `command`, `commandfor`, and `interestfor` are element-specific.
- Feature-detect Speculation Rules via `HTMLScriptElement.supports('speculationrules')` (use `link.relList.supports('prefetch')` only for the `<link rel="prefetch">` fallback).
- Items carried forward without a fresh Nov 2026 spec check: `iframe credentialless` cross-engine status, ARIA 1.3 draft roles (`suggestion`, `comment`, `mark`), and the exact 4-second cross-document View Transition timeout. Before relying on any single feature in production, verify on `webstatus.dev`.
