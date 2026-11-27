# Lumos for Astro

This is **Lumos for Astro**, an Astro component framework styled with plain CSS and custom
properties. Do not apply conventions from **Lumos for Webflow**. Project conventions live in
`LUMOS.md` and `.agents/skills/`.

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

`.agents/skills/` is the source of truth. Claude Code loads the same skills from relative symlinks
in `.claude/skills/`. For each new skill, add `.claude/skills/<name>` pointing to
`../../.agents/skills/<name>`.

- Codex: use `$lumos-import-figma` or ask for the skill by name. Restart Codex if a new skill does
  not appear.
- Claude Code: use `/lumos-import-figma` or let it load the skill when relevant.
- Other assistants: read `SKILL.md` directly. Instructions are Markdown and scripts are Node.
