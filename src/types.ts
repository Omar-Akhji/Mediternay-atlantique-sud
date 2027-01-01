/** Alternate locale URL for hreflang annotations. */
export interface AlternateLocale {
  /** Absolute canonical URL for this locale variant. */
  readonly href: string;
  /** ISO 639-1 language code or language-REGION (e.g., `en`, `fr`, `x-default`). */
  readonly hreflang: string;
}

/** Page metadata for `BaseHead` and layouts. */
export interface SeoProps {
  /** Optional hreflang alternate links for multilingual pages. */
  readonly alternates?: readonly AlternateLocale[];
  /** Page and social description. Defaults to the active locale's `site.defaultDescription`. */
  readonly description?: string;
  /** Social image. Defaults to `/og-image.jpg`. */
  readonly image?: string;
  /** Accessible alt text for `og:image:alt` and `twitter:image:alt`. */
  readonly imageAlt?: string;
  /** Social image intrinsic height in pixels (defaults to 630 for `/og-image.jpg`). */
  readonly imageHeight?: number;
  /** Social image intrinsic width in pixels (defaults to 1200 for `/og-image.jpg`). */
  readonly imageWidth?: number;
  /** Override `NOINDEX_ROUTES` for this page's robots tag. */
  readonly noindex?: boolean;
  /**
   * Advanced override for structured data JSON-LD. Leave omitted to emit the default `schemaType`
   * node. An object merges into that default node; an array emits a single `@graph` block (or one
   * top-level node when length is 1, prepending the default node when `schemaType !== "WebPage"`
   * and absent); an empty array or `false` omits JSON-LD. Always skipped on noindex pages.
   */
  readonly schema?: Record<string, unknown> | readonly Record<string, unknown>[] | false;
  /** What kind of page this is, so search engines can describe it correctly. */
  readonly schemaType?: /** A standard page. The safe default. */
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
  readonly title?: string;
  /** Open Graph type. */
  readonly type?: "website" | "article";
}

/** Client-safe tour or excursion summary passed into interactive catalog islands. */
export interface SerializedTour {
  readonly departureCity?: string;
  readonly durationDays?: number;
  readonly imageAlt: string;
  readonly imageAvifSrcset?: string;
  readonly imageSrc: string;
  readonly imageWebpSrcset?: string;
  readonly priceEur: number;
  readonly region?: string;
  readonly regionsCovered?: readonly string[];
  readonly shortTitle: string;
  readonly slug: string;
  readonly startCityLabel: string;
  readonly summary: string;
}
