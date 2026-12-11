---
trigger: model_decision
description: Apply when deciding static vs SSR rendering, configuring Server Islands (server:defer), adding client:* framework islands, optimizing HTML streaming, or sharing state across islands.
---

# Rendering Strategy: Static vs. SSR vs. Server Islands vs. Client

In Astro, **where HTML is rendered** and **whether client JS runs** are independent per-page/per-component decisions. Never flip a static page to SSR for client interactivity, and never hydrate a client island just to fetch fresh server data.

## Project-Level `output` Mode

- **Default (`output: 'static'` — omit from config):** Best for content, marketing, catalogs, docs, and tourism/booking sites. Add an adapter and opt individual dynamic routes into SSR with `export const prerender = false` (pages/endpoints only; legacy `output: 'hybrid'` does not exist).
- **App-Heavy (`output: 'server'`):** Use ONLY when most routes are auth-gated, personalized, or unknown at build time; opt static pages back in with `export const prerender = true`.

## Axis 1: Per-Page Rendering Decision Tree (Stop at First Match)

1. **URL space unknown at build time** (search `?q=...`, arbitrary IDs, infinite filter combinations) -> **On-Demand SSR** (`export const prerender = false`), adding `routeRules` / `Astro.cache.set()` if public.
2. **Most of the page depends on cookies, auth, headers, or sessions** (account, dashboard, checkout, admin) -> **Uncached On-Demand SSR** (`prerender = false` + `Astro.cache.set(false)` / `Cache-Control: private, no-store`).
3. **Mostly identical page with 1–2 personalized or fresh widgets** (cart badge, auth nav, live seat count) -> **Static Page + Server Island (`server:defer`)** with a dimension-matched `<Fragment slot="fallback">` skeleton.
4. **Public data must update faster than rebuilds:**
   - Small, non-SEO snippet (exchange rate, spots left) -> **Static + Client `fetch()`** (or Server Island).
   - Core SEO content changing constantly (live inventory, news) -> **Cached On-Demand SSR** (`routeRules` / `Astro.cache.set()`) or **Live Content Collections**.
5. **Full-page zero-JS POST form response required** -> **On-Demand SSR** + Astro Actions (`<form method="POST" action={actions.x}>`); otherwise Static + JS-enhanced Action/endpoint.
6. **Everything else** -> **Static Prerendering (Default).**

| Mode | Enable With | Adapter | CDN Cacheable | Best For |
| :--- | :--- | :---: | :---: | :--- |
| **Static (SSG)** | Default (`prerender = true`) | No | Yes (full HTML) | Landing, tour/product pages, blogs, docs, legal |
| **Static + Client Fetch** | Static + `<script>` / island API call | No (external API) | Page yes | Live weather, exchange rates, small public counters |
| **Static + Server Island** | Static + `server:defer` (1–2 widgets) | Yes | Page yes | Auth nav, cart counter, live pricing on static pages |
| **Cached SSR** | `prerender = false` + `routeRules` / `Astro.cache` | Yes | Yes (SWR/tags) | Large dynamic catalogs, fast-changing CMS, public search |
| **Uncached SSR** | `prerender = false` + `Astro.cache.set(false)` | Yes | No (`private`) | Dashboards, checkout, profiles, admin, mutations |

## Axis 2: Zero-JS Interactivity Ladder (Stop at Highest Level That Works)

1. **Level 0 — Static `.astro` + Native HTML/CSS & Lumos (0 KB JS):** Modals, popovers, accordions, state styling, responsive containers, scroll animations, native HTML5 validation.
2. **Level 1 — Bundled `<script>` + Custom Elements (Tiny Vanilla TS, 0 KB Framework):** Theme/currency toggles, mobile nav, copy-to-clipboard, progressive form enhancement, lightweight client fetches, simple tabs.
3. **Level 2 — Hydrated Framework Island (`client:*`) / Client-Side TS:** Justified strictly for what browsers cannot handle declaratively:
   - Complex stateful business logic & UI (multi-step booking/date-range pricing calculators, interconnected multi-facet filters, cart state).
   - Data fetching, API mutations, and **real-time updates (WebSockets / SSE)**.
   - **Cross-field form validation** beyond native HTML5 constraints.
   - Rich interactive canvases, charts/maps, drag-and-drop, or custom editors.
   - **Pick the laziest hydration directive that works:**
     - `client:visible` *(tune `rootMargin`)* -> default below the fold.
     - `client:idle={{ timeout }}` -> non-urgent widgets (chat launcher, secondary modals).
     - `client:media="(...)"` -> viewport-exclusive controls.
     - `client:load` -> **only** immediate above-the-fold controls touched in second 1.
     - `client:only="framework"` -> last resort for browser-only APIs (WebGL, Mapbox/Leaflet); reserve fixed height to prevent CLS.

## Practical Decision Reference Patterns

- **Tour / Product Detail Page:** **Static (SSG)** for content/SEO + **Server Island (`server:defer`)** for live availability/personalized pricing + **`client:visible`** island only for an interactive date/guest booking widget.
- **Currency or Language Switcher on Static Pages:** **Static (SSG)** + **Bundled `<script>`** (or native locale URL links)—never SSR the whole page for a client toggle.
- **Contact / Inquiry Form:** **Static (SSG)** + native HTML5 validation + **Astro Action** (or **On-Demand SSR** if strict zero-JS full-page POST fallback is required).
- **Search / Multi-Filter Catalog Page:** **On-Demand SSR** (reading `Astro.url.searchParams` so results are bookmarkable and SEO-indexable) + **Cached SSR** if public.
- **User Account / Booking Management / Admin:** **On-Demand SSR** (`prerender = false`, uncached) + auth check in `src/middleware.ts`.

## Streaming, Slotting, Islands & Parallel Safety

- **Unlock HTML Streaming:** Never chain sequential top-level `await` calls in layout frontmatter. Parallelize with `Promise.all()` or push `await` into leaf `.astro` components.
- **Pass Static Children via `<slot />`:** When a `client:*` island wraps static markup (tabs, drawers, modals), pass inner `.astro` children through `<slot />` so they stay zero-JS HTML.
- **Decoupled Islands & State:** Never wrap a page/layout in a framework provider (context does not cross `.astro` boundaries). Group tightly coupled controls into one island, or share state across islands via **Nano Stores**, `CustomEvent`, or URL `searchParams`.
- **Serializable Island Props & Server Islands:** Pass only serializable props to client and server islands (primitives, plain objects, `Array`, `Map`, `Set`, `RegExp`, `Date`, `BigInt`, `URL`, `Uint*Array`, `Infinity`—never functions or circular references). Server Islands run in a separate request: **never** call `Astro.getActionResult()` inside `server:defer`. When a reverse proxy or routing setup requires a path other than `/_server-islands/`, configure Astro 7.5's `serverIslands.routePrefix` (must start and end with `/`; Astro prepends `base` automatically).
- **Parallel-Prerender Safety:** Never share mutable state via module-level variables across prerendered pages, and keep `getStaticPaths()` props strictly serializable.
