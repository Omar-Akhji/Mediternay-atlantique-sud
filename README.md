# Mediterany Atlantic Sud

Multilingual private Morocco travel catalog built with Astro 7.5, Lumos for Astro, Vue 3 islands,
and TypeScript 6 across English (`/`), French (`/fr`), Spanish (`/es`), and German (`/de`).

## Commands

Use **Bun** exclusively:

- `bun install` — install dependencies
- `bun run dev` — start the Astro dev server (`bunx astro dev --background` for background mode)
- `bun run build` — build prerendered pages plus the standalone Node server into `dist/`
- `bun run start` — run the built Node server (`dist/server/entry.mjs`)
- `bun run preview` — preview the built site locally
- `bun run check` — run `astro check && tsc --noEmit`
- `bun run lint` — run `oxlint`, `biome check`, `eslint`, and `stylelint`
- `bun run format:check` / `bun run format` — verify or apply Biome formatting
- `bun run test` — run Vitest unit and Astro Container tests
- `bun run test:e2e` — run Playwright end-to-end tests
- `bun run validate` — full pre-ship gate (`format:check`, `lint`, `check`, `test`, `build`)

## Architecture

- `src/pages/[...locale]/` — localized prerendered routes
- `src/pages/api/` — on-demand Nodemailer endpoints (`contact`, `booking`, `custom-trip`, `health`)
- `src/lib/` — server-only form validation, rate limiting, and SMTP mailer
- `src/middleware.ts` — security response headers for non-prerendered routes
- `src/content/` — Content Layer collections (`tours`, `excursions`, `destinations`, `gateways`,
  `transfers`, `fleet`, `blog`) and i18n JSON dictionaries (`src/content/i18n/`)
- `src/components/` — Lumos primitives, global chrome (`src/components/global/`), content blocks,
  and Vue interactive islands (`src/components/islands/`)
- `src/data/` — structural domain data constants
- `src/i18n/` — locale configuration, formatting, and Zod schema validation
- `src/scripts/` — bundled browser scripts and Custom Elements
- `src/styles/` — Lumos four-layer CSS tokens and utilities (`base`, `patterns`, `components`,
  `utilities`)
