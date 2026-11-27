---
trigger: model_decision
description: Apply when authoring semantic text markup, headings, links, lists, data tables, MathML, or HTML character entities.
---

# Semantic HTML: Text, Links, Lists, Tables & Entities

## Text & Inline Semantics

| Element | Use |
| :--- | :--- |
| `<h1>`–`<h6>` | Headings. One `<h1>` per page by convention; never skip levels. `<hgroup>` pairs a heading with a subtitle. |
| `<p>`, `<br>`, `<hr>` | Paragraph, line break (use sparingly), thematic break. |
| `<div>`, `<span>` | Generic block and inline containers. Last resort. |
| `<pre>` | Preformatted, monospace. Use `<pre><code>` for code blocks. |
| `<blockquote cite>`, `<q cite>` | Block and inline quotations. |
| `<strong>` / `<em>` | Importance / stress emphasis (semantic). |
| `<b>` / `<i>` | Visual bold / italic with no added importance (keywords, foreign terms). |
| `<u>` | Unarticulated annotation (e.g. a misspelling). Never for links. |
| `<s>` / `<del>` / `<ins>` | No longer accurate / deleted / inserted. `<del>` and `<ins>` take `datetime` and `cite`. |
| `<mark>` | Highlight for relevance (e.g. search hits). |
| `<small>` | Fine print, legal text. |
| `<sub>`, `<sup>` | Subscript and superscript. |
| `<abbr title>` | Abbreviation with its expansion. |
| `<cite>` | Title of a creative work, **not** a person. |
| `<dfn>` | The defining instance of a term. |
| `<address>` | Contact info for the nearest `<article>` or the page. |
| `<code>`, `<kbd>`, `<samp>`, `<var>` | Code, keyboard input, program output, variable. |
| `<time datetime>` | Machine-readable ISO 8601 date or time. |
| `<data value>` | Machine-readable value paired with human text. |
| `<wbr>` | Optional word-break point in long strings or URLs. |
| `<bdi>`, `<bdo dir>` | Isolate unknown-direction text / override text direction. |
| `<ruby>`, `<rt>`, `<rp>` | East Asian pronunciation annotations (do not use obsolete `<rb>`). |
| `<math>` | ✅ Native mathematical notation (MathML Core) without external JS libraries. |

## Links (`<a>`)

| Syntax | Meaning |
| :--- | :--- |
| `<a href>` | Hyperlink. `href` may be a URL, `#id`, `mailto:`, `tel:`, `sms:`, or relative path. |
| `target` | `_self` (default), `_blank`, `_parent`, `_top`. |
| `rel="noopener"` | Implied by `target="_blank"` in current browsers. Harmless to write. |
| `rel="noreferrer"` | Also drops the `Referer` header. |
| `rel="nofollow"`, `sponsored`, `ugc` | Withhold ranking credit; paid links; user-generated links. |
| `download` | Save the target instead of navigating. Same-origin only unless the server sends `Content-Disposition`. |
| `hreflang` | Language of the target document. |
| `referrerpolicy` | e.g. `strict-origin-when-cross-origin`. |
| `ping` | List of URLs notified on click. Firefox ignores it by default. |
| `interestfor="id"` | 🟡 Chromium-only (Chrome/Edge 142+). Hover/focus reveal of a `popover="hint"` element on `<button>`, `<a>`, `<area>`, and SVG `<a>` (see `html-declarative-ui.md`). |

## Lists & Data Tables

### Lists

| Element | Notes |
| :--- | :--- |
| `<ul>`, `<ol>`, `<li>` | `<ol>` takes `type`, `start`, and `reversed`. |
| `<dl>`, `<dt>`, `<dd>` | Term/description pairs. |
| `role="list"` | Add when `list-style: none` strips list semantics in Safari/VoiceOver. |

### Tables

| Table Element | Notes |
| :--- | :--- |
| `<table>`, `<caption>` | Tabular data only—never layout. Place `<caption>` directly after `<table>`. |
| `<thead>`, `<tbody>`, `<tfoot>` | Row groups. |
| `<th scope>` | `col`, `row`, `colgroup`, or `rowgroup`. Critical for screen readers. |
| `colspan`, `rowspan` | Span columns or rows. |
| `<colgroup>`, `<col span>` | Column styling. Place after `<caption>`, before `<thead>`. |
| `headers` and `id` | Pair them for complex multi-level tables. |

## Character Entities

| Group | Entities |
| :--- | :--- |
| **Reserved** | `&amp;` `&lt;` `&gt;` `&quot;` `&apos;` |
| **Spaces** | `&nbsp;` (no-break); `&#8239;` (narrow no-break, numeric only) |
| **Legal** | `&copy;` `&reg;` `&trade;` |
| **Punctuation & symbols** | `&mdash;` `&ndash;` `&hellip;` `&bull;` `&middot;` `&sect;` `&lsquo;` `&rsquo;` `&ldquo;` `&rdquo;` `&laquo;` `&raquo;` `&commat;` (`@`) `&check;` / `&checkmark;` (`✓`) `&cross;` (`✗`) |
| **Math** | `&deg;` `&times;` `&divide;` `&plusmn;` `&infin;` |
| **Currency** | `&euro;` `&pound;` `&yen;` `&cent;` |
| **Numeric only** | `&#10004;` heavy check (`✔`), `&#8239;` narrow no-break space |
