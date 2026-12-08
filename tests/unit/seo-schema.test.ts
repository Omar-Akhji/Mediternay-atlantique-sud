import { describe, expect, it } from "vitest";

import {
  absoluteUrl,
  buildBlogPostingSchema,
  buildBreadcrumbSchema,
  buildTravelAgencySchema,
  buildWebsiteSchema,
} from "@/utils/schema.ts";
import { formatMetaDescription, formatPageTitle, isNoindexRoute } from "@/utils/seo.ts";

describe("SEO utilities", () => {
  it("formats titles within budget without duplicating site name", () => {
    expect(formatPageTitle(undefined, "Mediterany Atlantic Sud")).toBe("Mediterany Atlantic Sud");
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
});
