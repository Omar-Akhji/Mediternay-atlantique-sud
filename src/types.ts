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
  /** Page and social description. Defaults to the active locale's `site.defaultDescription`. */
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
   * Advanced override for structured data JSON-LD. Leave omitted to emit the default `schemaType`
   * node. An object merges into that default node; an array emits a single `@graph` block (or one
   * top-level node when length is 1, prepending the default node when `schemaType !== "WebPage"`
   * and absent); an empty array or `false` omits JSON-LD. Always skipped on noindex pages.
   */
  schema?: Record<string, unknown> | Record<string, unknown>[] | false;
  /** What kind of page this is, so search engines can describe it correctly. */
  schemaType?: /** A standard page. The safe default. */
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
    | "BlogPosting";
  /** Page title. The site name is appended. */
  title?: string;
  /** Open Graph type. */
  type?: "website" | "article";
}

/** Client-safe tour or excursion summary passed into interactive catalog islands. */
export interface SerializedTour {
  departureCity?: string;
  durationDays?: number;
  imageAlt: string;
  imageSrc: string;
  priceEur: number;
  region?: string;
  regionsCovered?: string[];
  shortTitle: string;
  slug: string;
  startCityLabel: string;
  summary: string;
}
