# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary users:** International couples, families, and small private groups (typically 1–14
  travelers) researching and planning private overland journeys across Morocco.
- **Situation & job:** Comparing multi-region routes, day excursions, and private transfers from
  major arrival gateways (Marrakech, Casablanca, Tangier, Fes), verifying realistic driving hours
  and vehicle suitability, and moving to a direct planning conversation with a local operator.

## Product Purpose

- **What it does:** Presents Mediterany Atlantic Sud's private Morocco tour catalog, regional
  destination guides, day excursions, private fleet/transfer options, and an interactive custom trip
  planner in four languages (`en`, `fr`, `es`, `de`).
- **Why it exists:** Gives international travelers direct access to a licensed Moroccan ground
  operator without intermediary markups or opaque itineraries.
- **What success means:** A qualified custom-trip or booking inquiry submitted through the site, or
  a direct WhatsApp consultation with the Marrakech planning desk.

## Positioning

Direct local Moroccan travel operator covering the full north-to-south axis — from the Mediterranean
North (Tangier, Tetouan, Al Hoceima) through Chefchaouen & the Rif, Imperial Cities, Marrakech &
High Atlas, and the Sahara Desert (Erg Chebbi, Erg Chigaga) to the Atlantic South (Essaouira,
Taghazout, Legzira, Dakhla) — with licensed private transport, realistic driving times, and
transparent pricing.

## Operating Context

- Travelers browse across desktop and mobile, often comparing routes by departure gateway, region,
  and trip duration before initiating a custom route request or WhatsApp message.
- Inquiries are handled directly by the Marrakech desk (`Daily, 08:00–20:00 GMT+1`), with prefilled
  WhatsApp handoffs and custom trip / booking request forms.
- Multilingual operation across English (`en`, default unprefixed), French (`fr`), Spanish (`es`),
  and German (`de`), with Moroccan CNDP Law No. 09-08 cookie consent and legal disclosures (Privacy
  Policy, Cookie Policy, Terms of Use & CGV).

## Capabilities and Constraints

- **Catalog & workflows:**
  - 8 preset private multi-day tours (`src/content/tours/`), filterable by region and gateway
    departure pages (`/tours/from/[gateway]`).
  - 6 regional destination guides (`src/content/destinations/`) and 6 day trips/excursions
    (`src/content/excursions/`).
  - Private transfers & fleet showcase (`src/content/data/fleet.json`,
    `src/content/data/transfers.json`: Toyota Land Cruiser Prado 4x4, Mercedes-Benz V-Class Van,
    Mercedes-Benz Sprinter, Ford Tourneo).
  - Interactive custom trip planner (`CustomTripWizard`), booking modal & date range picker, and
    prefilled WhatsApp concierge links.
- **Technical constraints:**
  - Static-first Astro 7.4 site (`https://mediterany-atlanticsud.ma`) with Lumos for Astro CSS
    architecture and Vue 3.5 islands only for interactive controls.
  - Strict Content Security Policy (`security.csp`) enabled in `astro.config.mjs`.
  - Localized routes and UI strings externalized in `src/content/i18n/{en,fr,es,de}.json`.
- **Open / pending launch facts (do not treat as final):**
  - Business contact details in `src/consts.ts` (`concierge@mediterany-atlanticsud.example`,
    `+212 524 00 00 00`, `+212 600 00 00 00`) are placeholders pending final launch values.
  - Moroccan regulatory identifiers in `src/consts.ts` — Ministry of Tourism License
    (`Law No. 11-16`, `Organisateur-Distributeur`), RC Marrakech, ICE, and CNDP declaration
    (`Law No. 09-08`) — are placeholders pending verification.

## Brand Commitments

- **Name:** Mediterany Atlantic Sud (`Mediterany Atlantic Sud Voyages SARL`, Marrakech).
- **Tagline:** "From the Mediterranean North to the Sahara & Atlantic South".
- **Voice:** Direct, grounded, and geographical; transparent about real driving hours, seasons, and
  pricing. Avoid generic luxury adjectives and em dashes.
- **Logo assets:** `src/assets/logo/logo.svg` and `src/assets/logo/logo-icon.svg`.

## Evidence on Hand

- **Structured content:** Route itineraries, destination guides, excursion programs, gateways,
  transfer routes, and fleet specs live in `src/content/`.
- **Visual media:** Local WebP destination, hero, and fleet imagery lives in `src/assets/images/`.
- **Absences (never fabricate):** Verified customer testimonials, third-party review ratings, named
  staff bios, and final regulatory registration numbers are not yet supplied; future work must not
  invent reviews, staff names, or legal identifiers.

## Product Principles

1. **Direct local clarity over generic travel hype:** Ground every route and offer in real Moroccan
   geography, driving hours, seasonal realities, and clear pricing.
2. **North-to-South breadth with clear gateway entry:** Make it effortless to start from a
   traveler's arrival city or preferred region and pivot to a custom route when no preset fits.
3. **Low-friction consultation handoff:** Every itinerary and planner path leads cleanly to a
   qualified inquiry or direct WhatsApp conversation without dark patterns or forced checkout.
4. **Honest evidence and regulatory transparency:** Keep placeholders explicitly marked until
   verified; never fabricate social proof, reviews, or licensing claims.
5. **Multilingual and accessible parity:** Maintain consistent functionality, copy clarity, and
   legal compliance across all supported locales (`en`, `fr`, `es`, `de`).

## Accessibility & Inclusion

- Target **WCAG 2.2 AA** compliance across all pages and interactive flows (keyboard navigation,
  skip links, semantic landmarks, contrast, 200% zoom, and `prefers-reduced-motion` support).
- Explicit cookie consent controls compliant with Moroccan Law No. 09-08.
