import { BUSINESS_INFO, SITE_NAME, SITE_URL } from "@/consts.ts";

export interface BreadcrumbItem {
  name: string;
  path: string;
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

/** TravelAgency (LocalBusiness subtype) JSON-LD with verified NAP & 5-decimal geo precision. */
export function buildTravelAgencySchema(site?: URL): Record<string, unknown> {
  const homeUrl = absoluteUrl("/", site);
  return {
    "@type": "TravelAgency",
    "@id": `${homeUrl}#travel-agency`,
    name: SITE_NAME,
    legalName: BUSINESS_INFO.legalName,
    description: BUSINESS_INFO.tagline,
    url: homeUrl,
    image: absoluteUrl("/og-image.jpg", site),
    telephone: BUSINESS_INFO.phoneDisplay,
    email: BUSINESS_INFO.email,
    priceRange: BUSINESS_INFO.priceRange,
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

/** BreadcrumbList JSON-LD for multi-tier navigation hierarchy. */
export function buildBreadcrumbSchema(
  items: BreadcrumbItem[],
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
  items: { name: string; path: string }[],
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
  },
  imageUrl: string,
  site?: URL,
): Record<string, unknown> {
  const tripUrl = absoluteUrl(tour.path, site);
  return {
    "@type": "TouristTrip",
    name: tour.title,
    description: tour.summary,
    url: tripUrl,
    image: imageUrl,
    touristType: tour.touristTypes,
    provider: {
      "@type": "TravelAgency",
      "@id": `${absoluteUrl("/", site)}#travel-agency`,
      name: SITE_NAME,
      url: absoluteUrl("/", site),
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
      availability: "https://schema.org/InStock",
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
): Record<string, unknown> {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

/** BlogPosting JSON-LD with named local author and publish/updated dates. */
export function buildBlogPostingSchema(
  post: {
    title: string;
    excerpt: string;
    path: string;
    author: string;
    authorRole: string;
    publishDate: Date;
    updatedDate?: Date;
  },
  imageUrl: string,
  site?: URL,
): Record<string, unknown> {
  const postUrl = absoluteUrl(post.path, site);
  const homeUrl = absoluteUrl("/", site);
  return {
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    url: postUrl,
    image: imageUrl,
    datePublished: post.publishDate.toISOString().split("T", 1)[0],
    dateModified: (post.updatedDate ?? post.publishDate).toISOString().split("T", 1)[0],
    author: { "@type": "Organization", name: post.author, description: post.authorRole },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: homeUrl,
      logo: { "@type": "ImageObject", url: absoluteUrl("/favicon.svg", site) },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": postUrl },
  };
}
