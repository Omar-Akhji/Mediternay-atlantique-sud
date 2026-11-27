---
trigger: model_decision
description: Apply when building or auditing UI markup, landmarks, keyboard navigation, contrast, typography scaling, motion preferences, images, third-party embeds, or Core Web Vitals.
---

# Accessibility (WCAG 2.2 AA) & Core Web Vitals

## Accessibility (WCAG 2.2 AA)

- Provide a keyboard-accessible **"Skip to main content"** link (use Lumos's built-in `SkipLink` primitive) targeting `<main id="main-content">`.
- Use semantic landmarks (`<header>`, `<nav>`, `<main>`, `<search>`, `<article>`, `<footer>`) with unique `aria-label`s when repeated.
- Maintain a single `<h1>` and unbroken heading hierarchy.
- Use `<button type="button">` for actions and `<a href>` for navigation.
- Apply native `inert` behind open overlays.
- Preserve visible `:focus-visible` rings.
- Keep touch targets `>= 24×24px` (ideally `44×44px`).
- Enforce minimum contrast ratios (**`>= 4.5:1`** normal text, **`>= 3:1`** large text, UI controls, and focus indicators) across all Lumos Design Tokens and light/dark themes.
- Ensure `rem`-anchored fluid type scales cleanly to 200% zoom (WCAG 2.2 SC 1.4.4).
- Honor `prefers-reduced-motion` and `prefers-contrast`.

## p75 Core Web Vitals (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`)

- Prevent CLS with explicit dimensions / `astro:assets` responsive layouts, Astro Fonts API, and dimension-matched Server Island fallbacks.
- Set hero/LCP image to `loading="eager"` + `fetchpriority="high"`, and below-the-fold images to `loading="lazy"` + `decoding="async"`.
- Use click-to-load static facades for heavy third-party embeds (YouTube, Maps, chat).
- Defer marketing scripts and yield long client tasks (`>50ms`).
- Apply `content-visibility: auto` on long off-screen sections.
