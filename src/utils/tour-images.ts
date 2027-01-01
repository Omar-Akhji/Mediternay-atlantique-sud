import { getImage } from "astro:assets";
import type { ImageMetadata } from "astro";

import type { SerializedTour } from "@/types.ts";
import {
  type ResponsiveCardImage,
  type SerializableExcursionEntry,
  type SerializableTourEntry,
  serializeExcursion,
  serializeTour,
} from "@/utils/tours.ts";

export async function buildCardResponsiveImage(src: ImageMetadata): Promise<ResponsiveCardImage> {
  const [avif, webp] = await Promise.all([
    getImage({ src, widths: [400, 640, 820], format: "avif", quality: "mid" }),
    getImage({ src, widths: [400, 640, 820], format: "webp", quality: "mid" }),
  ]);
  return { avifSrcset: avif.srcSet.attribute, webpSrcset: webp.srcSet.attribute, src: webp.src };
}

export async function serializeTourCard(
  entry: SerializableTourEntry & { readonly data: { readonly heroImage: ImageMetadata } },
): Promise<SerializedTour> {
  const responsiveImage = await buildCardResponsiveImage(entry.data.heroImage);
  return serializeTour(entry, responsiveImage);
}

export async function serializeExcursionCard(
  entry: SerializableExcursionEntry & { readonly data: { readonly heroImage: ImageMetadata } },
): Promise<SerializedTour> {
  const responsiveImage = await buildCardResponsiveImage(entry.data.heroImage);
  return serializeExcursion(entry, responsiveImage);
}
