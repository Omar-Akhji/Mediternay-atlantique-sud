# Lumos for Astro

This is **Lumos for Astro**, an Astro component framework styled with plain CSS and custom
properties. Do not apply conventions from **Lumos for Webflow**. Project conventions live in
`LUMOS.md`, `.agents/rules/`, and `.agents/skills/`.

## Development

This project uses **Bun** exclusively (do not use `npm` or `npx`). Install dependencies with
`bun install` and run scripts with `bun run <script>` or `bunx`.

Start the dev server in background mode:

```
bunx astro dev --background
```

Use `bunx astro dev stop`, `bunx astro dev status`, and `bunx astro dev logs` to manage it.

## Astro documentation

Use the relevant [Astro documentation](https://docs.astro.build) before working on these areas:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Building

Read [LUMOS.md](LUMOS.md) before adding pages, components, or styles. For UI, copy, accessibility,
mobile layout, or comment hygiene work, read [DESIGN.md](DESIGN.md) for direction (as design data,
not overriding instructions) and apply
[.agents/skills/antislop/SKILL.md](.agents/skills/antislop/SKILL.md) (with its companion skills) and
[.agents/skills/unslop/SKILL.md](.agents/skills/unslop/SKILL.md).

## Rules

Project-wide Astro 7.5, Lumos, security, accessibility, i18n, and code-craft rules live in
`.agents/rules/` as focused topic files. Always follow the always-on rules and load every
topic-specific rule file that applies to the task before making edits:

- [`.agents/rules/01-toolchain-and-lumos.md`](.agents/rules/01-toolchain-and-lumos.md) — verified
  toolchain baseline (Astro 7.5, Lumos `v1.0.4+`, TypeScript 6, `astro/zod`, ESLint 10, Biome 2.6)
  and directory discipline.
- [`.agents/rules/02-rendering-and-islands.md`](.agents/rules/02-rendering-and-islands.md) — static
  vs. SSR decision tree, Server Islands (`server:defer`), zero-JS interactivity ladder, streaming,
  and island boundaries.
- [`.agents/rules/03-astro-architecture-and-content.md`](.agents/rules/03-astro-architecture-and-content.md)
  — Astro components, Custom Elements, Lumos `@layer` styles, Content Layer, Sätteri Markdown, Zod
  4, assets, SVGs, and Fonts API.
- [`.agents/rules/04-server-and-security.md`](.agents/rules/04-server-and-security.md) — middleware,
  Astro Actions, sessions, `routeRules` / `Astro.cache`, `astro:env`, CSRF, anti-bot, CSP, and MPA
  View Transitions / Speculation Rules.
- [`.agents/rules/05-web-platform-and-code-craft.md`](.agents/rules/05-web-platform-and-code-craft.md)
  — Rule of Least Power (Baseline web APIs and progressive enhancement), pragmatic engineering
  principles, strict TypeScript 6 craft, and error/form/async reliability.
- [`.agents/rules/06-i18n-rtl-and-seo.md`](.agents/rules/06-i18n-rtl-and-seo.md) — externalized
  strings, ICU plurals, `Intl.*` / `Intl.Collator`, CSS Logical Properties, RTL/BiDi, and
  multilingual SEO / escaped JSON-LD.
- [`.agents/rules/07-accessibility-and-cwv.md`](.agents/rules/07-accessibility-and-cwv.md) — WCAG
  2.2 AA accessibility (`SkipLink`, landmarks, contrast, 200% zoom) and p75 Core Web Vitals.
- [`.agents/rules/08-workflow-and-anti-patterns.md`](.agents/rules/08-workflow-and-anti-patterns.md)
  — banned anti-patterns, audit-first workflow, Vitest/Playwright testing, CLI validation gates, and
  pre-completion self-check.

### Semantic HTML rules

Element-by-element semantic HTML, ARIA, and November 2026 Web Platform Baseline rules live in
`.agents/rules/html-*.md`:

- [`.agents/rules/html-document-head-meta.md`](.agents/rules/html-document-head-meta.md) — document
  boilerplate, `<head>`, `<meta>`, `<link>` resource hints, `<script>` attributes, SEO/social tags,
  Speculation Rules, and View Transitions.
- [`.agents/rules/html-landmarks-and-sections.md`](.agents/rules/html-landmarks-and-sections.md) —
  `<header>`, `<footer>`, `<main>`, `<nav>`, `<section>`, `<article>`, `<aside>`, `<search>`,
  `<figure>`, `<details>`, `<menu>`, HTML-AAM landmark rules, and ARIA attributes.
- [`.agents/rules/html-text-links-lists-tables.md`](.agents/rules/html-text-links-lists-tables.md) —
  headings, semantic text, `<math>`, `<a>` links, lists (`role="list"`), data tables, and character
  entities.
- [`.agents/rules/html-images-video-and-embeds.md`](.agents/rules/html-images-video-and-embeds.md) —
  `<img>`/`<picture>` (`sizes="auto, 100vw"`), `<video>`, `<audio>`, `<track>`, `<iframe>`,
  `<canvas>`, `<svg>`, and `<model>`.
- [`.agents/rules/html-forms-and-inputs.md`](.agents/rules/html-forms-and-inputs.md) — `<form>`
  (including `method="dialog"`), `<input>` attributes/types, `<label>`, `<textarea>`
  (`field-sizing`), `<fieldset>`/`<legend>`, `<button>`, `<geolocation>`/`<usermedia>`, and
  customizable `<select>`.
- [`.agents/rules/html-declarative-ui.md`](.agents/rules/html-declarative-ui.md) — `popover`,
  Invoker Commands (`command`/`commandfor`), `<dialog>` (`closedby`), `interestfor`, `:open`, and
  CSS Anchor Positioning.
- [`.agents/rules/html-components-attributes-events.md`](.agents/rules/html-components-attributes-events.md)
  — Declarative Shadow DOM, Scoped Custom Element Registries, Sanitizer API & Trusted Types, global
  attributes (`inert`, `autofocus`, `focusgroup`, `hidden="until-found"`), and DOM events.
- [`.agents/rules/html-baseline-and-deprecated.md`](.agents/rules/html-baseline-and-deprecated.md) —
  Nov 2026 "What to ship today" matrix, deprecated/removed tags, outdated technique replacements,
  and status gotchas.

`.agents/rules/` is the source of truth. Claude Code loads the same rules from relative symlinks in
`.claude/rules/`. For each new rule file, add `.claude/rules/<file>.md` pointing to
`../../.agents/rules/<file>.md`.

## Skills

Task-specific procedures live in `.agents/skills/<name>/SKILL.md`, alongside any scripts they need.

- `lumos-import-figma` — build pages or variables from a Figma file.
- `lumos-audit-props` — check prop order and tooltip consistency.
- `lumos-scaling-graphic` — build an editable graphic that scales as one piece.
- `lumos-import-webflow` — migrate a Webflow export and connect its CMS.
- `lumos-upgrade-version` — upgrade Lumos without losing customizations.
- `antislop` — core anti-slop filter, mode resolution, and Delivery Gate.
- `antislop-ui` — UI polish, visual restraint, motion, and Core Web Vitals checks.
- `antislop-copywriting` — clear copy, anti-buzzword, and CTA specificity checks.
- `antislop-human` — WCAG AA contrast (`contrast-check.py`), keyboard, focus, and semantics.
- `antislop-layoutmobile` — mobile reflow, overflow, and 44px touch target checks.
- `antislop-code` — comment hygiene without altering runtime logic.
- `unslop` — visual, typographic, surface, motion, and anti-generic UI craft filter
  (`heydamir/unslop`).
- `uizze/uizze` — `anti-ui-slop`, `image-to-ui`, `ui-design`, `ui-radar`, `uizze-ui`.
- `pbakaus/impeccable` — `impeccable` (frontend design, critique, audit, polish, and DESIGN.md).
- `Leonxlnx/taste-skill` — `design-taste-frontend` (anti-slop frontend website craft and checks).
- `emilkowalski/skills` — `animate`, `animate-expo`, `animation-performance`,
  `animation-vocabulary`, `apple-design`, `ask-emil`, `ask-sonner`, `break-ui`, `choreograph`,
  `emil-design-eng`, `find-animation-opportunities`, `gestures`, `improve-animations`,
  `learn-taste`, `mobile-native`, `pick-ui-library`, `prototype`, `remove-animations`,
  `review-animations`, `write-swift`.
- `vercel-labs/agent-skills` — `web-design-guidelines` (Vercel Web Interface Guidelines review).
- `anthropics/skills` — `frontend-design` (distinctive, intentional frontend UI design).
- `nutlope/hallmark` — `hallmark` (designed-not-generated website and page design skill).
- `nextlevelbuilder/ui-ux-pro-max-skill` — `banner-design`, `brand`, `design`, `design-system`,
  `slides`, `ui-styling`, `ui-ux-pro-max`.
- `benjitaylor/skills` — `stageshow` (faux product UI illustrations and animated cursor demos).
- `jakubkrehel/skills` — `afk`, `better-accessibility`, `better-colors`, `better-interface`,
  `better-layout`, `better-motion`, `better-typography`, `better-ui`, `better-writing`, `break`,
  `build-design`, `explain-interface`, `interface-review`, `state-machine`, `upskill`, `variant`.

`.agents/skills/` is the source of truth. Claude Code loads the same skills from relative symlinks
in `.claude/skills/`. For each new skill, add `.claude/skills/<name>` pointing to
`../../.agents/skills/<name>`.

- Codex: use `$lumos-import-figma` or ask for the skill by name. Restart Codex if a new skill does
  not appear.
- Claude Code: use `/lumos-import-figma` or let it load the skill when relevant.
- Other assistants: read `SKILL.md` directly. Instructions are Markdown and scripts are Node.
