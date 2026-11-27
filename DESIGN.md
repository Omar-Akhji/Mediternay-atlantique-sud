# Design Direction — Mediterany Atlantic Sud

Dial: ENERGY 2 / RHYTHM 3 / MOTION 2

Design Read: Reading this as a private Morocco travel planner and route catalog for international
travelers, in a Mediterranean-to-Sahara editorial style anchored in `6388967.psd`, dial ENERGY 2 /
RHYTHM 3 / MOTION 2.

## Unslop Direction (Five Lines)

- **Product:** Private Morocco travel planner and route catalog for international travelers spanning
  the Mediterranean North, Imperial Cities, High Atlas, Sahara Desert, and Atlantic South.
- **Character:** Grounded, sunlit, coastal-to-desert, exact.
- **World:** Maritime route maps, Atlantic sea mist, deep petrol-teal water, whitewashed limestone,
  and warm Sahara ochre under clear North African daylight.
- **Moments:** The 50/50 split frosted-blur Moroccan landscape hero with chalk-textured poster
  title; and the interactive Morocco corridor route map paired with sculpted grayscale-to-color
  hover-reveal tour cards.
- **Signature:** The persistent petrol-teal left section rail with vertical counter and thin
  vertical arrow, paired with Sahara ochre index markers.

_(Filtered with `antislop` and `unslop` by Damir Sokolovsky / `@heydamir`, CC BY 4.0.)_

## Brand Identity & Character

- **Domain:** Direct local Moroccan travel operator covering the full north-to-south axis:
  Mediterranean North (Tangier, Tetouan, Al Hoceima), Rif & Imperial Cities (Chefchaouen, Fes,
  Meknes, Rabat), Marrakech & High Atlas, Sahara Desert (Erg Chebbi, Erg Chigaga), and Atlantic
  South (Essaouira, Taghazout, Legzira, Dakhla).
- **Voice:** Direct, grounded, geographical, transparent about real driving hours, seasons, and
  EUR/USD/MAD pricing. No generic luxury adjectives, no em dashes, no fabricated reviews or invented
  staff names.
- **Identity Motif:** The split 50/50 frosted-blur hero canvas paired with the chalk-textured
  staggered display headline (`6388967.psd`), the persistent petrol-teal left section rail (with
  slide pager and pause control on home), and sculpted inverted-scoop cards with original
  rectangular borders.

## Color System (WCAG AA Verified)

- **Core Surfaces (Petrol Teal + Chalk White):**
  - `--light-100: #fafafa` (Chalk white cards, top nav pill, primary dark-mode ink)
  - `--light-200: #eef3f5` (Soft coastal mist surface)
  - `--light-300: #dce6e9` (Primary light page canvas)
  - `--dark-900: #063f4d` (Signature deep petrol teal — left rail, dark sections, primary light-mode
    ink; 9.06:1–11.02:1 contrast)
  - `--dark-800: #07404d` & `--dark-700: #115768` (Dark section surface steps; 7.78:1–10.88:1 with
    `#fafafa`)
- **Primary Marine Accent:**
  - `--brand-500: #0d5b6b` (Theme-brand canvas and active control fills; 7.51:1 with `#fafafa`)
  - `--accent-500: #15778a` (Interactive links and Mediterranean highlights; 4.98:1 with `#fafafa`)
  - `--accent-soft: #5ecae0` (Left rail indicators, counter, and scroll progress highlight on
    `--dark-900`; 6.02:1)
- **Third Brand Color — Sahara Dune Gold (deliberate accent):**
  - `--sahara-100: #fbf3e8` (Warm dune tint)
  - `--sahara-400: #e8a95d` (Dark-surface gold accent on `--dark-900` / `--dark-800`; 5.62:1 /
    5.55:1)
  - `--sahara-500: #d98a3c` (Decorative borders and button badge gradient mid-stop only; never small
    text on white)
  - `--sahara-600: #8f4d10` (Light-surface burnished Sahara ochre for text, eyebrows, and Sahara
    card pills; 5.11:1–6.22:1 across `#dce6e9`, `#eef3f5`, `#fafafa`, `#fbf3e8`)

## Typography

- **Display & Body:** `Montserrat` (`--primary-family`) — matches `6388967.psd` editorial display
  voice; sized on a Root-Phi (`1.272`) modular scale with Golden line-heights (`1.272` headings,
  `1.618` body).
- **Utility / Data / Controls:** `JetBrains Mono` (`--mono-family`) — used specifically for tabular
  numeric tariffs (`font-variant-numeric: tabular-nums`), durations, section counters, and compact
  pill controls (AmsirarTrip button system), never as large display headings.

## Layout & Rhythm (RHYTHM 3)

- **Invisible Golden Ratio Proportions:** Alternating `1.618fr / 1fr`, `1fr / 1.618fr`, and
  `1.272fr / 1fr` editorial rows (`GoldenSpiralShowcase`, `ContentWrapper`, `Grid`, `Footer`,
  `CustomTripWizard`) create deliberate visual pacing without literal spiral graphics.
- **Section Variation:** Alternates full-viewport split hero, compact dark 4-pillar trust bar,
  asymmetric light editorial story, interactive filterable card catalog, asymmetric dark 6-region
  photo showcase, interactive split corridor map card, gateway directory, and closing CTA banner.
- **Radius Variation (R-11) & 5-Rule Perfect Card System:**
  1. **8pt Grid:** Every card spacing, padding, gap, icon, and button height snaps strictly to
     `0.5rem` (`8px`) multiples (`0.5rem` = `8px`, `1rem` = `16px`, `1.5rem` = `24px`, `2rem` =
     `32px`, `3rem` = `48px`).
  2. **`24px` (`1.5rem`) Padding Everywhere:** `--card-padding: 1.5rem` across all cards
     (`TourFilter`, `Card`, `ChecklistCard`, `TrustStrip`, `ReviewCard`, `GoldenSpiralShowcase`).
  3. **One Clear Hierarchy (Image → Title → Details):** Top media (`--card-inner-radius: 0.5rem`),
     followed by title (`1rem` gap), followed by grouped details (`0.5rem` internal gap).
  4. **Concentric Radius (`outer = inner + padding`):**
     `--card-radius: calc(var(--card-inner-radius) + var(--card-padding))` (`0.5rem + 1.5rem = 2rem`
     / `32px`).
  5. **One Primary Action:** At most one primary button per card (`3rem` / `48px` height), never
     multiple competing buttons or stacked action links.

## Purpose-Gate Decisions (User-Directed & Documented)

- **Hero Split Frosted Glass (R-10):** Restricted strictly to the signature `6388967.psd` left hero
  blur pane and the booking modal backdrop overlay (<= 2 surfaces). Guarantees text legibility over
  varied landscape photographs while keeping the right half crisp.
- **Kinetic Dual-Arrow Pill Buttons (R-08):** User-selected AmsirarTrip button system. Used on
  primary/secondary action CTAs to signal navigation or modal trigger; dark petrol ink (`#063f4d`)
  inside the Sahara gold circular badge keeps icon contrast crisp.
- **Sculpted Inverted-Scoop Cards with Original Borders (R-12/R-14):** User-selected card pattern
  combining grayscale-to-color hover reveal, concave corner category tab, 5-row subgrid alignment,
  and original rectangular border framing (`var(--border)` + `--radius-main`).
- **4-Second Hero Autoplay (R-19/R-39):** User-selected 4-second slide cadence in `HeroStage.vue`,
  paired with a visible Pause/Resume toggle in the left rail, tab-visibility pause, modal-open
  pause, and automatic disable under `prefers-reduced-motion: reduce`.
- **Interactive Scroll Progress Bar:** Replaces the hidden native scrollbar on the right viewport
  edge in the user-requested petrol-to-cyan sea-teal gradient, supporting pointer click and drag
  scrubbing.
- **AmsirarTrip Section Header Rhythm & Accent Lead Bar (R-01/R-31):** User-directed section title
  and subtitle positioning across the site: balanced display heading tightly paired (`0.5rem`) with
  an inline-start Sahara gold (`0.125rem`) indented lead subtitle (`62ch`), bottom-aligned action
  controls on tablet+, and a subtle bottom hairline divider (`1.5rem` / `2rem` padding) separating
  the header from section content.
- **AmsirarTrip Tactile Toggle Switches & Inset Modal Scrollbar:** User-directed physical recessed
  groove switches (`TactileSwitch` and `Choice variant="toggle"`) and inset pill scrollbar inside
  the cookie preferences dialog.
