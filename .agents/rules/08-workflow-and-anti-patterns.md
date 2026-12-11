---
trigger: always_on
description: Banned anti-patterns, mandatory inspection/planning workflow, Vitest/Playwright testing, CLI verification gates, and pre-completion self-check.
---

# Banned Anti-Patterns, Workflow & Verification Gates

## Banned Anti-Patterns (Never Do These)

1. Flipping a static page to SSR for client interactivity, or hydrating `client:*` just to fetch server data belonging in `server:defer`.
2. Wrapping a whole page/layout in a framework component or provider, or defaulting to `client:load` below the fold.
3. Sequential `await` waterfalls in layout frontmatter instead of `Promise.all()` or leaf-component streaming.
4. Putting local UI/content images in `public/` instead of `src/assets/`, or leaving `image.remotePatterns` overly permissive.
5. Using `is:inline` / `define:vars` on `<script>` when a bundled `<script>` + Custom Element works.
6. Writing inline `style="..."` attributes (including un-audited Lumos starter bindings) or unconfigured `<style define:vars>` under strict `security.csp: true`, or injecting unescaped JSON-LD (`<` -> `\u003c`) into `set:html`.
7. Installing Tailwind CSS, Sass/SCSS, or competing CSS frameworks alongside Lumos; overwriting `LUMOS.md`, `AGENTS.md`, `.agents/skills/`, `.claude/`, or `.prettierignore` blindly; duplicating Lumos's built-in primitives or dropping their `render` prop convention; leaving `.astro` `<style>` rules unlayered (silently breaking Lumos `@layer utilities`); fighting layers with `!important`; using pure `vw` fluid type formulas that break 200% zoom; or hardcoding magic spacing/color/font values instead of Lumos Design Tokens.
8. Importing `z` from `astro:content`/`astro:schema`, using `src/content/config.ts`, legacy `type: 'content'`, removed `<ViewTransitions />`, or removed Astro 6 transition constants.
9. Accessing headers/cookies/sessions in `src/middleware.ts` without guarding `if (context.isPrerendered)`.
10. Mounting `actions()` or `pages()` before `middleware()` in `src/fetch.ts` (`astro/hono`), or accepting public form submissions without server-side anti-bot verification and rate limiting.
11. Using `*` wildcards in `routeRules`, forgetting `Astro.cache.set(false)` on auth/cookie pages, or trusting `astro dev` for CSP/cache verification.
12. Combining `experimental.clientPrerender: true` or `<ClientRouter />` with built-in `security.csp: true`.
13. Leaving `session.ttl` unset (`Infinity`) or omitting `session: false` on sessionless SSR apps.
14. Installing ESLint-9-only `eslint-plugin-jsx-a11y` instead of `eslint-plugin-jsx-a11y-x` on ESLint 10; using `css/require-baseline` or leaving `css/use-baseline` / `baseline-js/use-baseline` at default `"widely"`; running `baseline-js` over server-only Node 26 files; abandoning Astro Fonts API over `@eslint/css` `--font-*` warnings; omitting `eslint-config-prettier`; relying on `closedby="any"` without a Safari fallback; or using Satori for Arabic/RTL OG images.
15. Upgrading Astro 7.5 projects to TypeScript `7.x`, logging PII/tokens, leaving stray `console.log`s, swallowing errors, concatenating translated strings, using physical directional CSS (including un-audited Lumos starter files), or shipping `any`.

## Mandatory Workflow, Testing & Verification Gates

1. **Inspect & Audit First:** Read `LUMOS.md`, `.agents/skills/`, `.claude/`, `package.json`, `astro.config.*`, `src/content.config.ts`, `src/env.d.ts`, relevant callsites, and existing Lumos token/layer stylesheets. Preserve healthy conventions; never hallucinate unavailable APIs or silently delete tests/working logic.
2. **Plan Before Large Refactors & Boy Scout Hygiene:** Briefly list violations, plan, and trade-offs before multi-file edits. Keep diffs scoped and minimal, leaving every touched file slightly cleaner without introducing unrelated scope creep.
3. **Testing:**
   - **Vitest 5.1:** Unit-test pure logic, `astro/zod` boundary schemas, `Intl.*`/`Intl.Collator`, and `Temporal` (`vi.setSystemTime`), plus `.astro` components via Astro's Container API (`experimental_AstroContainer` with `renderToString()` and `renderComponent()` via `?container`).
   - **Playwright E2E (against `astro build && astro preview`):** Fail on any `securitypolicyviolation` or console error; verify CSP headers, caching, WCAG 2.2 keyboard/contrast a11y (including `SkipLink` and 200% zoom), RTL layout, reciprocal `hreflang`/canonicals, JS-disabled progressive forms, Safari dialog fallback, and `astro:page-load` idempotency (if using `ClientRouter`).
4. **Agent Dev & CLI Ship Gate:** Use Astro 7's background dev commands (`bunx astro dev --background`, `status`, `logs`, `stop`). Before finishing any task, run the workspace validation gate (`bun run validate` — covering format check, lint, `astro check`, `tsc --noEmit`, and `astro build`, plus `bunx vitest run` when Vitest is installed; diagnose slow builds with `bunx astro build --timings`).
5. **Pre-Completion Self-Check:** Before responding, audit every change against these 7 questions:
   - Does it comply with Astro 7.5, Lumos `v1.0.4+` (4 `@layer`s, `render` prop, built-in primitives, no overwrites), TypeScript 6, `astro/zod` (Zod 4), and ESLint 10?
   - Could any SSR route stay Static, or could any client JS / hydrated island be replaced by static `.astro` markup, a bundled Custom Element `<script>`, or native HTML/CSS/Web Platform APIs?
   - Are Limited Availability features (`closedby="any"`, `interpolate-size`, `@view-transition`, Speculation Rules) progressively enhanced with safe fallbacks?
   - Are all user-facing strings externalized, ICU-pluralized, sorted with `Intl.Collator`, formatted via `Intl.*`, and styled with CSS Logical Properties for full RTL/LTR parity?
   - Is untyped external data parsed once at the boundary via `astro/zod`, and are illegal states prevented with strict TypeScript 6 types?
   - Are functions small, flat (guard clauses), free of boolean flags, and free of speculative code (YAGNI) or premature abstraction (over-DRY)?
   - Are WCAG 2.2 AA accessibility, p75 Core Web Vitals, CSP/CSRF/anti-bot security, resilient form handling, and localized SEO fully upheld?
