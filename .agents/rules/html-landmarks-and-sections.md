---
trigger: model_decision
description: Apply when structuring page landmarks (<header>, <footer>, <main>, <nav>, <section>, <article>, <aside>, <search>, <figure>, <details>, <menu>) or adding ARIA roles, names, states, and live regions.
---

# Semantic HTML: Landmarks, Sectioning & ARIA

## Structural & Sectioning Elements

| Element | Use |
| :--- | :--- |
| `<header>`, `<footer>` | Intro and closing content of the page or a section. |
| `<main>` | The page's dominant content. One per page. |
| `<nav>` | Navigation. Give each one a unique `aria-label` when there are several. |
| `<section>` | Thematic grouping; give it a heading (and an accessible name when it should act as a `region` landmark). |
| `<article>` | Self-contained, redistributable content. |
| `<aside>` | Tangential content. |
| `<figure>`, `<figcaption>` | Referenced self-contained content and its caption. |
| `<search>` | ✅ Search landmark, implicit `role="search"`. Use instead of `<div class="search">`. |
| `<details>`, `<summary>` | Disclosure widget with no JS. Same `name` attribute on several `<details>` makes an exclusive accordion (🆕 since 3 Sep 2024). |
| `<dialog>` | Native modal or non-modal dialog (see `html-declarative-ui.md`). |
| `<menu>` | Toolbar-style list of commands. |
| `<template>`, `<slot>` | Inert fragment; Web Component insertion point. |

```html
<header>
  <search>
    <form action="/search">
      <label for="q">Find a movie</label>
      <input type="search" id="q" name="q" />
      <button type="submit">Search</button>
    </form>
  </search>
</header>
```

## ARIA & Native Landmark Mapping

**First rule of ARIA:** Use native HTML whenever it can do the job—`<button>` over `<div role="button">`, `<search>` over `role="search"`, `<dialog>` over `role="dialog"`.

| Landmark Role | Native Element & HTML-AAM Rule |
| :--- | :--- |
| `banner` | `<header>` when **not** nested inside `<article>`, `<aside>`, `<main>`, `<nav>`, or `<section>` (wrapper `<div>`s do **not** break it). |
| `navigation` | `<nav>` |
| `main` | `<main>` |
| `complementary` | `<aside>` |
| `contentinfo` | `<footer>` when **not** nested inside `<article>`, `<aside>`, `<main>`, `<nav>`, or `<section>` (wrapper `<div>`s do **not** break it). |
| `search` | `<search>` |
| `form` | `<form>` with an accessible name (`aria-label`, `aria-labelledby`, or `title`). Do **not** add `role="form"` to `<form>`. |
| `region` | `<section>` that has an accessible name (`aria-label` or `aria-labelledby`). |

- If a landmark appears more than once on a page, give each instance a distinct `aria-label` and **do not repeat the role word** inside it (e.g., `aria-label="Primary"` on `<nav>`, not `"Primary navigation"`).

## ARIA Attribute Groups

| Group | Attributes |
| :--- | :--- |
| **Naming** | `aria-label`, `aria-labelledby`, `aria-describedby`, `aria-details`; `aria-description`, `aria-braillelabel`, `aria-brailleroledescription` (ARIA 1.3 draft) |
| **State** | `aria-expanded` (implicit expanded state is exposed automatically for popover invokers via Invoker Commands), `aria-current` (`page`, `step`, `location`, `date`, `time`, `true`), `aria-disabled`, `aria-checked` (`true`, `false`, `mixed`), `aria-selected`, `aria-pressed`, `aria-busy`, `aria-modal` |
| **Hiding** | `aria-hidden` removes an element from the accessibility tree only—it stays visible and focusable (use `inert` or `hidden` to remove interactivity). |
| **Relationships** | `aria-controls`, `aria-owns`, `aria-haspopup`, `aria-setsize`, `aria-posinset`, `aria-rowcount`, `aria-colcount` |
| **Live regions** | `aria-live` (`polite`, `assertive`, `off`), `aria-atomic`, `aria-relevant` |
| **Validation** | `aria-invalid` (pair with `aria-describedby`), `aria-required`, `aria-errormessage` |
| **Values & widgets** | `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext`, `aria-orientation`, `aria-multiselectable`, `aria-readonly`, `aria-placeholder`, `aria-autocomplete`, `aria-keyshortcuts`, `aria-roledescription` |

- ARIA 1.3 draft adds the roles `suggestion`, `comment`, and `mark` for collaborative-editing UIs.
- Most ARIA attributes are reflected as DOM properties (e.g., `element.ariaExpanded`).
