import { describe, expect, it } from "vitest";

import {
  absoluteUrl,
  buildBlogPostingSchema,
  buildBreadcrumbSchema,
  buildFaqPageSchema,
  buildItemListSchema,
  buildTouristDestinationSchema,
  buildTouristTripSchema,
  buildTransferServiceSchema,
  buildTravelAgencySchema,
  buildWebsiteSchema,
} from "@/utils/schema.ts";
import { formatMetaDescription, formatPageTitle, isNoindexRoute } from "@/utils/seo.ts";

describe("SEO utilities", () => {
  it("formats titles within budget without duplicating site name", () => {
    expect(formatPageTitle(undefined, "Mediterany Atlantic Sud")).toBe("Mediterany Atlantic Sud");
    expect(formatPageTitle(" ".repeat(3), "Mediterany Atlantic Sud")).toBe(
      "Mediterany Atlantic Sud",
    );
    expect(formatPageTitle("Sahara Tours", "Mediterany Atlantic Sud")).toBe(
      "Sahara Tours | Mediterany Atlantic Sud",
    );
    expect(
      formatPageTitle("Mediterany Atlantic Sud — Private Tours", "Mediterany Atlantic Sud"),
    ).toBe("Mediterany Atlantic Sud — Private Tours");
    expect(formatPageTitle("A".repeat(80), "Mediterany Atlantic Sud").length).toBeLessThanOrEqual(
      60,
    );
  });

  it("truncates meta descriptions cleanly at word boundaries", () => {
    const longDesc = "Private Morocco journeys from Tangier to Dakhla. ".repeat(5);
    const result = formatMetaDescription(longDesc, 158);
    expect(result.length).toBeLessThanOrEqual(158);
    expect(result.endsWith("…")).toBe(true);
  });

  it("identifies noindex routes regardless of surrounding slashes", () => {
    expect(isNoindexRoute("/404")).toBe(true);
    expect(isNoindexRoute("/example-components/")).toBe(true);
    expect(isNoindexRoute("/tours")).toBe(false);
  });
});

describe("Schema.org JSON-LD builders", () => {
  const site = new URL("https://mediterany-atlanticsud.ma");

  it("enforces trailingSlash: never on canonical absolute URLs", () => {
    expect(absoluteUrl("/", site)).toBe("https://mediterany-atlanticsud.ma/");
    expect(absoluteUrl("/fr/tours/", site)).toBe("https://mediterany-atlanticsud.ma/fr/tours");
  });

  it("builds TravelAgency, WebSite, and BreadcrumbList schemas with locale metadata", () => {
    const agency = buildTravelAgencySchema(site);
    expect(agency["@type"]).toBe("TravelAgency");
    expect(agency["@id"]).toBe("https://mediterany-atlanticsud.ma/#travel-agency");

    const website = buildWebsiteSchema("fr", "/fr", site);
    expect(website["@type"]).toBe("WebSite");
    expect(website["inLanguage"]).toBe("fr");
    expect(website["url"]).toBe("https://mediterany-atlanticsud.ma/fr");

    const crumbs = buildBreadcrumbSchema(
      [
        { name: "Home", path: "/" },
        { name: "Tours", path: "/tours" },
      ],
      site,
    );
    expect(crumbs["@type"]).toBe("BreadcrumbList");
    const serialized = JSON.stringify(crumbs).replaceAll("<", String.raw`\u003c`);
    expect(serialized).not.toContain("</script>");
  });

  it("builds BlogPosting schema with publisher reference and safe serialization", () => {
    const post = buildBlogPostingSchema(
      {
        title: "Marrakech Travel Guide: Medina, Palaces, and Souks",
        description: "Jemaa el-Fnaa, palaces, and historic medina souks.",
        path: "/blog/marrakech/",
        publishedDate: "2026-12-07",
        tags: ["Marrakech", "Imperial Cities"],
        inLanguage: "en",
      },
      "https://mediterany-atlanticsud.ma/marrakech.webp",
      site,
    );

    expect(post["@type"]).toBe("BlogPosting");
    expect(post["url"]).toBe("https://mediterany-atlanticsud.ma/blog/marrakech");
    expect(post["inLanguage"]).toBe("en");
    expect(post["datePublished"]).toBe("2026-12-07");
    expect(post["publisher"]).toEqual({
      "@id": "https://mediterany-atlanticsud.ma/#travel-agency",
    });
    expect(JSON.stringify(post).replaceAll("<", String.raw`\u003c`)).not.toContain("</script>");
  });

  it("builds TransferService, ItemList, TouristTrip, TouristDestination, and FAQPage schemas", () => {
    const transfer = buildTransferServiceSchema(
      {
        routes: [
          { route: "Marrakech to Essaouira", distance: "180 km", duration: "2h 45m", sedanEur: 95 },
        ],
        inLanguage: "es",
        transfersPath: "/es/transfers/",
      },
      site,
    );
    expect(transfer["@type"]).toBe("Service");
    expect(transfer["inLanguage"]).toBe("es");
    expect(transfer["url"]).toBe("https://mediterany-atlanticsud.ma/es/transfers");

    const list = buildItemListSchema(
      "Private Tours",
      [{ name: "Sahara 3 Days", path: "/tours/sahara" }],
      site,
    );
    expect(list["@type"]).toBe("ItemList");
    expect(list["numberOfItems"]).toBe(1);

    const trip = buildTouristTripSchema(
      {
        title: "Sahara Loop",
        summary: "Private loop.",
        path: "/tours/sahara/",
        priceEur: 295,
        touristTypes: ["Couples"],
        stops: ["Marrakech", "Merzouga"],
        inLanguage: "de",
        durationIso: "P3D",
      },
      "https://mediterany-atlanticsud.ma/sahara.webp",
      site,
    );
    expect(trip["@type"]).toBe("TouristTrip");
    expect(trip["inLanguage"]).toBe("de");
    expect(trip["duration"]).toBe("P3D");

    const destination = buildTouristDestinationSchema(
      {
        name: "Sahara Desert",
        summary: "Erg Chebbi and Erg Chigaga.",
        path: "/destinations/sahara/",
        highlights: ["Erg Chebbi"],
        touristTypes: ["Photographers"],
        inLanguage: "fr",
      },
      "https://mediterany-atlanticsud.ma/sahara.webp",
      site,
    );
    expect(destination["@type"]).toBe("TouristDestination");
    expect(destination["inLanguage"]).toBe("fr");

    const faq = buildFaqPageSchema([{ question: "Currency?", answer: "EUR or MAD." }], "en");
    expect(faq["@type"]).toBe("FAQPage");
    expect(faq["inLanguage"]).toBe("en");
  });
});
