---
trigger: model_decision
description: Apply when building or refactoring Astro components, client scripts, Custom Elements, Lumos CSS layers, routes, Content Layer collections, Zod 4 schemas, images, SVGs, or Astro Fonts API.
---

# Astro 7.4 Components, Styles, Content & Assets

## Components, Scripts & Lumos CSS Architecture

- **Server-Only Frontmatter:** Keep data fetching, secrets, and heavy computation in `---` fences; never import browser-only packages there.
- **Typed Contracts & Slots:** Declare `interface Props` (extending `HTMLAttributes<'tag'>` or `ComponentProps<typeof Comp>` from `astro/types`). Support Lumos's `render` prop convention on reusable UI components, guard optional slots with `Astro.slots.has('name')` (or `slotContent` from `@/utils/slots.ts` for required Lumos slots per `LUMOS.md`), use `<Fragment slot="name">`, and use `class:list`.
- **Rust Compiler & Whitespace:** Close all HTML tags cleanly. Because `compressHTML` defaults to `'jsx'` (stripping newlines between adjacent inline elements), keep inline text + elements on one line or add explicit `{" "}`.
- **Bundled `<script>` & Custom Elements:** Prefer bare `<script>` tags (compiled TS, bundled, deduplicated). Avoid `is:inline` and `define:vars` on `<script>` (opts out of TS/bundling/deduplication; reserve `is:inline` strictly for tiny pre-paint snippets or external tags). Pass server data via a Custom Element (`class Widget extends HTMLElement`) + `data-*` attributes (`this.dataset.*`, never secrets, parse JSON with `astro/zod`), scope DOM queries to `this.querySelector()`, clean up timers/listeners/`AbortController` in `disconnectedCallback()`, and dynamic-`import()` heavy client libraries.
- **Lumos Layers, Scoped `<style>` & Inline Style CSP Rule:**
  - Keep `@layer base, patterns, components, utilities;` declared at the top of the entry stylesheet. Consume Lumos Design Tokens and `rem`-anchored fluid scales instead of hardcoding magic spacing, font-size, or color values.
  - **Layer `.astro` `<style>` blocks:** Because unlayered CSS always overrides `@layer` rules, wrap component rules inside `.astro` `<style>` blocks in `@layer components { ... }` (or `@layer patterns`) so Lumos `@layer utilities` always overrides cleanly without `!important`.
  - Avoid `is:global` outside Lumos global stylesheets / Lumos component conventions (`LUMOS.md`) and anchor `:global()` inside a wrapper (`.prose :global(h2)`).
  - Under strict `security.csp: true`, **avoid inline `style="..."` attributes and `<style define:vars>`** (Astro's CSP hashes `<style>` blocks, not HTML `style` attributes); prefer Lumos utility/token classes, `class:list`, or `data-*` selectors, or—if dynamic style attributes are unavoidable—relax only `style-src-attr` via `{ resource: "'unsafe-inline'", kind: "attribute" }`.

## Routing, Content Layer, Sätteri Markdown & Zod 4

- **URL Hygiene & Routes:** Always set `site` and one explicit `trailingSlash` policy (`'never'` or `'always'`) in `astro.config.*`. In `getStaticPaths()`, fetch once and pass `props`, use `paginate()`, and avoid `%` or `\` in params. Ship custom `404.astro` (and `500.astro` for SSR). In API endpoints (`src/pages/api/*.ts`), parse inputs with `astro/zod`, return explicit `Response` headers/status, and never leak stack traces.
- **Content Layer (`src/content.config.ts`):** Define static collections with `defineCollection()`, explicit loaders (`glob()`, `file()`), `astro/zod`, `reference()`, `image()`, and `render(entry)` from `astro:content`. Never use legacy `src/content/config.ts`, `type: 'content'`, or `layout` frontmatter with `glob({ deferRender: true })`. Use **Live Content Collections** (`getLiveEntry`) for dynamic CMS/API data and pass `cacheHint` to `Astro.cache.set()`.
- **Sätteri Markdown/MDX:** Astro 7 uses Rust Sätteri by default (`@astrojs/markdown-remark` is unbundled); avoid legacy remark/rehype plugins unless explicitly required under `markdown.processor`.
- **Zod 4 (`astro/zod`) Idioms:** Prefer top-level format validators (`z.email()`, `z.url()`, `z.iso.datetime()`). Remember `.default()` requires the **output** type—use `.prefault()` when defaults must pass through `.transform()`. Under strict CSP, never call standalone Zod 4.6 `z.compile()` at runtime (use build-time `z.withParser()` or standard parsing).

## Assets, Responsive Images, SVGs & Built-in Fonts API

- **Images (`astro:assets`):** Store local images in `src/assets/`—reserve `public/` strictly for root static files (`robots.txt`, favicons, `manifest.webmanifest`, verification files). Use `<Image>` / `<Picture>` (or Lumos's `Img` primitive backed by `astro:assets`) with responsive `layout` (`constrained` | `full-width` | `fixed`; never mix `densities` with `layout`). Use `inferSize` for remote images when dimensions are unknown, and always supply explicit `alt` text (`alt=""` strictly for purely decorative images). Use Astro 7.4's split `image.service: { build, runtime }` for hybrid Sharp + edge CDN setups. Strictly allowlist `image.domains` / `image.remotePatterns` to prevent `/_image` open-proxy/SSRF abuse.
- **SVG Components:** Import `.svg` files directly as native Astro components (`import Icon from '../assets/icon.svg'`, or via Lumos's `Icon` primitive) with `aria-hidden="true"` when decorative—never `?raw` + `set:html`.
- **Built-in Fonts API:** Configure fonts in top-level `fonts` (`fontProviders.google()`, `.fontsource()`, `.local()`) and render `<Font cssVariable="--font-..." />` from `astro:assets` mapped directly into Lumos's typography Design Tokens (allowing/suppressing `css/no-invalid-properties` for `--font-*` in `@eslint/css`) for self-hosted, metric-adjusted, zero-CLS typography. Explicitly declare all required `weights`, `styles`, and `subsets` (only `400` loads by default), and **preload only the primary body font face** so fonts do not compete with LCP images.
