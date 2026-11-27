export type CurrencyCode = "EUR" | "USD" | "MAD";

export interface CurrencyConfig {
  readonly code: CurrencyCode;
  readonly label: string;
  readonly rateFromEur: number;
  readonly symbol: string;
}

const DEFAULT_CURRENCY: CurrencyConfig = {
  code: "EUR",
  symbol: "€",
  rateFromEur: 1,
  label: "EUR (€)",
};

export const CURRENCIES: readonly CurrencyConfig[] = [
  DEFAULT_CURRENCY,
  { code: "USD", symbol: "$", rateFromEur: 1.09, label: "USD ($)" },
  { code: "MAD", symbol: "MAD ", rateFromEur: 10.8, label: "MAD (DH)" },
];

export function formatPrice(eurAmount: number, currency: CurrencyCode): string {
  const config = CURRENCIES.find((c) => c.code === currency) ?? DEFAULT_CURRENCY;
  const converted = Math.round((eurAmount * config.rateFromEur) / 5) * 5;
  if (currency === "MAD") {
    return `${converted.toLocaleString("en-US")} MAD`;
  }
  return `${config.symbol}${converted.toLocaleString("en-US")}`;
}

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
      "Cross the High Atlas passes by private 4x4, dine beneath star-filled skies in en-suite Berber desert camps, and wake to rose-gold sunrise ridges.",
    destination: "Sahara Desert, Merzouga",
    imageKey: "sahara",
    alt: "Sunset over golden Erg Chebbi Sahara sand dunes with camel caravan and luxury camp",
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
      "Follow cliff-hugging Mediterranean roads from the Strait of Gibraltar to quiet Rif coves, Andalusian medinas, and coastal stays.",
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
      "Stay in restored cedar-and-zellige riads, walk historic medinas with state-licensed cultural historians, and sample seasonal Moroccan dishes.",
    destination: "Marrakech & High Atlas",
    imageKey: "marrakech",
    alt: "Sunlit Marrakech luxury riad terrace overlooking terracotta roofs and High Atlas peaks",
    href: "/tours/imperial-cities-chefchaouen-8-days",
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
      "Drive south along wind-carved sea arches, Taghazout surf breaks, Essaouira ramparts, and the turquoise lagoon where the Sahara meets the ocean.",
    destination: "Atlantic South, Legzira & Dakhla",
    imageKey: "atlantic",
    alt: "Red sandstone natural sea arch at Legzira Beach along Morocco southern Atlantic coast",
    href: "/tours/atlantic-south-coast-dakhla-7-days",
    ctaLabel: "Plan Atlantic South",
  },
];

export interface DepartureGateway {
  readonly airportCode: string;
  readonly arrivalHub: string;
  readonly bestRoutes: readonly string[];
  readonly city: string;
  readonly drivingBenchmarks: readonly { destination: string; duration: string }[];
  readonly faqs: readonly { question: string; answer: string }[];
  readonly headline: string;
  readonly intro: string;
  readonly logisticsNote: string;
  readonly slug: "marrakech" | "casablanca" | "tangier" | "fes";
}

export const DEPARTURE_GATEWAYS: readonly DepartureGateway[] = [
  {
    slug: "marrakech",
    city: "Marrakech",
    airportCode: "RAK",
    arrivalHub: "Marrakech Menara Airport (RAK) & Medina Riad Pickups",
    headline: "Private Tours from Marrakech",
    intro:
      "Marrakech is Morocco's premier southern gateway for High Atlas crossings, 3-to-5 day Erg Chebbi and Erg Chigaga Sahara loops, and Atlantic coastal extensions to Essaouira, Taghazout, and Mirleft.",
    logisticsNote:
      "Because traditional medina riads sit inside pedestrian alleys, our drivers meet you directly at Marrakech Menara Airport or the closest vehicular bab (gate) to your riad with luggage assistance.",
    bestRoutes: [
      "3-Day Marrakech to Merzouga via Ait Benhaddou & Dades Valley",
      "5-Day Deep South Loop: High Atlas, Draa Valley & Erg Chigaga",
      "7-Day Atlantic South Road Trip via Essaouira, Taghazout & Legzira",
    ],
    drivingBenchmarks: [
      { destination: "Essaouira (Atlantic Coast)", duration: "2h 45m" },
      { destination: "Ait Benhaddou & Ouarzazate", duration: "3h 45m" },
      { destination: "Agadir / Taghazout", duration: "3h 15m" },
      { destination: "Merzouga (Erg Chebbi)", duration: "8h 45m (split over 2 days)" },
    ],
    faqs: [
      {
        question: "Can a Marrakech desert tour end in Fes instead of returning to Marrakech?",
        answer:
          "Yes. One-way Marrakech-to-Fes Sahara circuits are our most popular option because they avoid backtracking across the High Atlas and link southern desert dunes straight into Morocco's cultural capital.",
      },
      {
        question: "What time do private departures leave Marrakech?",
        answer:
          "Private tours depart between 07:30 and 08:30 to clear the Tizi n'Tichka mountain pass in crisp morning light and allow unhurried photo stops along the High Atlas.",
      },
    ],
  },
  {
    slug: "casablanca",
    city: "Casablanca",
    airportCode: "CMN",
    arrivalHub: "Mohammed V International Airport (CMN) & Cruise Port",
    headline: "Private Tours from Casablanca",
    intro:
      "Most long-haul flights from North America, Europe, and the Gulf land at Casablanca Mohammed V (CMN). Starting here lets you visit the Hassan II Mosque before looping north through Rabat, Chefchaouen, and Fes toward the Sahara and Marrakech.",
    logisticsNote:
      "We coordinate directly with your inbound flight number, monitoring delays and offering optional coastal lunch stops in Rabat or El Jadida on arrival day so you ease into local time.",
    bestRoutes: [
      "8-Day Imperial Cities & Chefchaouen Grand Cultural Circuit",
      "12-Day Grand Morocco Crossing: Mediterranean, Sahara & Atlantic South",
      "6-Day Casablanca, Rabat, Fes & Marrakech Express",
    ],
    drivingBenchmarks: [
      { destination: "Rabat (Capital)", duration: "1h 15m" },
      { destination: "Marrakech", duration: "2h 45m (highway)" },
      { destination: "Fes", duration: "3h 30m (highway)" },
      { destination: "Chefchaouen", duration: "4h 45m" },
    ],
    faqs: [
      {
        question: "Should we stay overnight in Casablanca or transfer straight to Rabat?",
        answer:
          "For morning arrivals before 11:00, we recommend visiting the Hassan II Mosque interior and continuing 75 minutes north to sleep in a quiet Rabat medina riad.",
      },
      {
        question: "Do Casablanca round-trip tours include return airport drop-off at CMN?",
        answer:
          "Every round-trip circuit starting in Casablanca includes a synchronized private highway transfer back to Mohammed V Airport timed three hours before international check-in.",
      },
    ],
  },
  {
    slug: "tangier",
    city: "Tangier",
    airportCode: "TNG",
    arrivalHub: "Tangier Ibn Battouta Airport (TNG), Tangier Ville Ferry & Tanger Med Port",
    headline: "Private Tours from Tangier",
    intro:
      "Perched where the Mediterranean meets the Atlantic at Cap Spartel, Tangier is the practical launchpad for northern coastal routes across Tetouan, Tamuda Bay, Al Hoceima, and Chefchaouen, or north-to-south crossings all the way to the Sahara and Marrakech.",
    logisticsNote:
      "Arriving by fast ferry from Tarifa or Algeciras? Your private driver waits directly outside customs at Tangier Ville Port or Tanger Med with name signage, plus we can link Al Boraq high-speed rail segments when preferred.",
    bestRoutes: [
      "6-Day Mediterranean North & Rif Coast: Tangier, Chefchaouen & Al Hoceima",
      "12-Day Full North-to-South Morocco Crossing (Tangier to Dakhla / Marrakech)",
      "7-Day Tangier, Chefchaouen, Fes & Erg Chebbi Sahara",
    ],
    drivingBenchmarks: [
      { destination: "Asilah", duration: "50 min" },
      { destination: "Tetouan & Tamuda Bay", duration: "1h 15m" },
      { destination: "Chefchaouen", duration: "2h 15m" },
      { destination: "Fes", duration: "4h 15m" },
    ],
    faqs: [
      {
        question: "Which Spain-to-Morocco ferry port is best for starting a Tangier tour?",
        answer:
          "The Tarifa to Tangier Ville fast ferry (1 hour) drops you directly at the edge of Tangier's medina, making it the smoothest option for foot passengers meeting our private vehicle.",
      },
      {
        question: "Can we combine the Mediterranean coast with the Sahara from Tangier?",
        answer:
          "Yes. Allow at least 8 to 10 days to enjoy Tangier, Tetouan/Al Hoceima coves, Chefchaouen, Fes, and two nights in the Merzouga Sahara without rushing.",
      },
    ],
  },
  {
    slug: "fes",
    city: "Fes",
    airportCode: "FEZ",
    arrivalHub: "Fes-Saïss Airport (FEZ) & Fes El Bali Medina Gates",
    headline: "Private Tours from Fes",
    intro:
      "Starting from Fes puts you closer to the Middle Atlas cedar forests of Ifrane and Azrou, the Ziz Oasis palm canyons, and the towering Erg Chebbi Sahara dunes, creating Morocco's direct desert-to-Marrakech traverse.",
    logisticsNote:
      "Our licensed Fes city historians meet you at Bab Bou Jeloud or your riad before your private 4x4 departs south through Ifrane and Midelt toward Merzouga.",
    bestRoutes: [
      "4-Day Fes to Marrakech via Merzouga Sahara & Todra Gorges",
      "3-Day Fes, Volubilis, Meknes & Chefchaouen Northern Loop",
      "8-Day Imperial Heritage & Sahara Luxury Circuit",
    ],
    drivingBenchmarks: [
      { destination: "Meknes & Volubilis", duration: "1h 15m" },
      { destination: "Chefchaouen", duration: "3h 30m" },
      { destination: "Merzouga (Erg Chebbi)", duration: "7h 15m (direct scenic route)" },
      { destination: "Tangier", duration: "4h 15m" },
    ],
    faqs: [
      {
        question: "Is it shorter to reach the Sahara Desert from Fes than from Marrakech?",
        answer:
          "Yes. Fes to Merzouga takes roughly 7 hours via the Middle Atlas cedar forests and Ziz Valley, allowing you to reach the dunes in a single scenic day or split gently in Midelt.",
      },
      {
        question: "Do Fes tours include an official local medina guide?",
        answer:
          "Yes. Fes El Bali has over 9,000 labyrinthine alleys, so we always pair you with a Ministry-certified Fes historian to explore Bou Inania, the tanneries, and artisan foundouks authentically.",
      },
    ],
  },
];

export interface TransferRoute {
  readonly distance: string;
  readonly duration: string;
  readonly highlights: string;
  readonly id: string;
  readonly minivanEur: number;
  readonly route: string;
  readonly sedanEur: number;
}

export const TRANSFER_ROUTES: readonly TransferRoute[] = [
  {
    id: "cmn-marrakech",
    route: "Casablanca Airport (CMN) ↔ Marrakech",
    duration: "2h 45m",
    distance: "225 km",
    sedanEur: 145,
    minivanEur: 195,
    highlights: "Direct toll-highway transfer with flight tracking and bottled water.",
  },
  {
    id: "marrakech-essaouira",
    route: "Marrakech ↔ Essaouira",
    duration: "2h 45m",
    distance: "190 km",
    sedanEur: 120,
    minivanEur: 165,
    highlights: "Optional stop at a women's argan oil cooperative along the Haouz plains.",
  },
  {
    id: "tangier-chefchaouen",
    route: "Tangier Airport / Port ↔ Chefchaouen",
    duration: "2h 15m",
    distance: "115 km",
    sedanEur: 115,
    minivanEur: 155,
    highlights: "Rif foothill scenic ascent with ferry-terminal meet-and-greet.",
  },
  {
    id: "marrakech-taghazout",
    route: "Marrakech ↔ Agadir / Taghazout",
    duration: "3h 15m",
    distance: "255 km",
    sedanEur: 165,
    minivanEur: 215,
    highlights: "Boardbag-friendly roof racks available on request for surfers.",
  },
  {
    id: "fes-chefchaouen",
    route: "Fes ↔ Chefchaouen",
    duration: "3h 30m",
    distance: "200 km",
    sedanEur: 155,
    minivanEur: 205,
    highlights: "Optional detour to Roman Volubilis ruins and Meknes.",
  },
  {
    id: "agadir-mirleft",
    route: "Agadir Airport (AGA) ↔ Mirleft / Legzira",
    duration: "2h 15m",
    distance: "135 km",
    sedanEur: 110,
    minivanEur: 150,
    highlights: "Southern Atlantic coastal highway toward Tiznit and Sidi Ifni.",
  },
];

export interface FleetVehicle {
  readonly bestFor: string;
  readonly capacity: string;
  readonly features: readonly string[];
  readonly name: string;
}

export const FLEET_VEHICLES: readonly FleetVehicle[] = [
  {
    name: "Toyota Land Cruiser Prado 4x4",
    capacity: "1 – 4 Travelers",
    bestFor: "Sahara tracks, Erg Chigaga, High Atlas passes & off-road kasbah valleys",
    features: ["Dual-zone climate control", "Off-road suspension", "On-board cooler & USB-C"],
  },
  {
    name: "Mercedes-Benz V-Class Luxury Van",
    capacity: "2 – 6 Travelers",
    bestFor: "Imperial cities, Mediterranean & Atlantic coastal road trips, families",
    features: [
      "Leather captain seats",
      "Panoramic tinted glass",
      "Generous luggage & surfboard bay",
    ],
  },
  {
    name: "Mercedes-Benz Sprinter Executive",
    capacity: "7 – 14 Travelers",
    bestFor: "Small private groups, retreats, photography workshops & family reunions",
    features: [
      "High-roof standing cabin",
      "Microphone for licensed guides",
      "Wi-Fi hotspot on board",
    ],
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
    title: "Itemized EUR, USD, and MAD quotes",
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
          "Yes. Every published circuit serves as a field-tested blueprint that we adapt around your arrival city, preferred pace, accommodation tier (boutique riads to 5-star palaces), dietary needs, and coastal or desert priorities.",
      },
      {
        question: "Why are prices listed in EUR, and can I pay in USD or MAD?",
        answer:
          "EUR is the primary reference currency for Moroccan hospitality and licensed transport tariffs. Our site lets you preview estimates in EUR, USD, and Moroccan Dirhams (MAD), and your written quote breaks down all taxes including local Tourist Tax (Taxe de Séjour).",
      },
      {
        question: "What is your deposit and cancellation policy?",
        answer:
          "We request a 25% deposit to lock in boutique riads, luxury desert camps, and licensed transport, with the balance due 30 days prior to arrival. Cancellations made 30+ days before departure receive a full refund minus bank transfer fees; see our Terms & Conditions (CGV) for full timelines.",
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
          "Spring (March–May) and Autumn (September–November) deliver the ideal balance across the Imperial Cities, High Atlas, and Sahara Desert. Summer (June–August) is prime for the Mediterranean North (Tangier, Tamuda Bay, Al Hoceima) and breezy Atlantic South (Essaouira, Taghazout, Dakhla), while Winter (December–February) brings crisp sunny days in Marrakech and the deep South.",
      },
      {
        question: "Are your vehicles and guides officially licensed in Morocco?",
        answer:
          "Yes. Under Moroccan Law No. 11-16, all transport is operated with green-plated Ministry-licensed Tourist Transport vehicles carrying full passenger insurance, and city cultural tours are led exclusively by state-certified Guides Touristiques Nationaux.",
      },
      {
        question: "Is Morocco safe for solo travelers, couples, and families?",
        answer:
          "Morocco is one of North Africa's most welcoming and well-traveled destinations. Traveling with a dedicated local driver-concierge and vetted medina riads removes navigation stress, ensures transparent fair pricing, and gives you 24/7 WhatsApp assistance on the ground.",
      },
    ],
  },
  {
    id: "practical",
    title: "Visas, Currency, Packing & Culture",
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

export const TRUST_PILLARS = [
  {
    label: "100% Direct Local DMC",
    detail: "Zero OTA middleman fees. Speak directly with Marrakech and Tangier route designers.",
  },
  {
    label: "Licensed Transport & Guides",
    detail: "Ministry-approved tourist 4x4/Mercedes fleet and state-certified medina historians.",
  },
  {
    label: "Mediterranean to Atlantic South",
    detail: "Rare dual-coast expertise spanning Rif coves, Sahara dunes, and southern surf cliffs.",
  },
  {
    label: "24/7 WhatsApp Concierge",
    detail: "Live bilingual on-the-ground care from airport touchdown to final departure gate.",
  },
] as const;

export const ROUTE_MAP_NODES = [
  {
    id: "tangier",
    label: "Tangier",
    region: "Mediterranean North",
    x: 52,
    y: 11,
    driveNote: "Ferry & TNG Gateway · 2h15 to Chefchaouen",
  },
  {
    id: "alhoceima",
    label: "Al Hoceima",
    region: "Mediterranean North",
    x: 70,
    y: 14,
    driveNote: "Turquoise Rif Coves · 3h15 from Chefchaouen",
  },
  {
    id: "chefchaouen",
    label: "Chefchaouen",
    region: "Chefchaouen & Rif",
    x: 58,
    y: 19,
    driveNote: "The Blue Pearl · 3h30 to Fes",
  },
  {
    id: "casablanca",
    label: "Casablanca",
    region: "Imperial Cities",
    x: 40,
    y: 31,
    driveNote: "CMN Intl Hub · 2h45 to Marrakech",
  },
  {
    id: "fes",
    label: "Fes",
    region: "Imperial Cities",
    x: 61,
    y: 31,
    driveNote: "UNESCO Medina · 7h15 to Merzouga",
  },
  {
    id: "marrakech",
    label: "Marrakech",
    region: "Marrakech & High Atlas",
    x: 41,
    y: 50,
    driveNote: "RAK Hub · 2h45 to Essaouira · 3h45 to Ait Benhaddou",
  },
  {
    id: "merzouga",
    label: "Merzouga",
    region: "Sahara Desert",
    x: 72,
    y: 53,
    driveNote: "Erg Chebbi Dunes · 150m Golden Sand",
  },
  {
    id: "essaouira",
    label: "Essaouira",
    region: "Atlantic South",
    x: 28,
    y: 51,
    driveNote: "Ramparts & Ocean Breeze · 2h45 to Taghazout",
  },
  {
    id: "taghazout",
    label: "Taghazout & Legzira",
    region: "Atlantic South",
    x: 27,
    y: 66,
    driveNote: "Surf Cliffs & Red Sea Arches",
  },
  {
    id: "dakhla",
    label: "Dakhla",
    region: "Atlantic South",
    x: 18,
    y: 88,
    driveNote: "Sahara-Meets-Lagoon · Direct Flights from CMN/RAK",
  },
] as const;
