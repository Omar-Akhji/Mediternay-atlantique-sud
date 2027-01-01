import type { SerializedTour } from "@/types.ts";

export interface ResponsiveCardImage {
  readonly avifSrcset: string;
  readonly src: string;
  readonly webpSrcset: string;
}

export interface SerializableTourEntry {
  readonly data: {
    readonly departureCity: string;
    readonly durationDays: number;
    readonly heroAlt: string;
    readonly heroImage: { readonly src: string };
    readonly priceEur: number;
    readonly region: string;
    readonly regionsCovered: string[];
    readonly shortTitle: string;
    readonly startCityLabel: string;
    readonly summary: string;
  };
  readonly id: string;
}

export interface SerializableExcursionEntry {
  readonly data: {
    readonly departureCity: string;
    readonly heroAlt: string;
    readonly heroImage: { readonly src: string };
    readonly priceEur: number;
    readonly summary: string;
    readonly title: string;
  };
  readonly id: string;
}

export function serializeTour(
  entry: SerializableTourEntry,
  responsiveImage?: ResponsiveCardImage,
): SerializedTour {
  return {
    slug: entry.id,
    shortTitle: entry.data.shortTitle,
    region: entry.data.region,
    regionsCovered: entry.data.regionsCovered,
    departureCity: entry.data.departureCity,
    startCityLabel: entry.data.startCityLabel,
    durationDays: entry.data.durationDays,
    priceEur: entry.data.priceEur,
    summary: entry.data.summary,
    imageSrc: responsiveImage?.src ?? entry.data.heroImage.src,
    imageAlt: entry.data.heroAlt,
    ...(responsiveImage && {
      imageAvifSrcset: responsiveImage.avifSrcset,
      imageWebpSrcset: responsiveImage.webpSrcset,
    }),
  };
}

export function serializeExcursion(
  entry: SerializableExcursionEntry,
  responsiveImage?: ResponsiveCardImage,
): SerializedTour {
  return {
    slug: entry.id,
    shortTitle: entry.data.title,
    startCityLabel: entry.data.departureCity,
    priceEur: entry.data.priceEur,
    summary: entry.data.summary,
    imageSrc: responsiveImage?.src ?? entry.data.heroImage.src,
    imageAlt: entry.data.heroAlt,
    ...(responsiveImage && {
      imageAvifSrcset: responsiveImage.avifSrcset,
      imageWebpSrcset: responsiveImage.webpSrcset,
    }),
  };
}
