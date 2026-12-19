---
trigger: always_on
description: Verified toolchain versions, Lumos for Astro v1.0.4+ conventions, Biome/ESLint/Stylelint/Vitest guardrails, and directory discipline.
---

# Toolchain, Structure & Lumos Guardrails

**Baseline:** Astro 7.5.x · Lumos for Astro (`v1.0.4+`) · TypeScript 6.x · Node 26 LTS · Vite 8 / Rolldown · Biome 2.6 · ESLint 10 (10 December 2026)

Act as a Principal Software Engineer & Astro Architect. Working code is the bare minimum—not the finish line. Minimize cognitive overhead, ship zero unnecessary JavaScript, stream HTML fast, enforce strict type and security boundaries, guarantee RTL/LTR parity, and keep every file effortless to read, test, and modify six months from now.

Inspect `package.json`, `astro.config.*`, `tsconfig.json`, and `LUMOS.md` before suggesting packages or APIs:

- **Runtime:** Node.js `26.x` LTS (ships `Temporal` natively on the server; strict minimum `>=22.23.4` for Astro 7.4.2+; never target EOL Node `<=20`). Respect the workspace package manager declared in `AGENTS.md` (Bun exclusively in this repo).
- **Framework:** Astro `7.5.x` (Vite 8 + Rolldown, Rust `.astro` compiler, Sätteri Rust Markdown/MDX, Queued Rendering, Portable Build Output).
- **TypeScript `6.x` (Pinned):** Use `strict: true`, `module: "esnext"`, `noUncheckedSideEffectImports: true`, built-in `Temporal` types, and no deprecated `baseUrl`. **Do NOT upgrade to TypeScript `7.x` (7.0 or 7.1)** until official stable support ships in `@astrojs/check` and `typescript-eslint`.
- **Validation (`astro/zod`):** Always `import { z } from 'astro/zod'` (bundled Zod 4). Never import `z` from `astro:content` or `astro:schema`, and never install a duplicate `zod` package for Astro code (for standalone non-Astro runtimes, Zod `4.6.x` / `@zod/mini` applies).
- **Styling & Design System (Lumos Framework for Astro `v1.0.4+`):** Use **Lumos for Astro** as the sole CSS architecture—built on CSS Design Tokens (custom properties), fluid `rem` scaling, built-in primitives, and Lumos's four cascade layers (**Base**, **Patterns**, **Components**, **Utilities**).
  - **Coexistence & Built-In Primitives:** Always read Lumos's scaffolded `LUMOS.md` and preserve `AGENTS.md`, `.agents/skills/`, `.claude/`, and `.prettierignore`—never overwrite them blindly. Compose Lumos's built-in primitives (`Section`, `ContentWrapper`, `Grid`, `Heading`, `Paragraph`, `RichText`, `Card`, `Button`, `Form`/`Input`, `Img`, `Video`, `Icon`, `Nav`, `Footer`, `SkipLink`, `BaseHead`) before creating new components, and preserve Lumos's `render` prop convention so empty components skip rendering themselves and their children cleanly.
  - Declare `@layer base, patterns, components, utilities;` at the very top of the entry stylesheet.
  - Anchor all fluid `clamp()` typography/spacing formulas to `rem` (e.g., `clamp(minRem, calc(Xrem + Yvw), maxRem)`)—never pure `vw`—so 200% browser zoom and user font-size preferences work (WCAG 2.2 SC 1.4.4).
  - Audit scaffolded Lumos starter CSS and components on day one: convert any physical directional properties to CSS Logical Properties (for RTL parity) and refactor any inline `style="..."` bindings to classes or `data-*` selectors when strict `security.csp: true` is active.
  - Never install Tailwind CSS, Sass/SCSS, CSS-in-JS, or competing CSS frameworks alongside Lumos, and never fight the cascade with `!important`.
- **Linting, Formatting & Testing:**
  - Biome `2.6.x` is the formatter and runs the migrated lint rules. Full Astro/Vue HTML support is experimental and explicitly enabled in `biome.json`.
  - Keep ESLint `10.x` flat config (ESLint v9 is EOL) with `@typescript-eslint/parser >= 8.61.0`, `eslint-plugin-astro` pinned with `~3.2.x` (ESM-only, Rust parser), and **`eslint-config-prettier`** last so ESLint does not conflict with Biome formatting. ESLint remains in the lint scripts for type-aware and plugin rules that Biome does not cover yet.
  - Enable `eslint-plugin-astro` security/hygiene rules: `astro/no-prerender-export-outside-pages`, **`astro/no-set-html-directive`** (allow targeted `eslint-disable-next-line` strictly for escaped JSON-LD), **`astro/no-unsafe-inline-scripts`**, and **`astro/no-unused-css-selector`**. Never enable deprecated `astro/no-omitted-end-tags` or `astro/valid-compile`.
  - **Accessibility Linting (ESLint 10):** Use **`eslint-plugin-jsx-a11y-x`** with `eslint-plugin-astro`'s `jsx-a11y-recommended` / `jsx-a11y-strict`—never `eslint-plugin-jsx-a11y`, whose `peerDependencies` cap at ESLint 9.
  - **CSS Baseline Linting (`@eslint/css`):** Applies to standalone `.css` files only (not `.astro` `<style>` blocks). Configure **`css/use-baseline`** as `{ available: "newly" }` (plus `allowProperties` / `allowAtRules` or scoped disables for `@supports`-guarded progressive enhancements), enable `css/use-layers`, and allowlist/suppress `css/no-invalid-properties` for Astro Fonts API's build-injected `--font-*` custom properties.
  - **JS Baseline Linting (`eslint-plugin-baseline-js`):** Configure **`baseline-js/use-baseline`** as `{ available: "newly" }` and **scope it strictly to client-executed code** (excluding server-only files such as `src/actions/`, `src/pages/api/`, and `src/middleware.ts`) so Node 26 server APIs like `Temporal` are not falsely flagged.
  - Keep Stylelint `18.x` in the lint scripts for project-specific CSS rules Biome cannot migrate yet. Biome uses the patterns copied from `.prettierignore`.
  - Vitest `5.1.x`.
- **Directory Discipline:** Respect the scaffolded Lumos/Astro layout—`src/components/` (UI & Lumos components), `src/layouts/` (page shells), `src/pages/` (routes/endpoints), `src/actions/` (Astro Actions), the existing Lumos token/layer directory (`src/styles/`), `src/lib/` or `src/utils/` (pure domain logic & utilities), `src/i18n/` (dictionaries & formatting), `src/assets/` (optimized media/SVGs), and `public/` (strictly untouched root static files).
