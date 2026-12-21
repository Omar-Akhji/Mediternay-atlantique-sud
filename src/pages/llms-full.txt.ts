import { getCollection } from "astro:content";
import type { APIRoute } from "astro";

import { BUSINESS_INFO, SITE_NAME, SITE_URL } from "@/consts.ts";
import { FAQ_CATEGORIES } from "@/data/morocco.ts";

export async function buildLlmsFullTxt(site?: URL): Promise<string> {
  const baseUrl = site ?? new URL(SITE_URL);
  const [tours, excursions, gateways, transfers, fleet] = await Promise.all([
    getCollection("tours"),
    getCollection("excursions"),
    getCollection("gateways"),
    getCollection("transfers"),
    getCollection("fleet"),
  ]);

  const sortedTours = tours.toSorted((a, b) => a.data.durationDays - b.data.durationDays);
  const sortedExcursions = excursions.toSorted((a, b) => a.data.order - b.data.order);

  const lines: string[] = [
    `# ${SITE_NAME}: Full Route, Excursion & Logistics Reference`,
    "",
    `> Extended machine-readable catalog for ${BUSINESS_INFO.legalName} (${baseUrl.origin}). Contains complete multi-day itineraries, timed day-trip programs, desert comparisons, private transfer tariffs, fleet capacities, and traveler FAQs.`,
    "",
    "## Morocco Desert Comparison (From Marrakech)",
    "",
    "| Desert Zone | Distance & Drive | Terrain & Dunes | Vehicle Required | Ideal Length | Starting Price |",
    "|---|---|---|---|---|---|",
    "| Erg Chebbi (Merzouga) | 560 km, 8.5 to 9h (split over 2 days) | Orange Sahara sand dunes up to 150 m | Paved road (4x4 or Mercedes van) | 3 to 4 days (or 3 days to Fes) | From EUR 295 pp |",
    "| Erg Chigaga (M'Hamid) | 460 km paved + 60 km off-road piste | 40 km wide wild dunes up to 300 m, remote | 4x4 Toyota Land Cruiser mandatory | 3 days via Zagora and Lake Iriqui | From EUR 340 pp |",
    "| Agafay Desert | 40 km southwest, 45 min each way | Pale rocky hamada hills (no sand dunes), Atlas views | Any private A/C vehicle | 6-hour sunset camel ride & dinner | From EUR 55 pp |",
    "",
    "## Multi-Day Private Tours (Full Itineraries)",
    "",
  ];

  for (const tour of sortedTours) {
    const url = new URL(`/tours/${tour.id}`, baseUrl).href;
    lines.push(
      `### ${tour.data.title}`,
      `- URL: ${url}`,
      `- Duration: ${tour.data.durationLabel} | Start: ${tour.data.startCityLabel} | End: ${tour.data.endCityLabel} | Price: From EUR ${tour.data.priceEur} pp`,
      `- Route Stops: ${tour.data.routeStops.join(", ")}`,
      `- Summary: ${tour.data.summary}`,
      "",
      "#### Day-by-Day Road Log",
    );
    for (const day of tour.data.itinerary) {
      lines.push(
        `- Day ${day.day} (${day.title.replaceAll(" → ", " to ")}): ${day.driveTime}; Overnight: ${day.overnight}. ${day.description}`,
      );
    }
    lines.push("", "#### Frequently Asked Questions");
    for (const faq of tour.data.faqs) {
      lines.push(`- Q: ${faq.question} A: ${faq.answer}`);
    }
    lines.push("");
  }

  lines.push("## Marrakech Day Excursions (Full Schedules)", "");

  for (const exc of sortedExcursions) {
    const url = new URL(`/excursions/${exc.id}`, baseUrl).href;
    lines.push(
      `### ${exc.data.title}`,
      `- URL: ${url}`,
      `- Location: ${exc.data.location} | Duration: ${exc.data.durationLabel} | Distance: ${exc.data.distanceLabel} | Pickup: ${exc.data.pickupLabel} | Price: From EUR ${exc.data.priceEur} pp`,
      `- Summary: ${exc.data.summary}`,
      "",
      "#### Timed Schedule",
    );
    for (const stage of exc.data.program) {
      lines.push(`- ${stage.time} (${stage.location}): ${stage.title}. ${stage.description}`);
    }
    lines.push("", "#### Frequently Asked Questions");
    for (const faq of exc.data.faqs) {
      lines.push(`- Q: ${faq.question} A: ${faq.answer}`);
    }
    lines.push("");
  }

  lines.push("## Private Fleet & Airport Transfers", "");
  for (const item of fleet) {
    lines.push(
      `- ${item.data.name} (${item.data.capacity}): Best for ${item.data.bestFor}. Features: ${item.data.features.join(", ")}.`,
    );
  }
  lines.push("");
  for (const tr of transfers) {
    lines.push(
      `- ${tr.data.route}: ${tr.data.distance} (${tr.data.duration}), Sedan EUR ${tr.data.sedanEur}, Minivan EUR ${tr.data.minivanEur}. ${tr.data.highlights}`,
    );
  }

  lines.push("", "## Arrival Gateways & Driving Benchmarks", "");
  for (const entry of gateways) {
    const gw = entry.data;
    const benchmarks = gw.drivingBenchmarks
      .map((b) => `${b.destination}: ${b.duration}`)
      .join("; ");
    lines.push(
      `- ${gw.city} (${gw.airportCode}): ${gw.arrivalHub}. Typical drives: ${benchmarks}.`,
    );
  }

  lines.push("", "## General Morocco Travel FAQs", "");
  for (const cat of FAQ_CATEGORIES) {
    for (const item of cat.items) {
      lines.push(`- Q: ${item.question} A: ${item.answer}`);
    }
  }
  lines.push("");

  return lines.join("\n");
}

export const GET: APIRoute = async ({ site }) =>
  new Response(await buildLlmsFullTxt(site), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=86400, s-maxage=604800",
    },
  });
