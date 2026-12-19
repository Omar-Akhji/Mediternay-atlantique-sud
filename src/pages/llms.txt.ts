import { getCollection } from "astro:content";
import type { APIRoute } from "astro";

import { BUSINESS_INFO, SITE_NAME, SITE_URL } from "@/consts.ts";

export async function buildLlmsTxt(site?: URL): Promise<string> {
  const baseUrl = site ?? new URL(SITE_URL);
  const [tours, excursions, destinations, gateways, transfers, blogPosts] = await Promise.all([
    getCollection("tours"),
    getCollection("excursions"),
    getCollection("destinations"),
    getCollection("gateways"),
    getCollection("transfers"),
    getCollection("blog"),
  ]);

  const sortedTours = tours.toSorted((a, b) => a.data.durationDays - b.data.durationDays);
  const sortedExcursions = excursions.toSorted((a, b) => a.data.order - b.data.order);
  const sortedDestinations = destinations.toSorted((a, b) => a.data.order - b.data.order);
  const sortedBlogPosts = blogPosts.toSorted((a, b) => a.data.order - b.data.order);

  const lines: string[] = [
    `# ${SITE_NAME}`,
    "",
    `> Direct local Moroccan tour operator (${BUSINESS_INFO.legalName}, Marrakech) running private multi-day overland routes, single-day Marrakech excursions, and private airport transfers from the Mediterranean North to the Sahara Desert and Atlantic South in English, French, Spanish, and German.`,
    "",
    `Headquarters: ${BUSINESS_INFO.streetAddress}, ${BUSINESS_INFO.postalCode} ${BUSINESS_INFO.city}, ${BUSINESS_INFO.countryName}. Operating hours: Daily, 08:00 to 20:00 (GMT+1). Languages: English (/), French (/fr), Spanish (/es), German (/de). Regulatory framework: ${BUSINESS_INFO.regulatory.category}. Area served: ${BUSINESS_INFO.areaServed.join(", ")}.`,
    "",
    "## Core Pages",
    "",
    `- [All Private Morocco Tours](${new URL("/tours", baseUrl).href}): ${sortedTours.length} multi-day private circuits (3 to 10 days) starting from Marrakech, Fes, Casablanca, Tangier, and Agadir.`,
    `- [Marrakech Day Excursions](${new URL("/excursions", baseUrl).href}): ${sortedExcursions.length} single-day trips from Marrakech (Ouzoud Waterfalls, Essaouira, Imlil, Ourika Valley, Agafay Desert, Sunrise Hot Air Balloon).`,
    `- [Morocco Regional Guides](${new URL("/destinations", baseUrl).href}): ${sortedDestinations.length} regional destination guides with seasonal climate tables and local tips.`,
    `- [Morocco City Travel Guides Blog](${new URL("/blog", baseUrl).href}): ${sortedBlogPosts.length} practical city guides covering Marrakech, Fes, Chefchaouen, Essaouira, Rabat, Meknes, and Roman Volubilis.`,
    `- [Private Transfers & Touring Fleet](${new URL("/transfers", baseUrl).href}): Fixed per-vehicle EUR rates for inter-city transfers and airport pickups.`,
    `- [About Mediterany Atlantic Sud](${new URL("/about", baseUrl).href}): Local ground operator profile, licensed fleet standards, and transparent pricing policy.`,
    `- [Morocco Travel FAQ](${new URL("/faq", baseUrl).href}): Booking, EUR pricing, cancellation terms, seasons, licensing, visas, ATMs, and packing answers.`,
    `- [Contact & Custom Trip Planner](${new URL("/contact", baseUrl).href}): Direct planning desk and interactive custom route wizard.`,
    "",
    "## Multi-Day Private Tours",
    "",
  ];

  for (const tour of sortedTours) {
    const url = new URL(`/tours/${tour.id}`, baseUrl).href;
    lines.push(
      `- [${tour.data.title}](${url}): ${tour.data.durationLabel}, ${tour.data.startCityLabel} to ${tour.data.endCityLabel}, from EUR ${tour.data.priceEur} per person. ${tour.data.summary}`,
    );
  }

  lines.push("", "## Marrakech Day Excursions", "");

  for (const exc of sortedExcursions) {
    const url = new URL(`/excursions/${exc.id}`, baseUrl).href;
    lines.push(
      `- [${exc.data.title}](${url}): ${exc.data.durationLabel}, ${exc.data.distanceLabel}, from EUR ${exc.data.priceEur} per person. ${exc.data.summary}`,
    );
  }

  lines.push("", "## Departure Gateways", "");

  for (const entry of gateways) {
    const gw = entry.data;
    const url = new URL(`/tours/from/${gw.slug}`, baseUrl).href;
    lines.push(
      `- [Tours from ${gw.city} (${gw.airportCode})](${url}): ${gw.arrivalHub}. ${gw.intro}`,
    );
  }

  lines.push("", "## Morocco Regions", "");

  for (const dest of sortedDestinations) {
    const url = new URL(`/destinations/${dest.id}`, baseUrl).href;
    lines.push(
      `- [${dest.data.name}](${url}): Best season ${dest.data.bestSeason}, ideal stay ${dest.data.idealDuration}. ${dest.data.summary}`,
    );
  }

  lines.push("", "## Morocco City Travel Guides (Blog)", "");

  for (const post of sortedBlogPosts) {
    const url = new URL(`/blog/${post.id}`, baseUrl).href;
    lines.push(
      `- [${post.data.title}](${url}): ${post.data.category}, ${post.data.coordinates}, best timing ${post.data.bestTime}. ${post.data.description}`,
    );
  }

  const transfersUrl = new URL("/transfers#transfer-rates", baseUrl).href;

  lines.push(
    "",
    "## Fixed Private Transfer Routes (Per Vehicle)",
    "",
    ...transfers.map(
      (entry) =>
        `- [${entry.data.route}](${transfersUrl}): ${entry.data.distance}, ${entry.data.duration}, Sedan EUR ${entry.data.sedanEur} / Minivan EUR ${entry.data.minivanEur}.`,
    ),
    "",
    "## Optional",
    "",
    `- [Full Route & Schedule Reference (/llms-full.txt)](${new URL("/llms-full.txt", baseUrl).href}): Complete day-by-day tour road logs, timed excursion schedules, desert comparison table, and FAQs.`,
    `- [XML Sitemap](${new URL("/sitemap-index.xml", baseUrl).href}): Full multilingual sitemap across en, fr, es, and de.`,
    `- [Terms of Use & CGV](${new URL("/terms-and-conditions", baseUrl).href}): Deposit, cancellation, and operator liability terms.`,
    `- [Privacy Policy (CNDP Law 09-08)](${new URL("/privacy-policy", baseUrl).href}): Moroccan data protection disclosures.`,
    "",
  );

  return lines.join("\n");
}

export const GET: APIRoute = async ({ site }) =>
  new Response(await buildLlmsTxt(site), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=86400, s-maxage=604800",
    },
  });
