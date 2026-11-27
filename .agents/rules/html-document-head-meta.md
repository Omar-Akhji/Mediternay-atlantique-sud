---
trigger: model_decision
description: Apply when editing HTML document shells, BaseHead, <head>, <meta>, <link>, <script> attributes/importmaps/JSON-LD, SEO/social tags, resource hints, Speculation Rules, or View Transitions.
---

# Semantic HTML: Document Structure, `<head>`, Meta, Resource Hints & Navigation

**Baseline (27 Nov 2026):** ✅ Widely available · 🆕 Newly available · 🟡 Limited (feature-detect / `@supports` + fallback) · ⚗️ Experimental. Reference engines: Chrome 158/159, Firefox 161, Safari 27.2.

## Document Structure & Boilerplate

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <title>Page Title — Site Name</title>
    <meta name="description" content="A clear, concise description." />
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <header>…</header>
    <main>…</main>
    <footer>…</footer>
    <script src="app.js" defer></script>
  </body>
</html>
```

- `<!DOCTYPE html>` must be first. `lang` on `<html>` is required for accessibility and SEO.
- `<meta charset="UTF-8">` must appear within the first 1024 bytes; place it and `viewport` first in `<head>`.
- `<title>` is mandatory; keep it under about 60 characters.
- `color-scheme` makes native controls and scrollbars follow light/dark with no extra CSS.
- Use `<search>` (✅) instead of `<div class="search">`: it carries the search landmark role implicitly.

## `<head>` Elements

| Tag | Purpose |
| :--- | :--- |
| `<meta>` | Metadata: `charset`, `viewport`, `description`, `robots`, `theme-color`, `color-scheme`, `text-scale`. |
| `<link>` | External resources: stylesheets, icons, preloads, canonical URL. |
| `<style>` | Embedded CSS. Prefer external files for caching. |
| `<script>` | Embedded/external JS, import maps, speculation rules, or JSON-LD data blocks. Use `defer`, `async`, or `type="module"` for JS. |
| `<noscript>` | Fallback when scripting is off. |
| `<base href>` | Base for every relative URL, including bare `#fragment` links. One per document. |
| `<template>` | Inert fragment, cloned by JS. Basis of Web Components and Declarative Shadow DOM. |

### `<script>` Attributes

| Attribute | Meaning |
| :--- | :--- |
| `src` | External file. |
| `defer` | Parallel download, runs after parsing, keeps order. Default choice. |
| `async` | Parallel download, runs as soon as ready, no order. For independent scripts like analytics. |
| `type="module"` | ES module. Deferred automatically. |
| `type="importmap"` | ✅ (Widely available since Sep 2025). Maps bare specifiers to URLs. Multiple import maps merge (Chrome 133+, Safari 18.4+) and support an `"integrity"` key for module SRI, but each map must still appear before any module script importing a specifier it defines. |
| `type="application/ld+json"` | ✅ Inert data block for Schema.org structured data (SEO). Not executed as JS. |
| `type="speculationrules"` | ⚗️ Chromium-only. See Speculation Rules below. |
| `crossorigin`, `integrity` | CORS and Subresource Integrity hash (`sha384-…`). Integrity needs CORS for cross-origin files. |
| `fetchpriority` | `high`, `low`, or `auto`. 🆕 (Newly available since 29 Oct 2024; Widely expected Apr 2027). |
| `blocking="render"` | 🟡 Blocks rendering until the script runs (Chrome/Edge 105+, Safari 18.2+; Firefox not yet shipped). Measure Core Web Vitals first. |
| `nomodule` | Only for browsers without module support. |
| `nonce` | CSP nonce. |

### `<link>` `rel` Values & Resource Hints

| `rel` | Purpose | Cost |
| :--- | :--- | :--- |
| `stylesheet` | CSS file. | — |
| `dns-prefetch` | DNS only. Lighter than `preconnect`. | Very low |
| `preconnect` | DNS + TCP + TLS to a third-party origin now. Dropped if unused for ~10s. | Low |
| `preload` | Fetch a known-needed resource early. Needs `as=`. For responsive images also set `imagesrcset` and `imagesizes`. | Medium |
| `prefetch` | Low-priority fetch for a likely next document/navigation. | Low to medium |
| `modulepreload` | Preload an ES module and its dependencies. | Medium |
| `expect` | 🟡 Hold first paint until a selector-matched element exists (Chrome/Edge 124+, Safari 18.2+; Firefox unsupported). | Varies |
| `icon`, `apple-touch-icon`, `manifest` | Favicon, iOS home-screen icon, PWA manifest. | — |
| `canonical` | Preferred URL for SEO. | — |
| `alternate` | Feeds and `hreflang` translations. | — |

Other `<link>` attributes: `href` (required), `as`, `media`, `crossorigin`, `fetchpriority`, and `blocking="render"` (🟡 Chrome/Edge 105+, Safari 18.2+; Firefox positive / Interop 2026, not yet shipped).

> `<meta name="view-transition">` is obsolete and does nothing. Opt in with the CSS at-rule `@view-transition { navigation: auto; }`.

## Meta Tags, SEO & Social

| Tag / Key | Notes |
| :--- | :--- |
| `description` | Search snippet, about 150–160 characters. |
| `robots` | `index`, `noindex`, `follow`, `nofollow`, `noarchive`, `nosnippet`. |
| `theme-color` | Browser UI colour. Add a `media` attribute for separate light and dark values. |
| `color-scheme` | `light dark`. Pairs with CSS `light-dark()`. |
| `text-scale` | 🟡 `<meta name="text-scale" content="scale">` opts into OS/mobile user text-size scaling so root `rem` sizing respects accessibility font settings. |
| `viewport` (`interactive-widget`) | 🟡 Controls how mobile virtual keyboards resize the viewport (e.g. `interactive-widget=resizes-visual`). Landed in Safari 27.3 Beta (16 Nov 2026). |
| `keywords` | Ignored by search engines. Skip it. |
| `http-equiv="refresh"` | Avoid: bad for accessibility. |

```html
<meta property="og:title" content="Page Title" />
<meta property="og:description" content="Short description." />
<meta property="og:image" content="https://example.com/og.jpg" />
<meta property="og:url" content="https://example.com/page" />
<meta property="og:type" content="website" />
<meta name="twitter:card" content="summary_large_image" />
<script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Page Title",
    "url": "https://example.com/page"
  }
</script>
```

- OG image: `1200×630`, under 1 MB. `twitter:title`, `twitter:description`, and `twitter:image` fall back to the `og:` tags when absent.

## Speculation Rules (⚗️ Chromium-Only)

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

- `prefetch` downloads the document only. `prerender` loads and runs it in a hidden tab, so it costs much more.
- `eagerness`: `immediate`, `eager`, `moderate`, `conservative`.
- Never speculate URLs with side effects on GET (logout, add to cart, delete).
- Firefox and Safari ignore the script silently. Feature-detect Speculation Rules with `HTMLScriptElement.supports('speculationrules')`, and fall back to `<link rel="prefetch">` (feature-detected with `link.relList.supports('prefetch')`) on hover.

## View Transitions

- **Same-document 🆕** (since 14 Oct 2025, Firefox 144): `document.startViewTransition(() => updateDOM())`. The `:active-view-transition` pseudo-class is 🆕 too (Jan 2026).
- **Cross-document 🟡** (Chrome 126+, Safari 18.2+; Firefox missing): both pages opt in with CSS:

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

- Same-origin MPA navigations—including links, back/forward, and script-triggered MPA navigations like `location.href`—can trigger cross-document transitions. Cross-origin navigations, form POSTs, and SPA `history.pushState` updates do not.
- Two visible elements with the same `view-transition-name` on one page cancel the transition; keep names unique.
- `pageswap` and `pagereveal` let you customize or cancel transitions. A 4-second timeout applies.
