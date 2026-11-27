/** Site name. Appended to every page title and used as `og:site_name`. */
export const SITE_NAME = "Mediterany Atlantic Sud";

/** Short display name for compact headers and breadcrumbs. */
export const SITE_SHORT_NAME = "Mediterany Atlantic Sud";

/** Fallback meta description for pages that don't set their own. */
export const SITE_DESCRIPTION =
  "Private Morocco tours from the Mediterranean North to the Sahara Desert and Atlantic South, planned directly with licensed local Moroccan specialists.";

/** Canonical origin. Resolves canonical URLs, social images, and the sitemap. */
export const SITE_URL = "https://mediterany-atlanticsud.ma";

/** BCP 47 locale tag used to format dates and numbers. */
export const SITE_LOCALE = "en-US";

/** Routes excluded from search and the sitemap. Surrounding slashes are ignored. */
export const NOINDEX_ROUTES: string[] = ["/404", "/example-components"];

/** Business contact, NAP, and Moroccan regulatory disclosure constants. */
export const BUSINESS_INFO = {
  legalName: "Mediterany Atlantic Sud Voyages SARL",
  tagline: "From the Mediterranean North to the Sahara & Atlantic South",
  email: "concierge@mediterany-atlanticsud.example",
  phoneDisplay: "+212 524 00 00 00",
  phoneHref: "tel:+212524000000",
  whatsappNumber: "212600000000",
  whatsappDisplay: "+212 600 00 00 00",
  streetAddress: "Avenue Mohammed VI, Guéliz",
  city: "Marrakech",
  region: "Marrakech-Safi",
  postalCode: "40000",
  country: "MA",
  countryName: "Morocco",
  geo: { latitude: 31.63416, longitude: -8.01247 },
  hoursDisplay: "Daily, 08:00 – 20:00 (GMT+1)",
  openingHoursSpecification: {
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens: "08:00",
    closes: "20:00",
  },
  priceRange: "$$ – $$$$",
  areaServed: [
    "Marrakech",
    "Tangier",
    "Tetouan",
    "Al Hoceima",
    "Chefchaouen",
    "Fes",
    "Casablanca",
    "Rabat",
    "Merzouga",
    "Ouarzazate",
    "Essaouira",
    "Taghazout",
    "Agadir",
    "Mirleft",
    "Dakhla",
  ],
  regulatory: {
    ministryLicense: "License No. [Pending Ministry Verification / Law 11-16]",
    category: "Organisateur-Distributeur (Law No. 11-16)",
    rcNumber: "RC [Marrakech Placeholder]",
    iceNumber: "ICE [000000000000000]",
    cndpReceipt: "CNDP Declaration [Law No. 09-08 Reference]",
  },
} as const;

/** Build a prefilled WhatsApp concierge URL with safe URI encoding. */
export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/** Primary header navigation links. */
export const PRIMARY_NAV = [
  { label: "Tours", href: "/tours" },
  { label: "Destinations", href: "/destinations" },
  { label: "Excursions", href: "/excursions" },
  { label: "Transfers", href: "/transfers" },
  { label: "Journal", href: "/journal" },
  { label: "About", href: "/about" },
] as const;

/** Footer navigation columns. */
export const FOOTER_COLUMNS = [
  {
    heading: "Journeys",
    links: [
      { label: "All Morocco Tours", href: "/tours" },
      { label: "Tours from Marrakech", href: "/tours/from/marrakech" },
      { label: "Tours from Casablanca", href: "/tours/from/casablanca" },
      { label: "Tours from Tangier", href: "/tours/from/tangier" },
      { label: "Tours from Fes", href: "/tours/from/fes" },
      { label: "Day Trips & Excursions", href: "/excursions" },
      { label: "Private Transfers & Fleet", href: "/transfers" },
    ],
  },
  {
    heading: "Regions",
    links: [
      { label: "All Destinations", href: "/destinations" },
      { label: "Mediterranean North", href: "/destinations/mediterranean-north" },
      { label: "Chefchaouen & Rif", href: "/destinations/chefchaouen-rif" },
      { label: "Imperial Cities", href: "/destinations/imperial-cities" },
      { label: "Marrakech & High Atlas", href: "/destinations/marrakech-high-atlas" },
      { label: "Sahara Desert", href: "/destinations/sahara-desert" },
      { label: "Atlantic South", href: "/destinations/atlantic-south" },
    ],
  },
  {
    heading: "Agency & Legal",
    links: [
      { label: "Plan a Custom Trip", href: "/custom-trip" },
      { label: "Travel Journal & Guides", href: "/journal" },
      { label: "About Our Local Team", href: "/about" },
      { label: "Traveler Stories", href: "/reviews" },
      { label: "Practical FAQ", href: "/faq" },
      { label: "Contact Concierge", href: "/contact" },
      { label: "Privacy Policy (CNDP)", href: "/privacy-policy" },
      { label: "Cookie Policy", href: "/cookie-policy" },
      { label: "Terms of Use & CGV", href: "/terms-and-conditions" },
    ],
  },
] as const;
