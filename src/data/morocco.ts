export interface HeroSlide {
  readonly alt: string;
  readonly ctaLabel: string;
  readonly description: string;
  readonly destination: string;
  readonly eyebrow: string;
  readonly href: string;
  readonly id: string;
  readonly imageKey: "sahara" | "mediterranean" | "marrakech" | "atlantic";
  readonly number: string;
  readonly subtitle: string;
  readonly titleLeft: string;
  readonly titleRight: string;
}

export const HERO_SLIDES: readonly HeroSlide[] = [
  {
    id: "sahara-erg-chebbi",
    number: "01",
    eyebrow: "Sahara Desert",
    titleLeft: "GOLDEN",
    titleRight: "SAHARA",
    subtitle: "ERG CHEBBI & ERG CHIGAGA DUNES",
    description:
      "Cross the High Atlas passes by private 4x4, eat dinner at an en-suite Berber desert camp, and watch sunrise over the dunes.",
    destination: "Sahara Desert, Merzouga",
    imageKey: "sahara",
    alt: "Sunset over Erg Chebbi Sahara sand dunes with camel caravan and desert camp",
    href: "/tours/sahara-erg-chebbi-3-days-marrakech",
    ctaLabel: "Plan Sahara Route",
  },
  {
    id: "mediterranean-north",
    number: "02",
    eyebrow: "Mediterranean North",
    titleLeft: "AZURE",
    titleRight: "COVES",
    subtitle: "TANGIER, TETOUAN & AL HOCEIMA",
    description:
      "Drive the northern Mediterranean coast from the Strait of Gibraltar to quiet Rif coves, Andalusian medinas, and seaside towns.",
    destination: "Mediterranean North, Tangier",
    imageKey: "mediterranean",
    alt: "Turquoise Mediterranean cove and limestone cliffs along northern Morocco coast",
    href: "/destinations/mediterranean-north",
    ctaLabel: "Plan Northern Coast",
  },
  {
    id: "imperial-marrakech",
    number: "03",
    eyebrow: "Imperial Cities",
    titleLeft: "ROYAL",
    titleRight: "MOROCCO",
    subtitle: "MARRAKECH, FES & HIGH ATLAS",
    description:
      "Stay in restored cedar and zellige riads, walk historic medinas with state-licensed local historians, and eat seasonal Moroccan food.",
    destination: "Marrakech & High Atlas",
    imageKey: "marrakech",
    alt: "Sunlit Marrakech riad terrace overlooking terracotta roofs and High Atlas peaks",
    href: "/tours/casablanca-to-marrakech-sahara-6-days",
    ctaLabel: "Plan Imperial Route",
  },
  {
    id: "atlantic-south",
    number: "04",
    eyebrow: "Atlantic South",
    titleLeft: "WILD",
    titleRight: "SOUTH",
    subtitle: "ESSAOUIRA, LEGZIRA & DAKHLA",
    description:
      "Drive south past Essaouira's ramparts, Taghazout's surf breaks, Legzira's red sandstone arches, and the Dakhla lagoon.",
    destination: "Atlantic South, Legzira & Dakhla",
    imageKey: "atlantic",
    alt: "Red sandstone natural sea arch at Legzira Beach along Morocco southern Atlantic coast",
    href: "/tours/agadir-to-marrakech-sahara-4-days",
    ctaLabel: "Plan Atlantic South",
  },
];

export interface ReviewStandard {
  readonly detail: string;
  readonly id: string;
  readonly label: string;
  readonly title: string;
}

/** Grounded service commitments shown on `/reviews` until verified guest reviews are published. */
export const REVIEW_STANDARDS: readonly ReviewStandard[] = [
  {
    id: "verified-only",
    label: "Verification Policy",
    title: "Only confirmed traveler feedback",
    detail:
      "We do not publish anonymous quotes or placeholder testimonials. Guest reflections appear here only after a completed private itinerary and written permission from the traveler.",
  },
  {
    id: "direct-references",
    label: "Direct References",
    title: "Speak with past trip planners on request",
    detail:
      "Planning a multi-week crossing or family trip? Ask our Marrakech or Tangier desk for recent itinerary references and sample day-by-day sheets.",
  },
  {
    id: "clear-pricing",
    label: "Written Tariffs",
    title: "Itemized written EUR quotes",
    detail:
      "Every written proposal separates transport, licensed city guides, riads, desert camps, and local Tourist Tax (Taxe de Séjour) with no surprise shopping detours.",
  },
];

export interface FaqCategory {
  readonly id: string;
  readonly items: readonly { question: string; answer: string }[];
  readonly title: string;
}

export const FAQ_CATEGORIES: readonly FaqCategory[] = [
  {
    id: "booking",
    title: "Booking, Pricing & Customization",
    items: [
      {
        question: "Are all Mediterany Atlantic Sud tours private and customizable?",
        answer:
          "Yes. We treat every published route as a starting point and adapt it around your arrival city, daily pace, riad tier (4-star boutique riads to 5-star palaces), dietary needs, and coastal or desert stops.",
      },
      {
        question: "Why are prices listed in EUR?",
        answer:
          "EUR is the reference currency for Moroccan hospitality and licensed transport tariffs. Every booking is confirmed via a written email proposal that itemizes transport, guides, riads, and local Tourist Tax (Taxe de Séjour).",
      },
      {
        question: "What is your deposit and cancellation policy?",
        answer:
          "We request a 25% deposit to hold boutique riads, desert camps, and licensed transport, with the balance due 30 days before arrival. Cancellations made 30 or more days before departure receive a full refund minus bank transfer fees. Check our Terms & Conditions (CGV) for the full schedule.",
      },
    ],
  },
  {
    id: "logistics",
    title: "Safety, Transport & Best Time to Visit",
    items: [
      {
        question: "When is the best season to visit Morocco's coasts and Sahara?",
        answer:
          "Spring (March to May) and Autumn (September to November) have mild weather across the Imperial Cities, High Atlas, and Sahara Desert. Summer (June to August) suits the Mediterranean North (Tangier, Tamuda Bay, Al Hoceima) and breezy Atlantic South (Essaouira, Taghazout, Dakhla), while Winter (December to February) brings sunny days in Marrakech and the deep South.",
      },
      {
        question: "Are your vehicles and guides officially licensed in Morocco?",
        answer:
          "Yes. Under Moroccan Law No. 11-16, all transport runs in green-plated Ministry-licensed Tourist Transport vehicles with full passenger insurance, and city tours are led by state-certified Guides Touristiques Nationaux.",
      },
      {
        question: "Is Morocco safe for solo travelers, couples, and families?",
        answer:
          "Morocco hosts solo travelers, couples, and families year-round. Traveling with a private local driver, pre-vetted medina riads, written euro quotes, and 24/7 WhatsApp support takes the stress out of navigating on your own.",
      },
    ],
  },
  {
    id: "practical",
    title: "Visas, Local Cash, Packing & Culture",
    items: [
      {
        question: "Do travelers need a visa for Morocco?",
        answer:
          "Citizens of the EU, UK, USA, Canada, Australia, Japan, and many other countries enjoy visa-free tourism stays up to 90 days with a passport valid for at least 6 months. Other nationalities can check Morocco's official e-Visa portal (acces-maroc.ma) before booking.",
      },
      {
        question: "How do money, ATMs, and tipping work in Morocco?",
        answer:
          "The Moroccan Dirham (MAD) is a closed currency best withdrawn from bank ATMs upon arrival at the airport or city centers. Credit cards are widely accepted in upscale hotels and restaurants, while small cash notes (20–100 MAD) are essential for medina souks, cafes, and customary hospitality tips.",
      },
      {
        question: "What should I pack for a coastal-and-Sahara itinerary?",
        answer:
          "Pack breathable natural fabrics for daytime sun, a warm windproof layer for Sahara desert nights and breezy Atlantic evenings in Essaouira, comfortable closed-toe shoes for cobbled medinas, modest shoulder/knee-covering outfits for religious heritage quarters, and high-SPF sun protection.",
      },
    ],
  },
];

export const ROUTE_MAP_NODES = [
  {
    id: "tangier",
    label: "Tangier",
    region: "Mediterranean North",
    coords: "35.76°N · 5.83°W",
    x: 408.1,
    y: 41.3,
    labelSide: "left",
    driveNote: "Ferry & TNG gateway · 2h15 to Chefchaouen",
  },
  {
    id: "alhoceima",
    label: "Al Hoceima",
    region: "Mediterranean North",
    coords: "35.25°N · 3.93°W",
    x: 472.8,
    y: 61.6,
    labelSide: "right",
    driveNote: "Turquoise Rif coves · 3h15 from Chefchaouen",
  },
  {
    id: "chefchaouen",
    label: "Chefchaouen",
    region: "Chefchaouen & Rif",
    coords: "35.17°N · 5.26°W",
    x: 427.5,
    y: 64.8,
    labelSide: "left-low",
    driveNote: "Blue Rif medina · 3h30 to Fes",
  },
  {
    id: "rabat",
    label: "Rabat",
    region: "Imperial Cities",
    coords: "34.02°N · 6.84°W",
    x: 373.6,
    y: 110.5,
    labelSide: "left",
    driveNote: "Coastal capital · 1h15 to Casablanca, 2h30 to Fes",
  },
  {
    id: "casablanca",
    label: "Casablanca",
    region: "Imperial Cities",
    coords: "33.57°N · 7.59°W",
    x: 348.1,
    y: 128.4,
    labelSide: "left-low",
    driveNote: "CMN international hub · 2h45 to Marrakech",
  },
  {
    id: "fes",
    label: "Fes",
    region: "Imperial Cities",
    coords: "34.03°N · 5.00°W",
    x: 436.4,
    y: 110.1,
    labelSide: "right",
    driveNote: "UNESCO medina · 7h15 south to Merzouga",
  },
  {
    id: "marrakech",
    label: "Marrakech",
    region: "Marrakech & High Atlas",
    coords: "31.63°N · 7.98°W",
    x: 334.8,
    y: 205.5,
    labelSide: "top-left",
    driveNote: "RAK hub · 2h45 to Essaouira, 3h45 to Ait Benhaddou",
  },
  {
    id: "ouarzazate",
    label: "Ouarzazate",
    region: "Sahara Desert",
    coords: "30.93°N · 6.91°W",
    x: 371.2,
    y: 233.3,
    labelSide: "right-low",
    driveNote: "Ait Benhaddou & Dades gateway · 4h30 to Merzouga",
  },
  {
    id: "merzouga",
    label: "Merzouga",
    region: "Sahara Desert",
    coords: "31.10°N · 4.01°W",
    x: 470.1,
    y: 226.5,
    labelSide: "right",
    driveNote: "Erg Chebbi dunes · 150m golden sand ridges",
  },
  {
    id: "chigaga",
    label: "Erg Chigaga",
    region: "Sahara Desert",
    coords: "29.83°N · 6.17°W",
    x: 396.5,
    y: 277,
    labelSide: "right",
    driveNote: "Wild Draa 4x4 dunes · 40 km off-road desert horizon",
  },
  {
    id: "essaouira",
    label: "Essaouira",
    region: "Atlantic South",
    coords: "31.51°N · 9.76°W",
    x: 274.1,
    y: 210.2,
    labelSide: "left",
    driveNote: "Coastal ramparts & trade winds · 2h45 to Taghazout",
  },
  {
    id: "taghazout",
    label: "Taghazout & Legzira",
    region: "Atlantic South",
    coords: "29.95°N · 9.85°W",
    x: 271,
    y: 272.2,
    labelSide: "left",
    driveNote: "Surf cliffs & red sandstone arches · south toward Sidi Ifni",
  },
  {
    id: "dakhla",
    label: "Dakhla",
    region: "Atlantic South",
    coords: "23.72°N · 15.94°W",
    x: 63.4,
    y: 519.8,
    labelSide: "right",
    driveNote: "Saharan turquoise lagoon · direct flights from CMN/RAK",
  },
] as const;
