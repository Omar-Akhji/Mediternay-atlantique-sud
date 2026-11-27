# The Complete HTML Cheat Sheet — November 2026 Edition

Revised 27 Nov 2026. Statuses checked against Web Platform Status (web-features), MDN, web.dev,
WHATWG HTML Living Standard, HTML-AAM, and WebKit's Safari 27.2 stable / 27.3 Beta release notes (16
Nov 2026). Reference stable engines: Chrome 158/159, Firefox 161, Safari 27.2.

**Legend:** ✅ Widely available (30+ months in all core engines) · 🆕 Newly available (current
stable Chrome, Edge, Firefox, Safari) · 🟡 Limited (missing in an engine or held back by blocking
bugs: feature-detect or use `@supports` and keep a fallback) · ⚗️ Experimental (flag or preview
only)

## 0. What changed through November 2026

### Corrections & updates

| #   | Earlier edition said                                                                             | Correct as of 27 Nov 2026                                                                                                                                                                                                                                                                                                                                    |
| --- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | `popover` / `popover="auto"` marked 🆕                                                           | Upgraded to ✅ Widely available since Oct 2026 (30 months after Apr 2024 Baseline).                                                                                                                                                                                                                                                                          |
| 2   | `popover="hint"`: Safari 27.3 Beta (3 Nov 2026)                                                  | Firefox 149 shipped it (24 Mar 2026). Safari 27.3 Beta official release notes (16 Nov 2026, after 3 Nov dev betas) confirm support; still awaiting stable release beyond Safari 27.2. Remains 🟡.                                                                                                                                                            |
| 3   | `sizes="auto"` held back by Safari 27 SVG bug                                                    | Still 🟡 on Web Platform Status due to `WebKit Bug 324661` (SVG distortion with `object-fit`), though WebKit resolved the bug upstream on 28 Oct 2026. Keep `sizes="auto, 100vw"` until the fix ships to stable.                                                                                                                                             |
| 4   | `contenteditable="plaintext-only"` and `scrollend` marked ✅                                     | Both are 🆕 Newly available under the 30-month rule: `plaintext-only` since Mar 2025 (✅ expected Sep 2027) and `scrollend` since Dec 2025 (✅ expected Jun 2028).                                                                                                                                                                                           |
| 5   | `beforetoggle` marked ✅ for `details`, `dialog`, and `popover`                                  | `beforetoggle` does **not** fire on `<details>` (only `popover` ✅ Oct 2026 and `<dialog>` 🆕 2025).                                                                                                                                                                                                                                                         |
| 6   | ARIA `form` landmark has "No element"; `<header>`/`<footer>` must be direct children of `<body>` | `<form>` implicitly exposes `role="form"` when given an accessible name. `<header>`/`<footer>` map to `banner`/`contentinfo` whenever not nested inside `<article>`, `<aside>`, `<main>`, `<nav>`, or `<section>` (wrapper `<div>`s do not break them).                                                                                                      |
| 7   | `popovertarget`, `command`, `commandfor`, `interestfor` listed as global attributes              | Only `popover` is a global attribute; invoker attributes belong to specific interactive elements. Moved `autofocus` into Global attributes as well.                                                                                                                                                                                                          |
| 8   | Invoker Commands "set `aria-expanded`"                                                           | Popover invokers expose an implicit expanded state in the accessibility tree (without mutating a visible `aria-expanded` DOM attribute); this does not apply to modal `<dialog>` (`show-modal`).                                                                                                                                                             |
| 9   | Speculation Rules feature-detected with `relList.supports`                                       | Feature-detect Speculation Rules with `HTMLScriptElement.supports('speculationrules')`; use `link.relList.supports('prefetch')` only for the `<link rel="prefetch">` fallback.                                                                                                                                                                               |
| 10  | `beforematch` listed as 🆕 with no `hidden="until-found"` caveat                                 | `beforematch` is 🆕 (2025), but `hidden="until-found"` remains 🟡 (still absent in Safari / iOS Safari).                                                                                                                                                                                                                                                     |
| 11  | `@`, `✓`, `✗` listed as numeric-only entities                                                    | `&commat;` (`@`), `&check;` / `&checkmark;` (`✓`), and `&cross;` (`✗`) are valid HTML5 named references. Only `&#10004;` (`✔`) and `&#8239;` (narrow no-break space) are numeric-only.                                                                                                                                                                       |
| 12  | Cross-document View Transitions: "script navigations do not trigger it"                          | Same-origin MPA script navigations (e.g. `location.href`) _can_ trigger them; cross-origin navigations, form POSTs, and SPA `history.pushState` updates do not. Chrome 126+, Safari 18.2+; Firefox missing (🟡).                                                                                                                                             |
| 13  | `type="importmap"` ordering and features                                                         | Multiple import maps now merge (Chrome 133+, Safari 18.4+) and support an `"integrity"` key for module SRI, but each map must still appear before any `<script type="module">` that imports a specifier it defines.                                                                                                                                          |
| 14  | `<fencedframe>` deprecated in 2026                                                               | Deprecated and removed from Chrome (M156–157, late 2026).                                                                                                                                                                                                                                                                                                    |
| 15  | Missing late-2026 & core HTML items                                                              | Added Scoped Custom Element Registries (🆕), HTML Sanitizer API (🟡), `<usermedia>` (🟡), `<meta name="text-scale">` (🟡), `viewport` `interactive-widget` (🟡), `<form method="dialog">` (✅), `<script type="application/ld+json">`, `<button>` default `submit` caveat, and pointer/dialog events. Removed non-HTML CSS orphans (`@scope`, `:heading()`). |

### New or re-statused in 2026

| Feature                                             | Status | Detail                                                                                              |
| --------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------- |
| `popover` (`auto` and `manual`)                     | ✅     | Widely available since Oct 2026 (Baseline Apr 2024).                                                |
| Declarative Shadow DOM                              | ✅     | Widely available since Aug 2026 (Baseline Feb 2024).                                                |
| `iframe loading="lazy"`                             | ✅     | Widely available since Jun 2026 (Baseline Dec 2023).                                                |
| `<math>` (MathML Core)                              | ✅     | Native mathematical notation without JS libraries.                                                  |
| Scoped Custom Element Registries                    | 🆕     | Since 27 Oct 2026 (Firefox 159 joined Chrome 146 and Safari 26).                                    |
| `field-sizing: content`                             | 🆕     | Since Jun 2026 (Chrome 123, Safari 26.2, Firefox 152).                                              |
| Trusted Types                                       | 🆕     | Since 24 Feb 2026 (Firefox 148).                                                                    |
| CSS Anchor Positioning                              | 🆕     | Since Jan 2026 (Firefox 147).                                                                       |
| `:open` pseudo-class                                | 🆕     | Baseline 2026 addition.                                                                             |
| Invoker Commands (`command`, `commandfor`)          | 🆕     | Since 12 Dec 2025 (Widely expected 12 Jun 2028).                                                    |
| Same-document View Transitions                      | 🆕     | Since 14 Oct 2025 (Firefox 144).                                                                    |
| Customizable `<select>` (`appearance: base-select`) | 🟡     | Chrome/Edge 135+, Safari 27.0. Firefox behind a flag.                                               |
| `img sizes="auto"` (lazy images only)               | 🟡     | Chrome, Firefox, Safari 27.0 (Baseline held for `WebKit Bug 324661`, fixed upstream 28 Oct 2026).   |
| `popover="hint"`                                    | 🟡     | Chrome/Edge 133, Firefox 149, Safari 27.3 Beta (16 Nov 2026).                                       |
| `dialog closedby`                                   | 🟡     | Chrome/Edge 134, Firefox 141. Safari missing.                                                       |
| `interestfor`                                       | 🟡     | Chromium-only (Chrome/Edge 142+, Oct 2025).                                                         |
| `<geolocation>` / `<usermedia>` elements            | 🟡     | Chrome/Edge 144+ (`<geolocation>`) and 2026 Chrome (`<usermedia>`). Declarative permission buttons. |
| `focusgroup` global attribute                       | 🟡     | Chrome/Edge 150+. Built-in arrow-key roving tabindex navigation.                                    |
| HTML Sanitizer API (`setHTML()`, `parseHTML()`)     | 🟡     | Native XSS-safe HTML parsing; actively updated in Firefox (Oct 2026).                               |
| `<meta name="text-scale" content="scale">`          | 🟡     | 2026 opt-in to OS/mobile user font-size scaling.                                                    |
| `viewport` `interactive-widget`                     | 🟡     | Controls virtual-keyboard viewport resizing; landed in Safari 27.3 Beta (16 Nov 2026).              |
| Cross-document View Transitions                     | 🟡     | Chrome 126+, Safari 18.2+; Firefox missing.                                                         |
| `<model>` / `<img controls>`                        | 🟡     | Safari 27 (iOS, iPadOS, macOS; visionOS earlier).                                                   |
| `shadowrootslotassignment`                          | 🟡     | New in Safari 27.                                                                                   |
| Speculation Rules                                   | ⚗️     | Chromium-only. Firefox has a positive position on the prefetch half.                                |

## 1. Document structure and boilerplate

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta
      name="viewport"
      content="width=device-width, initial-scale=1"
    />
    <meta
      name="color-scheme"
      content="light dark"
    />
    <title>Page Title — Site Name</title>
    <meta
      name="description"
      content="A clear, concise description."
    />
    <link
      rel="stylesheet"
      href="styles.css"
    />
  </head>
  <body>
    <header>…</header>
    <main>…</main>
    <footer>…</footer>
    <script
      src="app.js"
      defer
    ></script>
  </body>
</html>
```

- `DOCTYPE` must be first. `lang` on `<html>` is required for accessibility and SEO.
- `charset` must appear within the first 1024 bytes; put it and `viewport` first in `<head>`.
- `<title>` is mandatory; keep it under about 60 characters.
- `color-scheme` makes native controls and scrollbars follow light/dark with no extra CSS.
- Use `<search>` (✅) instead of `<div class="search">`: it carries the search landmark role
  implicitly.

## 2. Head

| Tag           | Purpose                                                                                                                        |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `<meta>`      | Metadata: `charset`, `viewport`, `description`, `robots`, `theme-color`, `color-scheme`, `text-scale`.                         |
| `<link>`      | External resources: stylesheets, icons, preloads, canonical URL.                                                               |
| `<style>`     | Embedded CSS. Prefer external files for caching.                                                                               |
| `<script>`    | Embedded/external JS, import maps, speculation rules, or JSON-LD data blocks. Use `defer`, `async`, or `type="module"` for JS. |
| `<noscript>`  | Fallback when scripting is off.                                                                                                |
| `<base href>` | Base for every relative URL, including bare `#fragment` links. One per document.                                               |
| `<template>`  | Inert fragment, cloned by JS. Basis of Web Components and Declarative Shadow DOM.                                              |

### `<script>` attributes

| Attribute                    | Meaning                                                                                                                                                                                                                                                               |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src`                        | External file.                                                                                                                                                                                                                                                        |
| `defer`                      | Parallel download, runs after parsing, keeps order. Default choice.                                                                                                                                                                                                   |
| `async`                      | Parallel download, runs as soon as ready, no order. For independent scripts like analytics.                                                                                                                                                                           |
| `type="module"`              | ES module. Deferred automatically.                                                                                                                                                                                                                                    |
| `type="importmap"`           | ✅ (Widely available since Sep 2025). Maps bare specifiers to URLs. Multiple import maps merge (Chrome 133+, Safari 18.4+) and support an `"integrity"` key for module SRI, but each map must still appear before any module script importing a specifier it defines. |
| `type="application/ld+json"` | ✅ Inert data block for Schema.org structured data (SEO). Not executed as JS.                                                                                                                                                                                         |
| `type="speculationrules"`    | ⚗️ Chromium-only. See section 15.                                                                                                                                                                                                                                     |
| `crossorigin`, `integrity`   | CORS and Subresource Integrity hash (`sha384-…`). Integrity needs CORS for cross-origin files.                                                                                                                                                                        |
| `fetchpriority`              | `high`, `low`, or `auto`. 🆕 (Newly available since 29 Oct 2024; Widely expected Apr 2027).                                                                                                                                                                           |
| `blocking="render"`          | 🟡 Blocks rendering until the script runs (Chrome/Edge 105+, Safari 18.2+; Firefox not yet shipped). Measure Core Web Vitals first.                                                                                                                                   |
| `nomodule`                   | Only for browsers without module support.                                                                                                                                                                                                                             |
| `nonce`                      | CSP nonce.                                                                                                                                                                                                                                                            |

### `<link>` `rel` values

| `rel`                                  | Purpose                                                                                                             |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `stylesheet`                           | CSS file.                                                                                                           |
| `preload`                              | Fetch a known-needed resource early. Needs `as=`. For a responsive image also set `imagesrcset` and `imagesizes`.   |
| `prefetch`                             | Low-priority fetch for a likely next navigation.                                                                    |
| `preconnect`                           | DNS + TCP + TLS to a third-party origin now.                                                                        |
| `dns-prefetch`                         | DNS only. Lighter than `preconnect`.                                                                                |
| `modulepreload`                        | Preload an ES module and its dependencies.                                                                          |
| `expect`                               | 🟡 Hold first render until a selector-matched element exists (Chrome/Edge 124+, Safari 18.2+; Firefox unsupported). |
| `icon`, `apple-touch-icon`, `manifest` | Favicon, iOS home-screen icon, PWA manifest.                                                                        |
| `canonical`                            | Preferred URL for SEO.                                                                                              |
| `alternate`                            | Feeds and `hreflang` translations.                                                                                  |

Other `<link>` attributes: `href` (required), `as`, `media`, `crossorigin`, `fetchpriority`, and
`blocking="render"` (🟡 Chrome/Edge 105+, Safari 18.2+; Firefox positive / Interop 2026, not yet
shipped).

> `<meta name="view-transition">` is obsolete and does nothing. Opt in with the CSS at-rule
> `@view-transition { navigation: auto; }` (section 15).

## 3. Meta tags, SEO and social

| Tag / Key                         | Notes                                                                                                                                               |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `description`                     | Search snippet, about 150–160 characters.                                                                                                           |
| `robots`                          | `index`, `noindex`, `follow`, `nofollow`, `noarchive`, `nosnippet`.                                                                                 |
| `theme-color`                     | Browser UI colour. Add a `media` attribute for separate light and dark values.                                                                      |
| `color-scheme`                    | `light dark`. Pairs with CSS `light-dark()`.                                                                                                        |
| `text-scale`                      | 🟡 `<meta name="text-scale" content="scale">` opts into OS/mobile user text-size scaling so root `rem` sizing respects accessibility font settings. |
| `viewport` (`interactive-widget`) | 🟡 Controls how mobile virtual keyboards resize the viewport (e.g. `interactive-widget=resizes-visual`). Landed in Safari 27.3 Beta (16 Nov 2026).  |
| `keywords`                        | Ignored by search engines. Skip it.                                                                                                                 |
| `http-equiv="refresh"`            | Avoid: bad for accessibility.                                                                                                                       |

```html
<meta
  property="og:title"
  content="Page Title"
/>
<meta
  property="og:description"
  content="Short description."
/>
<meta
  property="og:image"
  content="[https://example.com/og.jpg](https://example.com/og.jpg)"
/>
<meta
  property="og:url"
  content="[https://example.com/page](https://example.com/page)"
/>
<meta
  property="og:type"
  content="website"
/>
<meta
  name="twitter:card"
  content="summary_large_image"
/>
<script type="application/ld+json">
  {
    "@context": "[https://schema.org](https://schema.org)",
    "@type": "WebPage",
    "name": "Page Title",
    "url": "[https://example.com/page](https://example.com/page)"
  }
</script>
```

OG image: 1200×630, under 1 MB. `twitter:title`, `description`, and `image` fall back to the `og:`
tags when absent.

## 4. Text and page structure

| Element                              | Use                                                                                                         |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `<h1>`–`<h6>`                        | Headings. One `<h1>` per page by convention; never skip levels. `<hgroup>` pairs a heading with a subtitle. |
| `<p>`, `<br>`, `<hr>`                | Paragraph, line break (use sparingly), thematic break.                                                      |
| `<div>`, `<span>`                    | Generic block and inline containers. Last resort.                                                           |
| `<pre>`                              | Preformatted, monospace. Use `<pre><code>` for blocks.                                                      |
| `<blockquote cite>`, `<q cite>`      | Block and inline quotations.                                                                                |
| `<strong>` / `<em>`                  | Importance / stress emphasis. Semantic.                                                                     |
| `<b>` / `<i>`                        | Visual bold / italic with no added importance (keywords, foreign terms).                                    |
| `<u>`                                | Unarticulated annotation (e.g. a misspelling). Never for links.                                             |
| `<s>` / `<del>` / `<ins>`            | No longer accurate / deleted / inserted. `del` and `ins` take `datetime` and `cite`.                        |
| `<mark>`                             | Highlight for relevance (search hits).                                                                      |
| `<small>`                            | Fine print, legal text.                                                                                     |
| `<sub>`, `<sup>`                     | Sub and superscript.                                                                                        |
| `<abbr title>`                       | Abbreviation with its expansion.                                                                            |
| `<cite>`                             | Title of a creative work, not a person.                                                                     |
| `<dfn>`                              | The defining instance of a term.                                                                            |
| `<address>`                          | Contact info for the nearest article or the page.                                                           |
| `<code>`, `<kbd>`, `<samp>`, `<var>` | Code, keyboard input, program output, variable.                                                             |
| `<time datetime>`                    | Machine-readable ISO 8601 date or time.                                                                     |
| `<data value>`                       | Machine-readable value for human text.                                                                      |
| `<wbr>`                              | Optional word-break point in long strings or URLs.                                                          |
| `<bdi>`, `<bdo dir>`                 | Isolate unknown-direction text / override direction.                                                        |
| `<ruby>`, `<rt>`, `<rp>`             | East Asian pronunciation annotations.                                                                       |
| `<math>`                             | ✅ Native mathematical notation (MathML Core) without external JS libraries.                                |

## 5. Links

| Syntax                               | Meaning                                                                                                                                              |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<a href>`                           | Hyperlink. `href` may be a URL, `#id`, `mailto:`, `tel:`, `sms:`, or relative path.                                                                  |
| `target`                             | `_self` (default), `_blank`, `_parent`, `_top`.                                                                                                      |
| `rel="noopener"`                     | Implied by `target="_blank"` in current browsers. Harmless to write.                                                                                 |
| `rel="noreferrer"`                   | Also drops the `Referer` header.                                                                                                                     |
| `rel="nofollow"`, `sponsored`, `ugc` | Withhold ranking credit; paid links; user-generated links.                                                                                           |
| `download`                           | Save the target instead of navigating. Same-origin only unless the server sends `Content-Disposition`.                                               |
| `hreflang`                           | Language of the target document.                                                                                                                     |
| `referrerpolicy`                     | e.g. `strict-origin-when-cross-origin`.                                                                                                              |
| `ping`                               | List of URLs notified on click. Firefox ignores it by default.                                                                                       |
| `interestfor="id"`                   | 🟡 Chromium-only (Chrome/Edge 142+). Hover/focus reveal of a `popover="hint"` element on `<button>`, `<a>`, `<area>`, and SVG `<a>`. See section 11. |

## 6. Images and responsive media

| Attribute         | Notes                                                                                                                                                                                                                        |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src`, `alt`      | Both required. `alt=""` (empty) for decorative images.                                                                                                                                                                       |
| `width`, `height` | Always set: prevents layout shift (CLS).                                                                                                                                                                                     |
| `loading`         | `lazy` or `eager`. ✅ Never lazy-load the LCP image. Chromium-only for video and audio (see section 9).                                                                                                                      |
| `decoding`        | `async`, `sync`, `auto`.                                                                                                                                                                                                     |
| `srcset`, `sizes` | Resolution/width candidates and the layout width hint.                                                                                                                                                                       |
| `sizes="auto"`    | 🟡 Uses the rendered layout width. Valid only with `loading="lazy"`. Held from Baseline due to `WebKit Bug 324661` (resolved upstream 28 Oct 2026, awaiting stable rollout). Write `sizes="auto, 100vw"` as a safe fallback. |
| `fetchpriority`   | `high` on the LCP image. 🆕                                                                                                                                                                                                  |
| `controls`        | 🟡 Safari: spatial and panorama controls on visionOS.                                                                                                                                                                        |
| `usemap`, `ismap` | Client-side and server-side image maps.                                                                                                                                                                                      |
| `elementtiming`   | Registers the image with the Element Timing API.                                                                                                                                                                             |

```html
<picture>
  <source
    type="image/avif"
    srcset="hero-480.avif 480w, hero-960.avif 960w, hero-1920.avif 1920w"
    sizes="(max-width: 600px) 100vw, 80vw"
  />
  <source
    type="image/webp"
    srcset="hero-480.webp 480w, hero-960.webp 960w, hero-1920.webp 1920w"
    sizes="(max-width: 600px) 100vw, 80vw"
  />
  <img
    src="hero-960.jpg"
    alt="Describe the image"
    width="1920"
    height="1080"
    fetchpriority="high"
    decoding="async"
  />
</picture>
```

- Above the fold: `loading="eager"` (default), `fetchpriority="high"`, optionally preload with
  matching `imagesrcset` and `imagesizes`.
- Below the fold: `loading="lazy"`, `decoding="async"`, and `sizes="auto, 100vw"` if the layout
  width is not known up front.
- Image maps: `<map name>` plus `<area shape coords href alt>`; `shape` is `rect`, `circle`, `poly`,
  or `default`.

## 7. Lists and tables

| Element                | Notes                                                                  |
| ---------------------- | ---------------------------------------------------------------------- |
| `<ul>`, `<ol>`, `<li>` | `ol` takes `type`, `start`, and `reversed`.                            |
| `<dl>`, `<dt>`, `<dd>` | Term/description pairs.                                                |
| `role="list"`          | Add when `list-style: none` strips list semantics in Safari/VoiceOver. |

| Table element                   | Notes                                                                 |
| ------------------------------- | --------------------------------------------------------------------- |
| `<table>`, `<caption>`          | Data only, never layout. Caption directly after the `table` tag.      |
| `<thead>`, `<tbody>`, `<tfoot>` | Row groups.                                                           |
| `<th scope>`                    | `col`, `row`, `colgroup`, or `rowgroup`. Critical for screen readers. |
| `colspan`, `rowspan`            | Span columns or rows.                                                 |
| `<colgroup>`, `<col span>`      | Column styling. After `caption`, before `thead`.                      |
| `headers` and `id`              | Pair them for complex tables.                                         |

## 8. Forms and inputs

### `<form>`

| Attribute      | Meaning                                                                                                                                                                                                      |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `action`       | Submission URL. Omit when JS handles it or with `method="dialog"`.                                                                                                                                           |
| `method`       | `GET` (appends to the URL), `POST` (sensitive or large data), or `dialog` (✅ closes an enclosing `<dialog>` on submit and sets `dialog.returnValue` from the clicked submit button's `value` with zero JS). |
| `enctype`      | Must be `multipart/form-data` when the form has file inputs.                                                                                                                                                 |
| `target`       | Where the response renders.                                                                                                                                                                                  |
| `autocomplete` | `on` or `off` for the whole form.                                                                                                                                                                            |
| `novalidate`   | Skip built-in constraint validation (for custom validation).                                                                                                                                                 |

### `<input>` attributes

| Attribute                                                 | Meaning                                                                                                                                                                                   |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `type`                                                    | Control type. Defaults to `text`.                                                                                                                                                         |
| `name`                                                    | Key sent on submit. Without it the field is not submitted.                                                                                                                                |
| `id`                                                      | Must match the label's `for`.                                                                                                                                                             |
| `value`, `placeholder`                                    | Default value; hint text (never a substitute for a label).                                                                                                                                |
| `required`, `disabled`, `readonly`                        | Must be filled; not submitted and not focusable; submitted but not editable.                                                                                                              |
| `autofocus`                                               | Global attribute (see section 12). At most one active element per page or open `<dialog>`.                                                                                                |
| `autocomplete`                                            | `email`, `new-password`, `current-password`, plus `one-time-code` (✅ SMS code autofill) and `webauthn` appended to another token, e.g. `username webauthn` (✅ conditional-UI passkeys). |
| `min`, `max`, `step`, `minlength`, `maxlength`, `pattern` | Constraints.                                                                                                                                                                              |
| `multiple`, `accept`, `capture`                           | Several emails or files; file-type filter; front or rear camera on mobile.                                                                                                                |
| `list`                                                    | Links to a `<datalist>` for suggestions.                                                                                                                                                  |
| `inputmode`, `enterkeyhint`                               | Virtual keyboard layout; Enter key label.                                                                                                                                                 |
| `form`                                                    | Associate the input with a form by `id` from outside it.                                                                                                                                  |

### `<input>` types

| Type                                              | Notes                                                                                                  |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `text`, `search`, `password`                      | Single-line text; search may show a clear button; password is masked.                                  |
| `email`, `url`, `tel`, `number`                   | Format-validated (`email`, `url`); phone keypad (`tel`); numeric with `min`, `max`, `step` (`number`). |
| `date`, `time`, `datetime-local`, `month`, `week` | Pickers. `datetime-local` has no time zone.                                                            |
| `color`, `range`                                  | Colour picker (`#rrggbb`); slider.                                                                     |
| `checkbox`, `radio`                               | Radios in a group share a `name`.                                                                      |
| `checkbox` with `switch`                          | 🟡 Native toggle. Safari only.                                                                         |
| `file`                                            | Add `multiple` and `accept`.                                                                           |
| `hidden`                                          | Submitted silently (CSRF tokens, IDs).                                                                 |
| `submit`, `reset`, `button`, `image`              | Buttons. Avoid `reset`.                                                                                |

### Other form & capability elements

| Element                             | Notes                                                                                                                                                                                                                 |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<label for>`                       | Clicking it focuses the control. Every input needs one.                                                                                                                                                               |
| `<textarea>`                        | Add `field-sizing: content` (🆕 Jun 2026) to auto-grow without JS. Keep an `@supports` fallback. `rows` and `cols` are ignored once set.                                                                              |
| `<select>`                          | Add `multiple` or `size`. A bare `<hr>` between options draws a separator (✅).                                                                                                                                       |
| `<optgroup>`, `<option>`            | Group label; items.                                                                                                                                                                                                   |
| `<datalist>`                        | Suggestions for an input with `list`.                                                                                                                                                                                 |
| `<fieldset>`, `<legend>`            | Group related controls under a caption.                                                                                                                                                                               |
| `<button>`                          | `type="submit"`, `reset`, or `button`. **Defaults to `type="submit"` inside a `<form>`**—always set `type="button"` for non-submit controls. Also hosts `command` / `commandfor`, `popovertarget`, and `interestfor`. |
| `<output>`, `<meter>`, `<progress>` | Computed result; gauge in a known range; task progress (omit `value` for indeterminate).                                                                                                                              |
| `<geolocation>`                     | 🟡 Browser-mediated declarative location button (Chrome/Edge 144+). Fires `location` event with `.position` on user click; provide a JS `navigator.geolocation` fallback.                                             |
| `<usermedia>`                       | 🟡 Browser-mediated declarative camera/microphone permission button (Chrome, 2026). Fires `stream` event delivering a `MediaStream`; provide a `navigator.mediaDevices.getUserMedia()` fallback.                      |

Submit buttons can override the form per click: `formaction`, `formmethod`, `formenctype`,
`formtarget`, `formnovalidate` (handy for Save draft or `formmethod="dialog"`).

### Customizable `<select>` 🟡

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

- Status: Chrome/Edge 135+ and Safari 27.0 (with new default UA styles). Firefox behind a flag.
  Leave the native select as the fallback.
- New parts: `::picker(select)`, `::picker-icon`, `::checkmark`, `<selectedcontent>`, and rich HTML
  inside `<option>`.
- Behaviour change: the picker stays inside the browser pane, and the select no longer sizes itself
  to its longest option.
- Keyboard, screen-reader, and form behaviour stay native.

**Form rules:** every input has a `<label>`; group radios and checkboxes with `<fieldset>` and
`<legend>`; set `autocomplete`; never rely on `placeholder` alone; set `type="button"` on non-submit
buttons inside forms.

## 9. Multimedia and embeds

### `<video>` and `<audio>`

| Attribute                                          | Notes                                                                                                                                                                               |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src` or `<source>` children                       | Multiple formats; browser picks the first it can play.                                                                                                                              |
| `controls`                                         | Native playback UI.                                                                                                                                                                 |
| `autoplay`                                         | Needs `muted` in all major browsers.                                                                                                                                                |
| `loop`, `poster`, `preload`                        | Loop; thumbnail; `none`, `metadata`, or `auto`.                                                                                                                                     |
| `playsinline`                                      | Stay inline on iOS.                                                                                                                                                                 |
| `loading="lazy"`                                   | 🟡 Chromium-only (Chrome 148+). Lazy `<video>` requires explicit `width` and `height`, and lazy `<audio>` requires `controls`, or they never intersect the viewport and never load. |
| `width`, `height`                                  | Prevent layout shift.                                                                                                                                                               |
| `crossorigin`                                      | Required for canvas use.                                                                                                                                                            |
| `disablepictureinpicture`, `disableremoteplayback` | Opt out of PiP and cast.                                                                                                                                                            |

`<audio>` shares these except `poster`, `playsinline`, and the size attributes.

`<track>`: `kind` (`subtitles`, `captions`, `descriptions`, `chapters`, `metadata`), `src` (`.vtt`),
`srclang` (required for subtitles), `label`, `default`.

```html
<video
  controls
  poster="thumb.jpg"
  width="1280"
  height="720"
>
  <source
    src="video.webm"
    type="video/webm"
  />
  <source
    src="video.mp4"
    type="video/mp4"
  />
  <track
    kind="captions"
    src="en.vtt"
    srclang="en"
    label="English"
    default
  />
</video>
```

### `<iframe>`, embed, graphics

| Element               | Notes                                                                                                                                                                                                                        |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<iframe>`            | Always add a `title`. `loading="lazy"` is ✅ (Widely available since Jun 2026). `sandbox` restricts capabilities. `allow` grants Permissions Policy (camera, microphone, fullscreen). `credentialless` is 🟡 Chromium-first. |
| `<embed>`, `<object>` | Legacy plugin-style embeds; prefer `<img>`, `<video>`, `<iframe>`.                                                                                                                                                           |
| `<canvas>`            | JS drawing surface (2D, WebGL, WebGPU). Fires `contextlost` and `contextrestored`.                                                                                                                                           |
| `<svg>`               | Inline vector graphics, styleable with CSS.                                                                                                                                                                                  |
| `<model>`             | 🟡 3D model embed, Safari 27 (iOS, iPadOS, macOS; visionOS earlier). Takes `<source>` children plus an `<img>` fallback. Attributes include `environmentmap` and `stagemode`.                                                |

## 10. Semantic structure, Web Components & safe HTML

| Element                    | Use                                                                                                                            |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `<header>`, `<footer>`     | Intro and closing content of the page or a section.                                                                            |
| `<main>`                   | The page's dominant content. One per page.                                                                                     |
| `<nav>`                    | Navigation. Give each one a unique `aria-label` when there are several.                                                        |
| `<section>`                | Thematic grouping; give it a heading.                                                                                          |
| `<article>`                | Self-contained, redistributable content.                                                                                       |
| `<aside>`                  | Tangential content.                                                                                                            |
| `<figure>`, `<figcaption>` | Referenced self-contained content and its caption.                                                                             |
| `<search>`                 | ✅ Search landmark, implicit `role="search"`.                                                                                  |
| `<details>`, `<summary>`   | Disclosure widget with no JS. Same `name` attribute on several `<details>` makes an exclusive accordion (🆕 since 3 Sep 2024). |
| `<dialog>`                 | Native modal or non-modal dialog. See section 11.                                                                              |
| `<menu>`                   | Toolbar-style list of commands.                                                                                                |
| `<template>`, `<slot>`     | Inert fragment; Web Component insertion point.                                                                                 |

```html
<header>
  <search>
    <form action="/search">
      <label for="q">Find a movie</label>
      <input
        type="search"
        id="q"
        name="q"
      />
      <button type="submit">Search</button>
    </form>
  </search>
</header>
```

### Declarative Shadow DOM & Scoped Registries

A `<template>` with `shadowrootmode` lets the parser attach a shadow root so server-rendered
components are encapsulated before any JS runs (✅ Widely available since Aug 2026). **Scoped Custom
Element Registries** (`new CustomElementRegistry()`) reached 🆕 Newly available on 27 Oct 2026
(Firefox 159 joined Chrome 146 and Safari 26), letting shadow roots register isolated tag names
without global collisions.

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

| Attribute                             | Meaning                                                      |
| ------------------------------------- | ------------------------------------------------------------ |
| `shadowrootmode="open"` or `"closed"` | Required. Same as `attachShadow` mode.                       |
| `shadowrootclonable`                  | Cloning the host clones the shadow root.                     |
| `shadowrootdelegatesfocus`            | Focusing the host focuses its first focusable inner element. |
| `shadowrootserializable`              | Include the shadow root when serializing (`getHTML()`).      |
| `shadowrootslotassignment`            | 🟡 `named` or `manual` slot assignment. New in Safari 27.    |

### Safe HTML parsing: Sanitizer API 🟡 & Trusted Types 🆕

- **HTML Sanitizer API (`Element.setHTML()`, `Document.parseHTML()`, `new Sanitizer()`):** 🟡
  Native, XSS-safe replacement for `innerHTML` (with `setHTMLUnsafe()` when explicitly opting out of
  default sanitization). Actively updated in Firefox (Oct 2026).
- **Trusted Types:** 🆕 (since 24 Feb 2026, Firefox 148). CSP-enforced guard against DOM XSS sinks.

## 11. Declarative UI: popover, invoker commands, interest, anchors

### `popover`

| Value or attribute                     | Status and behaviour                                                                                                                         |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `popover` or `popover="auto"`          | ✅ Widely available since Oct 2026. Global attribute. Top layer, light-dismiss, closes other auto popovers.                                  |
| `popover="manual"`                     | ✅ Widely available since Oct 2026. Closed only by script or an invoker. Several can be open (toasts).                                       |
| `popover="hint"`                       | 🟡 For tooltips: dismisses other hints but not auto popovers. Chrome/Edge 133, Firefox 149, Safari 27.3 Beta (16 Nov 2026, awaiting stable). |
| `popovertarget`, `popovertargetaction` | Original declarative invoker (`<button>` and button-type `<input>` only). Still valid.                                                       |
| `::backdrop`, `:popover-open`          | Styling hooks.                                                                                                                               |

### Invoker Commands (`command` and `commandfor`) 🆕

Baseline Newly available since 12 Dec 2025. `<button>` elements only. `commandfor` is the target
`id`; `command` is the action.

| `command`                                        | Effect                                                      |
| ------------------------------------------------ | ----------------------------------------------------------- |
| `show-modal`, `close`, `request-close`           | On a `<dialog>`.                                            |
| `toggle-popover`, `show-popover`, `hide-popover` | On a popover.                                               |
| `--custom-name` (starts with `--`)               | Fires a `command` event on the target for your own handler. |

```html
<button
  type="button"
  commandfor="confirm"
  command="show-modal"
>
  Delete
</button>
<dialog
  id="confirm"
  closedby="any"
>
  <form method="dialog">
    <p>Are you sure?</p>
    <button
      value="cancel"
      autofocus
    >
      Cancel
    </button>
    <button value="delete">Delete</button>
  </form>
</dialog>

<button
  type="button"
  commandfor="menu"
  command="toggle-popover"
>
  Menu
</button>
<div
  id="menu"
  popover
>
  …
</div>
```

For popover invokers, the browser exposes an implicit expanded state in the accessibility tree
(without mutating a visible `aria-expanded` DOM attribute) and manages focus; modal `<dialog>`
invokers (`show-modal`) do not expose an expanded state. If a button carries both `commandfor` and
`popovertarget`, `commandfor` wins. Built-in commands target `<dialog>` and `popover` only, not
`<details>`.

### `<dialog>`

| Feature                                         | Status                                                                                                                                               |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `showModal()`, `show()`                         | ✅ Modal (focus trap, inert page, top layer) or non-modal.                                                                                           |
| `<form method="dialog">`                        | ✅ Submits and closes the enclosing `<dialog>` without JS, setting `dialog.returnValue` to the clicked submit button's `value`.                      |
| `close()`, `requestClose()`                     | `requestClose()` fires a cancelable `cancel` event first. 🆕 since 27 May 2025.                                                                      |
| `closedby="any"`, `"closerequest"`, or `"none"` | 🟡 Who may dismiss it. Chrome/Edge 134, Firefox 141. Safari missing. Does not apply to `<dialog popover>`; use `popover="auto"` or `"manual"` there. |

### `interestfor` 🟡

Chromium-only (Chrome/Edge 142+, Oct 2025). Hover, long-press, or keyboard-focus reveal for a
`popover="hint"` element. Works on `<button>`, `<a>`, `<area>`, and SVG `<a>`. Delay is tuned with
CSS `interest-delay` properties; fires cancelable `interest` and `loseinterest` events on the target
and exposes `:interest-source` / `:interest-target` pseudo-classes. Polyfills exist.

```html
<button
  type="button"
  interestfor="tip"
>
  Info
</button>
<div
  id="tip"
  popover="hint"
>
  Extra detail.
</div>
```

### `:open` 🆕

One pseudo-class for the open state of `<details>`, `<dialog>`, and the native pickers of `<select>`
and date/colour inputs: `dialog:open, details:open { }`.

### CSS Anchor Positioning 🆕 (since Jan 2026, Firefox 147)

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

- Safari 27.0 changes: anchors follow transformed anchors; the `position-anchor` default is now
  `normal` (`none` opts out); `anchors-valid` and `anchors-visible` are renamed `anchor-valid` and
  `anchor-visible` (old keywords still accepted for now).
- A popover invoker already creates an implicit anchor relationship, so you often need no
  `anchor-name` at all.
- The HTML `anchor` attribute is non-standard. Use the CSS properties.

## 12. Global attributes

| Attribute                                           | Notes                                                                                                                                                                                                       |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`, `class`, `style`, `title`                     | Unique `id`; CSS/JS hook; inline CSS (sparingly); advisory tooltip, not a substitute for `aria-label`.                                                                                                      |
| `lang`, `dir`                                       | Language override; `ltr`, `rtl`, or `auto` (good for user-submitted text).                                                                                                                                  |
| `tabindex`                                          | `0` natural order; `-1` script-focusable only; avoid positive values.                                                                                                                                       |
| `autofocus`                                         | ✅ Works on any focusable element; moves initial focus on load or when opening a `<dialog>` or `popover`.                                                                                                   |
| `hidden`, `hidden="until-found"`                    | `until-found` keeps content findable by find-in-page and text fragments and reveals it on a match, firing `beforematch`. 🟡 Chrome and Firefox only (still absent in Safari / iOS Safari as of Nov 2026).   |
| `inert`                                             | ✅ Subtree becomes non-interactive, unfocusable, and hidden from the accessibility tree.                                                                                                                    |
| `popover`                                           | ✅ Turns any element into a popover (`auto`, `manual`, or 🟡 `hint`). Note: invoker attributes (`popovertarget`, `command`, `commandfor`, `interestfor`) are element-specific, not global (see section 11). |
| `focusgroup`                                        | 🟡 Declarative arrow-key navigation (roving tabindex) for toolbars, tabs, menus, and lists (`focusgroup="toolbar wrap"`). Chrome/Edge 150+; Firefox/Safari missing.                                         |
| `data-*`                                            | Custom data, read via `element.dataset`.                                                                                                                                                                    |
| `contenteditable`                                   | `true`, `false`, or `plaintext-only` (🆕 since Mar 2025, Firefox 136; Widely expected Sep 2027).                                                                                                            |
| `draggable`, `spellcheck`, `translate`, `accesskey` | Drag and drop; spell check; translation hint; keyboard shortcut (use cautiously).                                                                                                                           |
| `autocapitalize`, `enterkeyhint`, `inputmode`       | Virtual-keyboard hints. Work on any editable element.                                                                                                                                                       |
| `is`, `nonce`                                       | Customized built-in element; CSP nonce.                                                                                                                                                                     |
| `part`, `exportparts`, `slot`                       | Web Component styling and slotting hooks.                                                                                                                                                                   |
| `writingsuggestions`, `autocorrect`                 | 🟡 Not Baseline.                                                                                                                                                                                            |

## 13. ARIA

**First rule:** use native HTML when it can do the job. `<button>` over `<div role="button">`,
`<search>` over `role="search"`, `<dialog>` over `role="dialog"`.

| Landmark role   | Native element                                                                                                                 |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `banner`        | `<header>` when not nested inside `<article>`, `<aside>`, `<main>`, `<nav>`, or `<section>` (wrapper `<div>`s do not break it) |
| `navigation`    | `<nav>`                                                                                                                        |
| `main`          | `<main>`                                                                                                                       |
| `complementary` | `<aside>`                                                                                                                      |
| `contentinfo`   | `<footer>` when not nested inside `<article>`, `<aside>`, `<main>`, `<nav>`, or `<section>` (wrapper `<div>`s do not break it) |
| `search`        | `<search>`                                                                                                                     |
| `form`          | `<form>` with an accessible name (`aria-label`, `aria-labelledby`, or `title`). Do not add `role="form"` to `<form>`.          |
| `region`        | `<section>` that has an accessible name                                                                                        |

If a landmark appears twice, give each a distinct `aria-label` and do not repeat the role word in
it.

| Group              | Attributes                                                                                                                                                                                                                                                                                                |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Naming             | `aria-label`, `aria-labelledby`, `aria-describedby`, `aria-details`; `aria-description` and `aria-braillelabel` / `aria-brailleroledescription` (ARIA 1.3 draft)                                                                                                                                          |
| State              | `aria-expanded` (implicit expanded state is exposed automatically for popover invokers via Invoker Commands), `aria-current` (`page`, `step`, `location`, `date`, `time`, `true`), `aria-disabled`, `aria-checked` (`true`, `false`, `mixed`), `aria-selected`, `aria-pressed`, `aria-busy`, `aria-modal` |
| Hiding             | `aria-hidden` removes an element from the accessibility tree only. It stays visible and focusable.                                                                                                                                                                                                        |
| Relationships      | `aria-controls`, `aria-owns`, `aria-haspopup`, `aria-setsize`, `aria-posinset`, `aria-rowcount`, `aria-colcount`                                                                                                                                                                                          |
| Live regions       | `aria-live` (`polite`, `assertive`, `off`), `aria-atomic`, `aria-relevant`                                                                                                                                                                                                                                |
| Validation         | `aria-invalid` (pair with `aria-describedby`), `aria-required`, `aria-errormessage`                                                                                                                                                                                                                       |
| Values and widgets | `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext`, `aria-orientation`, `aria-multiselectable`, `aria-readonly`, `aria-placeholder`, `aria-autocomplete`, `aria-keyshortcuts`, `aria-roledescription`                                                                                    |

ARIA 1.3 draft adds the roles `suggestion`, `comment`, and `mark` for collaborative-editing UIs.
Most ARIA attributes are also reflected as DOM properties (`element.ariaExpanded`).

## 14. Events

Prefer `addEventListener` over inline `on*` attributes: inline handlers cannot be removed cleanly
and break strict CSP setups.

| Event                                                             | Notes                                                                                                                                                      |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `click`, `dblclick`, `contextmenu`                                | Pointer actions.                                                                                                                                           |
| `pointerdown`, `pointermove`, `pointerup`                         | ✅ Unified mouse, touch, and pen input. Prefer over separate mouse/touch listeners.                                                                        |
| `mouseenter`, `mouseleave`                                        | Do not bubble. `mouseover` and `mouseout` do.                                                                                                              |
| `keydown`, `keyup`                                                | `keypress` is deprecated.                                                                                                                                  |
| `focus`, `blur` / `focusin`, `focusout`                           | The second pair bubbles; use it for delegation.                                                                                                            |
| `beforeinput`                                                     | ✅ Before text changes; cancelable. Not fired on `<select>`.                                                                                               |
| `input`, `change`                                                 | Live value change; committed value.                                                                                                                        |
| `submit`, `reset`                                                 | Form events.                                                                                                                                               |
| `scroll`, `scrollend`                                             | `scrollend` is 🆕 (since Dec 2025, Safari 26.2; Widely expected Jun 2028) for post-scroll work.                                                            |
| `cancel`, `close`                                                 | ✅ `<dialog>` dismissal events (`cancel` is cancelable and fired by Esc, light-dismiss, or `requestClose()`; `close` fires after closing).                 |
| `toggle`                                                          | Fires on `<details>` (✅), `popover` (✅), and `<dialog>` (🆕).                                                                                            |
| `beforetoggle`                                                    | Fires before state changes on `popover` (✅ Oct 2026) and `<dialog>` (🆕 2025); useful for animations. Does **not** fire on `<details>`.                   |
| `beforematch`                                                     | 🆕 (2025, Safari 26.2+). Fires before revealing a `hidden="until-found"` element, though `hidden="until-found"` itself remains 🟡 (unsupported in Safari). |
| `command`                                                         | 🆕 Fired on the target for custom invoker commands.                                                                                                        |
| `interest`, `loseinterest`                                        | 🟡 Cancelable events fired on the target of `interestfor` (Chromium-only).                                                                                 |
| `location`                                                        | 🟡 Fired on `<geolocation>` when user grants/updates location.                                                                                             |
| `stream`                                                          | 🟡 Fired on `<usermedia>` when user grants camera/microphone access.                                                                                       |
| `pageswap`, `pagereveal`                                          | 🟡 Cross-document View Transitions.                                                                                                                        |
| `pagehide`, `visibilitychange`                                    | Use these, not `unload`, to save state.                                                                                                                    |
| `contextlost`, `contextrestored`                                  | Canvas rendering context lost and restored.                                                                                                                |
| `play`, `pause`, `ended`, `timeupdate`, `canplay`, `volumechange` | Media.                                                                                                                                                     |

## 15. Performance and navigation

| `<link rel>`    | Does                                                                                                              | Cost          |
| --------------- | ----------------------------------------------------------------------------------------------------------------- | ------------- |
| `dns-prefetch`  | DNS only                                                                                                          | Very low      |
| `preconnect`    | DNS, TCP, TLS. Dropped if unused for about 10 s.                                                                  | Low           |
| `preload`       | Fetch a known-needed resource now                                                                                 | Medium        |
| `prefetch`      | Fetch a likely next document                                                                                      | Low to medium |
| `modulepreload` | Fetch an ES module and its imports                                                                                | Medium        |
| `expect`        | 🟡 Hold first paint until a selector-matched element exists (Chrome/Edge 124+, Safari 18.2+; Firefox unsupported) | Varies        |

### Speculation Rules ⚗️ Chromium only

```html
<script type="speculationrules">
  {
    "prefetch": [{ "where": { "href_matches": "/*" }, "eagerness": "moderate" }],
    "prerender": [
      {
        "where": {
          "and": [
            { "href_matches": "/*" },
            { "not": { "href_matches": "/logout" } },
            { "not": { "selector_matches": "[data-no-prerender]" } }
          ]
        },
        "eagerness": "conservative"
      }
    ]
  }
</script>
```

- `prefetch` downloads the document only. `prerender` loads and runs it in a hidden tab, so it costs
  much more.
- `eagerness`: `immediate`, `eager`, `moderate`, `conservative`.
- Never speculate URLs with side effects on GET (logout, add to cart, delete).
- Firefox and Safari ignore the script silently. Feature-detect Speculation Rules with
  `HTMLScriptElement.supports('speculationrules')`, and fall back to `<link rel="prefetch">`
  (feature-detected with `link.relList.supports('prefetch')`) on hover.

### View Transitions

- Same-document 🆕 (since 14 Oct 2025): `document.startViewTransition(() => updateDOM())`. The
  `:active-view-transition` pseudo-class is 🆕 too (Jan 2026).
- Cross-document 🟡 (Chrome 126+, Safari 18.2+; Firefox missing): both pages opt in with CSS.

```css
@view-transition {
  navigation: auto;
}
@media (prefers-reduced-motion: reduce) {
  @view-transition {
    navigation: none;
  }
}
h1 {
  view-transition-name: page-heading;
}
```

- Same-origin MPA navigations—including links, back/forward, and script-triggered MPA navigations
  like `location.href`—can trigger it. Cross-origin navigations, form POSTs, and SPA
  `history.pushState` updates do not.
- Two visible elements with the same `view-transition-name` on one page cancel the transition. Keep
  names unique.
- `pageswap` and `pagereveal` let you customize or cancel it. A 4-second timeout applies.

## 16. Character entities

| Group                 | Entities                                                                                                                                                                                 |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reserved              | `&amp;` `&lt;` `&gt;` `&quot;` `&apos;`                                                                                                                                                  |
| Spaces                | `&nbsp;` no-break; `&#8239;` narrow no-break (numeric only)                                                                                                                              |
| Legal                 | `&copy;` `&reg;` `&trade;`                                                                                                                                                               |
| Punctuation & symbols | `&mdash;` `&ndash;` `&hellip;` `&bull;` `&middot;` `&sect;` `&lsquo;` `&rsquo;` `&ldquo;` `&rdquo;` `&laquo;` `&raquo;` `&commat;` (`@`) `&check;` / `&checkmark;` (`✓`) `&cross;` (`✗`) |
| Math                  | `&deg;` `&times;` `&divide;` `&plusmn;` `&infin;`                                                                                                                                        |
| Currency              | `&euro;` `&pound;` `&yen;` `&cent;`                                                                                                                                                      |
| Numeric only          | `&#10004;` heavy check (`✔`)                                                                                                                                                             |

## 17. Deprecated, removed and outdated

| Tag                                         | Replace with                                                                                                                    |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `<center>`, `<font>`, `<big>`, `<basefont>` | CSS: `text-align`, `margin: auto`, `font-family`, `font-size`, `color`                                                          |
| `<tt>`                                      | `<code>`, `<kbd>`, or `<samp>`                                                                                                  |
| `<strike>`                                  | `<s>` or `<del>`                                                                                                                |
| `<acronym>`                                 | `<abbr>`                                                                                                                        |
| `<dir>`                                     | `<ul>`                                                                                                                          |
| `<marquee>`, `<blink>`                      | CSS animation (respect `prefers-reduced-motion`)                                                                                |
| `<frame>`, `<frameset>`, `<noframes>`       | `<iframe>` or app routing                                                                                                       |
| `<applet>`                                  | `<object>` or Web APIs                                                                                                          |
| `<isindex>`                                 | `<input type="search">`                                                                                                         |
| `<rb>`                                      | Obsolete. Use `<ruby>` and `<rt>` directly.                                                                                     |
| `<keygen>`, `<menuitem>`, `<fencedframe>`   | Removed / Deprecated. Web Crypto API; no replacement; `<fencedframe>` deprecated and removed from Chrome (M156–157, late 2026). |

Presentational attributes (`align`, `bgcolor`, `border` on `img`, `cellpadding`, `cellspacing`,
`hspace`, `vspace`, `width` and `height` on most elements) are replaced by CSS. `width` and `height`
remain correct on `<img>`, `<video>`, `<canvas>`, and `<iframe>`.

| Outdated technique                                  | Use instead                                                        |
| --------------------------------------------------- | ------------------------------------------------------------------ |
| `<meta name="view-transition">`                     | `@view-transition` CSS at-rule                                     |
| `<link rel="prerender">`                            | Speculation Rules (Chromium), or `rel="prefetch"`                  |
| `<div>` with `role="button"`, `dialog`, or `search` | `<button>`, `<dialog>`, `<search>`                                 |
| Popper, Floating UI, or Tippy for simple tooltips   | `popover` plus CSS Anchor Positioning                              |
| Hand-wired `aria-expanded` dropdown buttons         | `command` and `commandfor`                                         |
| JS auto-resize `<textarea>`                         | `field-sizing: content` behind `@supports`                         |
| Select2 or React Select just for styling            | Customizable `<select>` as progressive enhancement                 |
| JS roving tabindex for toolbars/tabs                | `focusgroup` attribute (with JS fallback)                          |
| `innerHTML` with untrusted HTML strings             | `Element.setHTML()` / HTML Sanitizer API (🟡) + Trusted Types (🆕) |
| `unload` or `beforeunload` to save state            | `pagehide`, `visibilitychange`                                     |

## 18. What to ship today

| Feature                                                                                                                                                                                                                                                                                                                    | Decision                                                                                                          |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `popover` (`auto`/`manual`), Declarative Shadow DOM, `iframe loading="lazy"`, `<search>`, `inert`, `importmap`, `<math>`, `<dialog>`, `<form method="dialog">`, `command`/`commandfor`, `<details name>`, same-document View Transitions, CSS Anchor Positioning, `:open`, Scoped Custom Element Registries, Trusted Types | Ship. ✅ or 🆕.                                                                                                   |
| `field-sizing: content`                                                                                                                                                                                                                                                                                                    | Ship. 🆕. Keep an `@supports` fallback.                                                                           |
| `sizes="auto"`                                                                                                                                                                                                                                                                                                             | Ship with fallback (`sizes="auto, 100vw"`). 🟡 until `WebKit Bug 324661` fix ships to stable.                     |
| `popover="hint"`, `dialog closedby`, `interestfor`                                                                                                                                                                                                                                                                         | Enhancement. Fall back to `popover="auto"`, or to `Esc`-only dismissal.                                           |
| `hidden="until-found"`                                                                                                                                                                                                                                                                                                     | Enhancement (Chrome/Firefox only; Safari missing). Provide a disclosure fallback if reveal-on-search is critical. |
| Customizable `<select>`                                                                                                                                                                                                                                                                                                    | Enhancement behind `@supports (appearance: base-select)`. Native `<select>` is the fallback.                      |
| Cross-document View Transitions                                                                                                                                                                                                                                                                                            | Enhancement. Navigation works normally without it.                                                                |
| HTML Sanitizer API (`setHTML()`), `<meta name="text-scale">`, `viewport` `interactive-widget`                                                                                                                                                                                                                              | Progressive enhancement. Feature-detect `setHTML()` with a sanitizer fallback (e.g. DOMPurify).                   |
| Speculation Rules, `<geolocation>`, `<usermedia>`, `focusgroup`, `<video>`/`<audio>` `loading="lazy"`                                                                                                                                                                                                                      | Chromium enhancement. Provide `rel="prefetch"`, standard eager media, or JS API fallbacks.                        |
| `<model>`, `<img controls>`, `<input type="checkbox" switch>`                                                                                                                                                                                                                                                              | Safari-only. Always provide an `<img>`/`poster` fallback or standard checkbox styling.                            |

## Verification notes

Re-verified for this 27 Nov 2026 edition: `popover` (✅ Oct 2026), `popover="hint"` (Safari 27.3
Beta, 16 Nov 2026), `viewport` `interactive-widget` (Safari 27.3 Beta), Scoped Custom Element
Registries (🆕 27 Oct 2026), HTML Sanitizer API (🟡), `<usermedia>` (🟡), `<meta name="text-scale">`
(🟡), CSS Anchor Positioning (🆕 Jan 2026), `contenteditable="plaintext-only"` (🆕 Mar 2025),
`scrollend` (🆕 Dec 2025), `beforetoggle` (`popover` ✅ / `<dialog>` 🆕, not `<details>`),
`beforematch` vs. `hidden="until-found"` (🟡), `iframe loading="lazy"` (✅ Jun 2026),
`link rel="expect"` (🟡), `blocking="render"` (🟡), `video`/`audio` `loading="lazy"` (🟡
Chromium-only + dimension/`controls` requirement), `interestfor` (🟡 Chromium-only +
`interest`/`loseinterest` events), `sizes="auto"` (`WebKit Bug 324661` resolved upstream 28 Oct
2026), `<fencedframe>` removal (Chrome M156–157), `HTMLScriptElement.supports('speculationrules')`,
HTML-AAM landmark rules (`<header>`, `<footer>`, `<form>`), global vs. invoker attribute scoping,
`<form method="dialog">`, `<script type="application/ld+json">`, and HTML5 named entities
(`&commat;`, `&check;`, `&cross;`).

Carried forward without a fresh November spec check: `iframe credentialless` cross-engine status,
ARIA 1.3 draft roles (`suggestion`, `comment`, `mark`), and the exact 4-second cross-document View
Transition timeout.

Before relying on any single feature in production, verify its current status on Web Platform Status
(`webstatus.dev`).
