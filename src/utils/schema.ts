import { BUSINESS_INFO, SITE_NAME, SITE_URL } from "@/consts.ts";
import { type Locale, SUPPORTED_LOCALES } from "@/i18n/config.ts";

const SCHEMA_IN_STOCK = "https://schema.org/InStock";

export interface BreadcrumbItem {
  readonly name: string;
  readonly path: string;
}

/** Resolve an absolute URL against the canonical site origin with consistent trailingSlash: "never". */
export function absoluteUrl(path: string, site?: URL): string {
  const base = site ?? new URL(SITE_URL);
  const url = new URL(path, base);
  if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
    url.pathname = url.pathname.replace(/\/+$/u, "");
  }
  return url.href;
}

/** WebSite JSON-LD linked to the primary TravelAgency entity. */
export function buildWebsiteSchema(
  inLanguage: Locale,
  localizedHomePath: string,
  site?: URL,
): Record<string, unknown> {
  const rootHomeUrl = absoluteUrl("/", site);
  return {
    "@type": "WebSite",
    "@id": `${rootHomeUrl}#website`,
    name: SITE_NAME,
    url: absoluteUrl(localizedHomePath, site),
    inLanguage,
    publisher: { "@id": `${rootHomeUrl}#travel-agency` },
  };
}

/** TravelAgency (LocalBusiness subtype) JSON-LD with verified NAP, contact point & 5-decimal geo. */
export function buildTravelAgencySchema(site?: URL): Record<string, unknown> {
  const homeUrl = absoluteUrl("/", site);
  return {
    "@type": "TravelAgency",
    "@id": `${homeUrl}#travel-agency`,
    name: SITE_NAME,
    legalName: BUSINESS_INFO.legalName,
    description: BUSINESS_INFO.tagline,
    url: homeUrl,
    logo: { "@type": "ImageObject", url: absoluteUrl("/favicon.svg", site) },
    image: {
      "@type": "ImageObject",
      url: absoluteUrl("/og-image.jpg", site),
      width: 1200,
      height: 630,
    },
    telephone: BUSINESS_INFO.phoneDisplay,
    email: BUSINESS_INFO.email,
    priceRange: BUSINESS_INFO.priceRange,
    currenciesAccepted: "EUR, MAD",
    knowsLanguage: [...SUPPORTED_LOCALES],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: BUSINESS_INFO.phoneDisplay,
      email: BUSINESS_INFO.email,
      areaServed: "MA",
      availableLanguage: ["English", "French", "Spanish", "German"],
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: BUSINESS_INFO.streetAddress,
      addressLocality: BUSINESS_INFO.city,
      addressRegion: BUSINESS_INFO.region,
      postalCode: BUSINESS_INFO.postalCode,
      addressCountry: BUSINESS_INFO.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: BUSINESS_INFO.geo.latitude,
      longitude: BUSINESS_INFO.geo.longitude,
    },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      ...BUSINESS_INFO.openingHoursSpecification,
    },
    areaServed: BUSINESS_INFO.areaServed.map((city) => ({ "@type": "City", name: city })),
  };
}

/** Private Transfer Service JSON-LD matching visible per-vehicle EUR tariffs on /transfers. */
export function buildTransferServiceSchema(
  options: {
    routes: readonly { route: string; distance: string; duration: string; sedanEur: number }[];
    inLanguage: Locale;
    transfersPath: string;
  },
  site?: URL,
): Record<string, unknown> {
  const { routes, inLanguage, transfersPath } = options;
  const homeUrl = absoluteUrl("/", site);
  const serviceUrl = absoluteUrl(transfersPath, site);
  return {
    "@type": "Service",
    name: "Private Morocco Airport & Inter-City Chauffeur Transfers",
    serviceType: "Private Chauffeur Transfer",
    url: serviceUrl,
    inLanguage,
    provider: { "@id": `${homeUrl}#travel-agency` },
    areaServed: { "@type": "Country", name: "Morocco" },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Fixed-Rate Private Transfer Corridors (EUR per vehicle)",
      itemListElement: routes.map((item) => ({
        "@type": "Offer",
        price: String(item.sedanEur),
        priceCurrency: "EUR",
        availability: SCHEMA_IN_STOCK,
        url: serviceUrl,
        itemOffered: {
          "@type": "Service",
          name: `${item.route} (${item.distance}, ${item.duration})`,
        },
      })),
    },
  };
}

/** BreadcrumbList JSON-LD for multi-tier navigation hierarchy. */
export function buildBreadcrumbSchema(
  items: readonly BreadcrumbItem[],
  site?: URL,
): Record<string, unknown> {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path, site),
    })),
  };
}

/** ItemList JSON-LD for catalog and gateway collection pages. */
export function buildItemListSchema(
  name: string,
  items: readonly { name: string; path: string }[],
  site?: URL,
): Record<string, unknown> {
  return {
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      url: absoluteUrl(item.path, site),
    })),
  };
}

/** TouristTrip JSON-LD aligned strictly with visible tour itinerary and EUR pricing. */
export function buildTouristTripSchema(
  tour: {
    title: string;
    summary: string;
    path: string;
    priceEur: number;
    touristTypes: string[];
    stops: string[];
    inLanguage?: Locale;
    durationIso?: string;
  },
  imageUrl: string,
  site?: URL,
): Record<string, unknown> {
  const tripUrl = absoluteUrl(tour.path, site);
  const homeUrl = absoluteUrl("/", site);
  return {
    "@type": "TouristTrip",
    name: tour.title,
    description: tour.summary,
    url: tripUrl,
    image: imageUrl,
    ...(tour.inLanguage && { inLanguage: tour.inLanguage }),
    ...(tour.durationIso && { duration: tour.durationIso }),
    touristType: tour.touristTypes,
    provider: {
      "@type": "TravelAgency",
      "@id": `${homeUrl}#travel-agency`,
      name: SITE_NAME,
      url: homeUrl,
      telephone: BUSINESS_INFO.phoneDisplay,
    },
    itinerary: {
      "@type": "ItemList",
      numberOfItems: tour.stops.length,
      itemListElement: tour.stops.map((stop, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: { "@type": "TouristAttraction", name: stop },
      })),
    },
    offers: {
      "@type": "Offer",
      price: String(tour.priceEur),
      priceCurrency: "EUR",
      availability: SCHEMA_IN_STOCK,
      url: tripUrl,
    },
  };
}

/** TouristDestination JSON-LD for Moroccan regional pillar pages. */
export function buildTouristDestinationSchema(
  destination: {
    name: string;
    summary: string;
    path: string;
    highlights: string[];
    touristTypes: string[];
    inLanguage?: Locale;
  },
  imageUrl: string,
  site?: URL,
): Record<string, unknown> {
  return {
    "@type": "TouristDestination",
    name: destination.name,
    description: destination.summary,
    url: absoluteUrl(destination.path, site),
    image: imageUrl,
    ...(destination.inLanguage && { inLanguage: destination.inLanguage }),
    containedInPlace: { "@type": "Country", name: "Morocco" },
    touristType: destination.touristTypes,
    includesAttraction: destination.highlights.map((name) => ({
      "@type": "TouristAttraction",
      name,
    })),
  };
}

/** FAQPage JSON-LD matching visible FAQ accordion entries on tour and excursion pages. */
export function buildFaqPageSchema(
  faqs: readonly { question: string; answer: string }[],
  inLanguage?: Locale,
): Record<string, unknown> {
  return {
    "@type": "FAQPage",
    ...(inLanguage && { inLanguage }),
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

/** BlogPosting JSON-LD for Moroccan city travel guides. */
export function buildBlogPostingSchema(
  post: {
    title: string;
    description: string;
    path: string;
    publishedDate: string;
    tags: readonly string[];
    inLanguage?: Locale;
  },
  imageUrl: string,
  site?: URL,
): Record<string, unknown> {
  const articleUrl = absoluteUrl(post.path, site);
  const homeUrl = absoluteUrl("/", site);
  return {
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    url: articleUrl,
    image: imageUrl,
    datePublished: post.publishedDate,
    dateModified: post.publishedDate,
    ...(post.inLanguage && { inLanguage: post.inLanguage }),
    keywords: post.tags.join(", "),
    author: { "@id": `${homeUrl}#travel-agency` },
    publisher: { "@id": `${homeUrl}#travel-agency` },
    mainEntityOfPage: { "@type": "WebPage", "@id": articleUrl },
  };
}
