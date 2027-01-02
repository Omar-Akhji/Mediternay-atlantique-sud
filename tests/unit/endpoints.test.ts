import type * as AstroContent from "astro:content";

import { describe, expect, it, vi } from "vitest";

import { NOINDEX_ROUTES, SITE_NAME, SITE_URL } from "@/consts.ts";
import { collections } from "@/content.config.ts";
import { buildLlmsTxt } from "@/pages/llms.txt.ts";
import { buildLlmsFullTxt } from "@/pages/llms-full.txt.ts";
import { buildRobotsTxt } from "@/pages/robots.txt.ts";

const MOCK_COLLECTIONS: Record<string, readonly unknown[]> = {
  tours: [
    {
      id: "sahara-erg-chebbi-3-days-marrakech",
      data: {
        title: "3-Day Sahara Tour",
        durationDays: 3,
        durationLabel: "3 Days / 2 Nights",
        startCityLabel: "Marrakech",
        endCityLabel: "Marrakech",
        priceEur: 295,
        summary: "Private Sahara desert loop.",
        routeStops: ["Marrakech", "Merzouga"],
        itinerary: [
          {
            day: 1,
            title: "Marrakech → Dades",
            driveTime: "5h",
            overnight: "Dades",
            description: "Cross the High Atlas.",
          },
        ],
        faqs: [{ question: "Private vehicle?", answer: "Yes, always private." }],
      },
    },
  ],
  excursions: [
    {
      id: "ouzoud-waterfalls-day-trip",
      data: {
        title: "Ouzoud Waterfalls Day Trip",
        order: 1,
        location: "Azilal",
        durationLabel: "10 hours",
        distanceLabel: "150 km",
        pickupLabel: "08:00",
        priceEur: 35,
        summary: "Day trip to Ouzoud cascades.",
        program: [
          {
            time: "08:00",
            location: "Marrakech",
            title: "Pickup",
            description: "Depart east toward Azilal.",
          },
        ],
        faqs: [{ question: "Lunch included?", answer: "Optional riverside lunch." }],
      },
    },
  ],
  destinations: [
    {
      id: "sahara-desert",
      data: {
        name: "Sahara Desert",
        order: 1,
        bestSeason: "Oct to Apr",
        idealDuration: "3 to 5 days",
        summary: "Erg Chebbi and Erg Chigaga.",
      },
    },
  ],
  gateways: [
    {
      id: "marrakech",
      data: {
        slug: "marrakech",
        city: "Marrakech",
        airportCode: "RAK",
        arrivalHub: "Marrakech Menara Airport (RAK)",
        intro: "Main southern gateway.",
        drivingBenchmarks: [{ destination: "Essaouira", duration: "2h 45m" }],
      },
    },
  ],
  transfers: [
    {
      id: "rak-esu",
      data: {
        route: "Marrakech to Essaouira",
        distance: "180 km",
        duration: "2h 45m",
        sedanEur: 95,
        minivanEur: 130,
        highlights: "Coastal argan road.",
      },
    },
  ],
  fleet: [
    {
      id: "tourneo",
      data: {
        name: "Ford Tourneo Custom 2025",
        capacity: "7 to 8 guests",
        bestFor: "Families and small groups",
        features: ["Tri-zone A/C", "Leather cabin"],
      },
    },
  ],
  blog: [
    {
      id: "marrakech",
      data: {
        title: "Marrakech Travel Guide",
        order: 1,
        category: "Imperial Cities",
        bestTime: "Mar to May",
        description: "Medina, palaces, and souks.",
      },
    },
  ],
};

vi.mock("astro:content", async (importOriginal) => {
  const actual = await importOriginal<typeof AstroContent>();
  const getCollection = vi.fn<(name: string) => Promise<readonly unknown[]>>();
  getCollection.mockImplementation(async (name) => {
    const items = await Promise.resolve(MOCK_COLLECTIONS[name] ?? []);
    return items;
  });
  return { ...actual, getCollection };
});

describe("Content collections and crawler text endpoints", () => {
  it("registers all eight typed content collections", () => {
    expect(Object.keys(collections).toSorted((a, b) => a.localeCompare(b))).toEqual([
      "blog",
      "destinations",
      "excursions",
      "fleet",
      "gateways",
      "i18n",
      "tours",
      "transfers",
    ]);
  });

  it("emits an open robots.txt for all search and AI crawlers without disallowing noindex routes", () => {
    const body = buildRobotsTxt();
    expect(body).toContain("User-agent: *");
    expect(body).toContain("Allow: /");
    expect(body).toContain("Content-Signal: ai-train=yes, search=yes, ai-input=yes");
    expect(body).not.toMatch(/^Disallow:/mu);
    for (const route of NOINDEX_ROUTES) {
      expect(body).not.toContain(`Disallow: ${route}`);
    }
    expect(body).toContain(`Sitemap: ${SITE_URL}/sitemap-index.xml`);
  });

  it("uses the provided Astro site URL for the robots.txt sitemap line", () => {
    const customOrigin = new URL("https://preview.example.com");
    const body = buildRobotsTxt(customOrigin);
    expect(body).toContain("Sitemap: https://preview.example.com/sitemap-index.xml");
  });

  it("renders /llms.txt and /llms-full.txt markdown catalogs with dynamic collection counts", async () => {
    const site = new URL(SITE_URL);
    const [summaryBody, fullBody] = await Promise.all([buildLlmsTxt(site), buildLlmsFullTxt(site)]);

    expect(summaryBody).toContain(`# ${SITE_NAME}`);
    expect(summaryBody).toContain("1 multi-day private circuits");
    expect(summaryBody).toContain("3-Day Sahara Tour");
    expect(summaryBody).toContain("Ouzoud Waterfalls Day Trip");

    expect(fullBody).toContain("Full Route, Excursion & Logistics Reference");
    expect(fullBody).toContain("Marrakech to Dades");
    expect(fullBody).toContain("Ford Tourneo Custom 2025");
  });
});
