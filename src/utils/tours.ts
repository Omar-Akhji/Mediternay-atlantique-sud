import type { CollectionEntry } from "astro:content";
import type { SerializedTour } from "@/types.ts";

export function serializeTour(entry: CollectionEntry<"tours">): SerializedTour {
  return {
    slug: entry.id,
    title: entry.data.title,
    shortTitle: entry.data.shortTitle,
    region: entry.data.region,
    regionsCovered: entry.data.regionsCovered,
    style: entry.data.style,
    departureCity: entry.data.departureCity,
    startCityLabel: entry.data.startCityLabel,
    durationDays: entry.data.durationDays,
    durationLabel: entry.data.durationLabel,
    priceEur: entry.data.priceEur,
    summary: entry.data.summary,
    imageSrc: entry.data.heroImage.src,
    imageAlt: entry.data.heroAlt,
  };
}
