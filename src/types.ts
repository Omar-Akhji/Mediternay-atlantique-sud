/** Alternate locale URL for hreflang annotations. */
export interface AlternateLocale {
  /** Absolute canonical URL for this locale variant. */
  href: string;
  /** ISO 639-1 language code or language-REGION (e.g., `en`, `fr`, `x-default`). */
  hreflang: string;
}

/** Page metadata for `BaseHead` and layouts. */
export interface SeoProps {
  /** Optional hreflang alternate links for multilingual pages. */
  alternates?: AlternateLocale[];
  /** Page and social description. Defaults to `SITE_DESCRIPTION`. */
  description?: string;
  /** Social image. Defaults to `/og-image.jpg`. */
  image?: string;
  /** Accessible alt text for `og:image:alt` and `twitter:image:alt`. */
  imageAlt?: string;
  /** Social image intrinsic height in pixels (defaults to 630 for `/og-image.jpg`). */
  imageHeight?: number;
  /** Social image intrinsic width in pixels (defaults to 1200 for `/og-image.jpg`). */
  imageWidth?: number;
  /** Override `NOINDEX_ROUTES` for this page's robots tag. */
  noindex?: boolean;
  /**
   * Advanced override for structured data JSON-LD. Leave it out to use the automatic version. An
   * object adds to or replaces parts of it, an array emits multiple JSON-LD blocks, and `false`
   * turns it off. Skipped on noindex pages.
   */
  schema?: Record<string, unknown> | Record<string, unknown>[] | false;
  /** What kind of page this is, so search engines can describe it correctly. */
  schemaType?:
    /** A standard page. The safe default. */
    | "WebPage"
    /** Tells search engines this page is about your company or team. */
    | "AboutPage"
    /** Tells search engines this page is where people contact you. */
    | "ContactPage"
    /** A page that lists things, like a tour catalog or journal index. */
    | "CollectionPage"
    /** A news-style or long-form article. Includes the headline and social image. */
    | "Article"
    /** A blog post or travel guide. Includes the headline and social image. */
    | "BlogPosting"
    /** Legacy FAQPage type; kept for compatibility (note: Google retired FAQ rich results May 2026). */
    | "FAQPage";
  /** Page title. The site name is appended. */
  title?: string;
  /** Open Graph type. */
  type?: "website" | "article";
}

/** Client-safe tour summary passed into interactive islands. */
export interface SerializedTour {
  departureCity: string;
  durationDays: number;
  durationLabel: string;
  imageAlt: string;
  imageSrc: string;
  priceEur: number;
  region: string;
  regionsCovered: string[];
  shortTitle: string;
  slug: string;
  startCityLabel: string;
  style: string;
  summary: string;
  title: string;
}
