import type { SchemaContext } from "astro:content";
import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";

import { BLOG_CATEGORIES, MOROCCO_REGIONS } from "./data/morocco.ts";
import { translationDictionarySchema } from "./i18n/schema.ts";

const stringList = z.array(z.string());
const overviewList = z.array(z.string().min(1)).min(1);

const regionEnum = z.enum(MOROCCO_REGIONS);

const styleEnum = z.enum([
  "Private Luxury",
  "Desert Expedition",
  "Coastal & Surf",
  "Cultural & Heritage",
  "Grand Crossing",
]);

const gatewayCityEnum = z.enum(["marrakech", "casablanca", "tangier", "fes"]);
const tourDepartureCityEnum = z.enum(["marrakech", "casablanca", "tangier", "fes", "agadir"]);

const groupPricingItemSchema = z.object({
  travelers: z.string(),
  boutiqueEur: z.number().int(),
  luxuryEur: z.number().int(),
});

const itineraryDaySchema = z.object({
  day: z.number().int().min(1),
  title: z.string(),
  driveTime: z.string(),
  overnight: z.string(),
  description: z.string(),
});

const programStageSchema = z.object({
  time: z.string(),
  location: z.string(),
  title: z.string(),
  description: z.string(),
});

const accommodationTierSchema = z.object({
  tier: z.string(),
  examples: z.string(),
  notes: z.string(),
});

const seasonalGuideItemSchema = z.object({
  season: z.string(),
  weather: z.string(),
  bestFor: z.string(),
});

const drivingBenchmarkSchema = z.object({ destination: z.string(), duration: z.string() });

const faqItemSchema = z.object({ question: z.string(), answer: z.string() });

const gatewayDestinationLinkSchema = z.object({
  label: z.string().min(1),
  slug: z.string().min(1),
});

const gatewaySchema = z.object({
  id: gatewayCityEnum,
  slug: gatewayCityEnum,
  city: z.string(),
  airportCode: z.string(),
  arrivalHub: z.string(),
  headline: z.string(),
  intro: z.string(),
  metaDescription: z.string().min(1),
  logisticsNote: z.string(),
  bestRoutes: stringList,
  localBrief: stringList.min(1),
  pacingChecklist: stringList.min(1),
  destinationLinks: z.array(gatewayDestinationLinkSchema).min(1),
  drivingBenchmarks: z.array(drivingBenchmarkSchema),
  faqs: z.array(faqItemSchema),
});

const transferSchema = z.object({
  id: z.string(),
  route: z.string(),
  duration: z.string(),
  distance: z.string(),
  sedanEur: z.number().int().min(1),
  minivanEur: z.number().int().min(1),
  highlights: z.string(),
});

const fleetVehicleSchema = z.object({
  id: z.string(),
  name: z.string(),
  capacity: z.string(),
  bestFor: z.string(),
  features: stringList,
});

const blogCategoryEnum = z.enum(BLOG_CATEGORIES);

const blogCardVariantEnum = z.enum([
  "lead",
  "wide-light",
  "plate-dark",
  "dossier-teal",
  "magazine-split",
  "archival-ledger",
  "monolith-dark",
]);

const blogDetailItemSchema = z.object({ label: z.string().min(1), text: z.string().min(1) });

const blogAttractionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  bullets: z.array(blogDetailItemSchema).optional(),
});

// Validates `src/content/i18n/*.json` at build time; `src/i18n/index.ts` imports them synchronously.
const i18n = defineCollection({
  loader: glob({ base: "./src/content/i18n", pattern: "**/*.json" }),
  schema: translationDictionarySchema,
});

const tours = defineCollection({
  loader: glob({ base: "./src/content/tours", pattern: "**/*.json" }),
  schema: ({ image }: SchemaContext) =>
    z.object({
      title: z.string(),
      shortTitle: z.string(),
      metaTitle: z.string().min(1),
      metaDescription: z.string().min(1),
      region: regionEnum,
      regionsCovered: stringList,
      style: styleEnum,
      departureCity: tourDepartureCityEnum,
      startCityLabel: z.string(),
      endCityLabel: z.string(),
      durationDays: z.number().int().min(1),
      durationLabel: z.string(),
      priceEur: z.number().int().min(100),
      priceNote: z.string(),
      featured: z.boolean().default(false),
      summary: z.string(),
      heroImage: image(),
      heroAlt: z.string().min(10).max(125),
      highlights: stringList.min(3),
      routeStops: stringList.min(2),
      touristTypes: stringList,
      groupPricing: z.array(groupPricingItemSchema),
      itinerary: z.array(itineraryDaySchema),
      included: stringList,
      excluded: stringList,
      goodToKnow: stringList.min(1),
      accommodationTiers: z.array(accommodationTierSchema),
      overview: overviewList,
      faqs: z.array(faqItemSchema).min(1),
    }),
});

const destinations = defineCollection({
  loader: glob({ base: "./src/content/destinations", pattern: "**/*.json" }),
  schema: ({ image }: SchemaContext) =>
    z.object({
      name: z.string(),
      regionKey: regionEnum,
      tagline: z.string(),
      summary: z.string(),
      metaDescription: z.string().min(1),
      primaryGateway: z.object({ label: z.string().min(1), slug: gatewayCityEnum }),
      bestSeason: z.string(),
      idealDuration: z.string(),
      nearestAirports: z.string(),
      heroImage: image(),
      heroAlt: z.string().min(10).max(125),
      highlights: stringList.min(3),
      touristTypes: stringList,
      seasonalGuide: z.array(seasonalGuideItemSchema),
      localTips: stringList,
      order: z.number().int().min(1),
      overview: overviewList,
    }),
});

const excursions = defineCollection({
  loader: glob({ base: "./src/content/excursions", pattern: "**/*.json" }),
  schema: ({ image }: SchemaContext) =>
    z.object({
      title: z.string(),
      metaTitle: z.string().min(1),
      metaDescription: z.string().min(1),
      departureCity: z.enum(["Marrakech", "Tangier", "Casablanca", "Essaouira & Agadir"]),
      location: z.string(),
      durationLabel: z.string(),
      driveTime: z.string(),
      distanceLabel: z.string(),
      pickupLabel: z.string(),
      elevationLabel: z.string(),
      priceEur: z.number().int().min(20),
      priceNote: z.string(),
      summary: z.string(),
      heroImage: image(),
      heroAlt: z.string().min(10).max(125),
      highlights: stringList.min(3),
      routeStops: stringList.min(2),
      order: z.number().int().min(1),
      overview: overviewList,
      program: z.array(programStageSchema).min(1),
      included: stringList.min(1),
      excluded: stringList.min(1),
      goodToKnow: stringList.min(1),
      faqs: z.array(faqItemSchema).min(1),
    }),
});

const gateways = defineCollection({
  loader: file("src/content/data/gateways.json"),
  schema: ({ image }: SchemaContext) =>
    gatewaySchema.extend({ heroImage: image(), heroAlt: z.string().min(10).max(125) }),
});

const transfers = defineCollection({
  loader: file("src/content/data/transfers.json"),
  schema: transferSchema,
});

const fleet = defineCollection({
  loader: file("src/content/data/fleet.json"),
  schema: fleetVehicleSchema,
});

const blog = defineCollection({
  loader: glob({ base: "./src/content/blog", pattern: "**/*.json" }),
  schema: ({ image }: SchemaContext) =>
    z.object({
      title: z.string().min(1),
      shortTitle: z.string().min(1),
      description: z.string().min(1),
      tags: stringList.min(1),
      category: blogCategoryEnum,
      regionSlug: z.string().min(1),
      order: z.number().int().min(1),
      cardVariant: blogCardVariantEnum,
      publishedDate: z.iso.date(),
      readingTimeMinutes: z.number().int().min(1),
      coordinates: z.string().min(1),
      bestTime: z.string().min(1),
      gettingThere: z.string().min(1),
      stayOrTip: z.string().min(1),
      highlights: stringList.min(3),
      heroImage: image(),
      heroAlt: z.string().min(10).max(125),
      ctaLabel: z.string().min(1),
      intro: z.string().min(1),
      attractionsHeading: z.string().min(1),
      attractions: z.array(blogAttractionSchema).min(3),
      tipsHeading: z.string().min(1),
      practicalTips: z.array(blogDetailItemSchema).min(2),
    }),
});

export const collections = {
  i18n,
  tours,
  destinations,
  excursions,
  gateways,
  transfers,
  fleet,
  blog,
};
