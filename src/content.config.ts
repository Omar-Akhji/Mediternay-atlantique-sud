import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { defineCollection } from "astro:content";
import type { SchemaContext } from "astro:content";

const regionEnum = z.enum([
  "Mediterranean North",
  "Chefchaouen & Rif",
  "Imperial Cities",
  "Marrakech & High Atlas",
  "Sahara Desert",
  "Atlantic South",
]);

const styleEnum = z.enum([
  "Private Luxury",
  "Desert Expedition",
  "Coastal & Surf",
  "Cultural & Heritage",
  "Grand Crossing",
]);

const departureCityEnum = z.enum(["marrakech", "casablanca", "tangier", "fes"]);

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

const tours = defineCollection({
  loader: glob({ base: "./src/content/tours", pattern: "**/*.md" }),
  schema: ({ image }: SchemaContext) =>
    z.object({
      title: z.string(),
      shortTitle: z.string(),
      region: regionEnum,
      regionsCovered: z.array(z.string()),
      style: styleEnum,
      departureCity: departureCityEnum,
      startCityLabel: z.string(),
      endCityLabel: z.string(),
      durationDays: z.number().int().min(1),
      durationLabel: z.string(),
      priceEur: z.number().int().min(100),
      featured: z.boolean().default(false),
      summary: z.string(),
      heroImage: image(),
      heroAlt: z.string().min(10).max(125),
      highlights: z.array(z.string()).min(3),
      routeStops: z.array(z.string()).min(2),
      touristTypes: z.array(z.string()),
      groupPricing: z.array(groupPricingItemSchema),
      itinerary: z.array(itineraryDaySchema),
      included: z.array(z.string()),
      excluded: z.array(z.string()),
      accommodationTiers: z.array(accommodationTierSchema),
    }),
});

const destinations = defineCollection({
  loader: glob({ base: "./src/content/destinations", pattern: "**/*.md" }),
  schema: ({ image }: SchemaContext) =>
    z.object({
      name: z.string(),
      regionKey: regionEnum,
      tagline: z.string(),
      summary: z.string(),
      bestSeason: z.string(),
      idealDuration: z.string(),
      nearestAirports: z.string(),
      heroImage: image(),
      heroAlt: z.string().min(10).max(125),
      highlights: z.array(z.string()).min(3),
      touristTypes: z.array(z.string()),
      seasonalGuide: z.array(seasonalGuideItemSchema),
      localTips: z.array(z.string()),
      order: z.number().int().min(1),
    }),
});

const excursions = defineCollection({
  loader: glob({ base: "./src/content/excursions", pattern: "**/*.md" }),
  schema: ({ image }: SchemaContext) =>
    z.object({
      title: z.string(),
      departureCity: z.enum(["Marrakech", "Tangier", "Casablanca", "Essaouira & Agadir"]),
      durationLabel: z.string(),
      driveTime: z.string(),
      priceEur: z.number().int().min(40),
      summary: z.string(),
      heroImage: image(),
      heroAlt: z.string().min(10).max(125),
      highlights: z.array(z.string()),
      order: z.number().int().min(1),
    }),
});

const journal = defineCollection({
  loader: glob({ base: "./src/content/journal", pattern: "**/*.md" }),
  schema: ({ image }: SchemaContext) =>
    z.object({
      title: z.string(),
      category: z.enum(["Planning", "Sahara", "Coastal Routes", "Culture"]),
      excerpt: z.string(),
      quickAnswer: z.string(),
      author: z.string(),
      authorRole: z.string(),
      publishDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      readTime: z.string(),
      heroImage: image(),
      heroAlt: z.string().min(10).max(125),
      relatedRegion: regionEnum,
    }),
});

export const collections = { tours, destinations, excursions, journal };
