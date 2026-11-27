---
trigger: always_on
description: Rule of Least Power (native HTML/CSS/Web Platform APIs before JS), pragmatic engineering principles, strict TypeScript 6 craft, error handling, and async/form reliability.
---

# Native Web Platform & Core Code Craft

## Rule of Least Power: Modern Native Web Platform First

Never write JS/TS or add a dependency when HTML, CSS, or native Web APIs solve the problem. Respect actual browser Baseline status:

- **Baseline Ready (Use Directly):** Modals (`<dialog>` + `::backdrop` + Invoker Commands `commandfor`/`command`), popovers/tooltips (Popover API + CSS Anchor Positioning), accordions (`<details name="group">`), CSS Scroll-Driven Animations (`animation-timeline: view()`/`scroll()`), Container Queries (`@container`), Container Style Queries, CSS Subgrid, CSS `@scope`, `:has()`, `field-sizing: content`, `@starting-style` (entry), native HTML5 validation (`:user-invalid`/`:user-valid`), native CSS Nesting, `@layer` (aligned with Lumos's Base/Patterns/Components/Utilities layers), `:where()`, `color-scheme: light dark` on `:root` (prevents dark-mode FOUC), `oklch()`, `color-mix()`, `light-dark()`, `accent-color`, `text-wrap: balance`/`pretty`. Avoid Sass/SCSS, Tailwind, or CSS-in-JS.
- **Limited Availability (Progressive Enhancement Required — Never Assume Full Support):**
  - `closedby="any"` on `<dialog>` (not in shipping Safari as of Nov 2026): feature-detect `'closedBy' in HTMLDialogElement.prototype` and provide a tiny JS backdrop-click fallback when light-dismiss is required on iOS/Safari.
  - `interpolate-size: allow-keywords` (Limited Availability—not yet Baseline in shipping Safari/Firefox): wrap in `@supports` (instant open fallback).
  - `transition-behavior: allow-discrete` (exit behind flag in Firefox): treat as enhancement only.
  - `@view-transition`, Speculation Rules (`prerender`), and Customizable `<select>` (`appearance: base-select`): layer progressively with `@supports` and working native defaults.
  - Avoid `hidden="until-found"` (unsupported in Safari)—prefer `<details>`.
- **Native JS / Runtime APIs (Zero Utility Bloat):** Prefer `structuredClone()`, `.toSorted()`/`.toReversed()`/`.toSpliced()`/`.with()`, `Object.groupBy()`/`Map.groupBy()`, native `Set` operations (`.union()`, `.intersection()`, `.difference()`), `Temporal` (native in Node 26 server; check/polyfill on client), `Intl.*`, `crypto.randomUUID()`, `URL.parse()`/`canParse()`/`URLSearchParams`, and `AbortController`/`AbortSignal.timeout()` over lodash/moment/uuid.

## Pragmatic Engineering Principles (Tools, Not Dogma)

- **KISS:** Choose the most direct, readable solution; reject clever one-liners and unnecessary patterns.
- **YAGNI:** Build only what is required today; zero speculative flags or "future-proof" abstractions.
- **DRY (Rule of Three):** Single source of truth for real business rules, but avoid premature abstraction—keep coincidental similarities separate until a genuine shared rule repeats three times.
- **Locality of Behavior (LoB):** Keep code that changes together close together; do not shatter one feature across dozens of micro-files.
- **Composition Over Inheritance:** Prefer small composable functions/components over deep class hierarchies.
- **Parse, Don't Validate:** Parse untyped external inputs (API, forms, URLs, env) *once* at the boundary with `astro/zod` into trusted domain types; never scatter repetitive checks inside internal logic.
- **SOLID (Pragmatic):** **SRP** (one clear responsibility/reason to change), **OCP** (extend via composition/config), **LSP** (variants honor base contracts), **ISP** (small focused props/interfaces), **DIP** (depend on abstractions/injected services for testability).

## Code Craft, TypeScript 6 & Reliability

- **Strict Types & Illegal States:** Zero `any` (use `unknown` and parse/narrow). Make illegal states unrepresentable with discriminated unions (`{ status: 'idle' } | { status: 'loading' } | { status: 'success'; data: T } | { status: 'error'; message: string }`) instead of loose booleans. Prefer `as const` + literal unions over `enum`.
- **Naming & Structure:** Explicit intent-revealing names (`calculateDiscountedTotal`, `isAvailable`), zero vague abbreviations (`t`, `calc`, `data`, `temp`), zero magic numbers/strings. Keep functions small, single-level-abstraction, and flat via **Guard Clauses / Early Returns**. Ban boolean flag parameters (`render(x, true, false)`) and cap positional params at 3 (use a typed options object). Separate pure logic from side effects.
- **Hygiene & Logging:** Prefer `const`, immutability, and named exports. Avoid circular deps, bloated `index.ts` barrel files, dead/commented-out code, and stray `console.log` statements in production code. **Never log PII, cookies, tokens, or secrets** in server logs. Comments explain **WHY** (constraints, quirks, trade-offs), never **WHAT**.
- **Errors, Forms, Async & Performance:** Never swallow errors (`catch {}`); preserve causes (`new Error('...', { cause: err })`). Resilient forms must prevent duplicate in-flight submits, preserve user input on error, and move focus to status messages. Pass `AbortSignal`/timeouts to async calls and ignore stale responses. Use `Map`/`Set` O(1) lookups over O(n²) loops, parameterized queries, strict output escaping, zero hardcoded secrets, and justify every dependency.
