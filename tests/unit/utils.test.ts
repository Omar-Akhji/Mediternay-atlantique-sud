import { describe, expect, it, vi } from "vitest";

import { BUSINESS_INFO, buildWhatsAppUrl, NOINDEX_ROUTES, SITE_NAME, SITE_URL } from "@/consts.ts";
import { HERO_SLIDES, ROUTE_MAP_NODES } from "@/data/morocco.ts";
import {
  buildMailtoHref,
  calculatePerPersonEur,
  clampDays,
  clampTravelers,
  copyText,
  diffDays,
  formatDotDate,
  formatInquiryBrief,
  getVehicleTier,
  groupDiscountFactor,
  isValidEmail,
  parseIsoDate,
  toIsoDate,
} from "@/utils/inquiry.ts";
import { buildMapDirectionsUrl, buildMapEmbedUrl } from "@/utils/map.ts";
import { slotContent } from "@/utils/slots.ts";
import { slug } from "@/utils/slug.ts";
import { mergeStyle } from "@/utils/style.ts";
import { serializeExcursion, serializeTour } from "@/utils/tours.ts";
import { uid } from "@/utils/unique-id.ts";

describe("consts and Morocco domain data invariants", () => {
  it("builds URL-encoded WhatsApp links and exposes valid core constants", () => {
    const url = buildWhatsAppUrl("Hello Marrakech & Sahara!");
    expect(url).toBe(
      `https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=Hello%20Marrakech%20%26%20Sahara!`,
    );
    expect(SITE_NAME.length).toBeGreaterThan(0);
    expect(SITE_URL.startsWith("https://")).toBe(true);
    expect(NOINDEX_ROUTES).toContain("/404");
  });

  it("maintains non-empty Morocco domain datasets with unique identifiers", () => {
    expect(HERO_SLIDES.length).toBeGreaterThanOrEqual(4);
    expect(new Set(HERO_SLIDES.map((slide) => slide.id)).size).toBe(HERO_SLIDES.length);
    expect(ROUTE_MAP_NODES.length).toBeGreaterThan(0);
    expect(new Set(ROUTE_MAP_NODES.map((node) => node.id)).size).toBe(ROUTE_MAP_NODES.length);
  });
});

describe("Lumos core utilities (slots, style, slug, uid)", () => {
  it("treats missing, whitespace-only, and comment-only slots as empty", async () => {
    const missing = {
      has: () => false,
      render: vi.fn<() => Promise<string>>().mockResolvedValue("ignored"),
    };
    const commentOnly = {
      has: () => true,
      render: vi.fn<() => Promise<string>>().mockResolvedValue("  <!-- comment --> \n "),
    };
    const populated = {
      has: () => true,
      render: vi.fn<() => Promise<string>>().mockResolvedValue("<p>Hello</p>"),
    };

    expect(await slotContent(missing)).toBe("");
    expect(await slotContent(commentOnly)).toBe("");
    expect(await slotContent(populated)).toBe("<p>Hello</p>");
  });

  it("merges inline string and object styles while preserving CSS custom properties", () => {
    expect(
      mergeStyle("--_strength: 50;", { backgroundColor: "red", "--custom-gap": "1rem", color: "" }),
    ).toBe("--_strength: 50; background-color: red; --custom-gap: 1rem");
    expect(mergeStyle(false, "")).toBeUndefined();
  });

  it("creates normalized field slugs and deterministic seeded IDs", () => {
    expect(slug("  Sahara & High Atlas 4x4! ")).toBe("sahara-high-atlas-4x4");
    expect(uid("accordion", "faq-group")).toBe(uid("accordion", "faq-group"));
    expect(uid("accordion", "faq-group")).not.toBe(uid("accordion", "other-group"));
    const first = uid("accordion");
    const second = uid("accordion");
    expect(first).not.toBe(second);
    expect(first.startsWith("accordion-")).toBe(true);
  });
});

describe("Inquiry date and email validation utilities", () => {
  it("formats, parses, and diffs YYYY-MM-DD dates safely while rejecting overflow/malformed dates", () => {
    const date = new Date(2026, 11, 15);
    expect(toIsoDate(date)).toBe("2026-12-15");
    expect(toIsoDate(new Date("invalid"))).toBe("");
    expect(formatDotDate("2026-12-15")).toBe("15.12.2026");
    expect(formatDotDate("")).toBe("");
    expect(parseIsoDate("not-a-date")).toBeNull();
    expect(parseIsoDate("2026-02-31")).toBeNull();
    expect(parseIsoDate("2026-13-01")).toBeNull();
    expect(parseIsoDate("2026--01")).toBeNull();
    expect(parseIsoDate("2026-05-10-extra")).toBeNull();
    expect(diffDays("2026-12-15", "2026-12-18")).toBe(3);
    expect(diffDays("2026-12-15", "2026-12-15")).toBe(0);
    expect(diffDays("", "2026-12-18")).toBeNull();
  });

  it("validates traveler email addresses strictly", () => {
    expect(isValidEmail("traveler@example.com")).toBe(true);
    expect(isValidEmail("  guest+morocco@sub.domain.co.uk  ")).toBe(true);
    expect(isValidEmail("")).toBe(false);
    expect(isValidEmail("missing-at.com")).toBe(false);
    expect(isValidEmail("no-tld@localhost")).toBe(false);
    expect(isValidEmail("bad@.example.com")).toBe(false);
    expect(isValidEmail("bad@example..com")).toBe(false);
    expect(isValidEmail("has space@example.com")).toBe(false);
  });

  it("clamps day count to [3, 16] and traveler count to [1, 14]", () => {
    expect(clampDays(1)).toBe(3);
    expect(clampDays(2)).toBe(3);
    expect(clampDays(3)).toBe(3);
    expect(clampDays(8)).toBe(8);
    expect(clampDays(16)).toBe(16);
    expect(clampDays(17)).toBe(16);
    expect(clampDays(100)).toBe(16);
    expect(clampDays(0)).toBe(3);
    expect(clampDays(-5)).toBe(3);
    expect(clampDays(Number("invalid"))).toBe(3);
    expect(clampDays(Number("Infinity"))).toBe(3);

    expect(clampTravelers(0)).toBe(1);
    expect(clampTravelers(1)).toBe(1);
    expect(clampTravelers(2)).toBe(2);
    expect(clampTravelers(14)).toBe(14);
    expect(clampTravelers(15)).toBe(14);
    expect(clampTravelers(100)).toBe(14);
    expect(clampTravelers(-3)).toBe(1);
    expect(clampTravelers(Number("invalid"))).toBe(1);
    expect(clampTravelers(Number("-Infinity"))).toBe(1);
  });

  it("applies group discount factors for per-person pricing", () => {
    expect(groupDiscountFactor(1)).toBe(1);
    expect(groupDiscountFactor(2)).toBe(1);
    expect(groupDiscountFactor(3)).toBe(0.88);
    expect(groupDiscountFactor(4)).toBe(0.88);
    expect(groupDiscountFactor(5)).toBe(0.8);
    expect(groupDiscountFactor(10)).toBe(0.8);
  });

  it("calculates per-person EUR price with tier and group discount", () => {
    // Boutique: 195/day base
    expect(calculatePerPersonEur(3, 1, "boutique")).toBe(Math.round(3 * 195 * 1));
    expect(calculatePerPersonEur(3, 3, "boutique")).toBe(Math.round(3 * 195 * 0.88));
    expect(calculatePerPersonEur(3, 5, "boutique")).toBe(Math.round(3 * 195 * 0.8));
    // Luxury: 310/day base
    expect(calculatePerPersonEur(3, 1, "luxury")).toBe(Math.round(3 * 310 * 1));
    expect(calculatePerPersonEur(5, 4, "luxury")).toBe(Math.round(5 * 310 * 0.88));
  });

  it("determines locale-neutral vehicle tier by traveler count", () => {
    expect(getVehicleTier(1)).toBe("suv");
    expect(getVehicleTier(3)).toBe("suv");
    expect(getVehicleTier(4)).toBe("vclass");
    expect(getVehicleTier(6)).toBe("vclass");
    expect(getVehicleTier(7)).toBe("minibus");
    expect(getVehicleTier(14)).toBe("minibus");
  });

  it("builds Google Maps embed and directions URLs with locale", () => {
    const routeUrl = buildMapEmbedUrl(
      { kind: "route", places: ["Marrakech, Morocco", "Merzouga, Morocco"] },
      "m",
      "fr",
    );
    expect(routeUrl).toContain("hl=fr");
    expect(routeUrl).toContain("saddr=Marrakech");
    expect(routeUrl).toContain("daddr=Merzouga");

    const placeUrl = buildMapEmbedUrl(
      { kind: "place", query: "Fes, Morocco", zoom: 10 },
      "k",
      "de",
    );
    expect(placeUrl).toContain("hl=de");
    expect(placeUrl).toContain("t=k");
    expect(placeUrl).toContain("z=10");

    expect(buildMapDirectionsUrl(["Tangier, Morocco", "Fes, Morocco"])).toBe(
      "https://www.google.com/maps/dir/Tangier%2C%20Morocco/Fes%2C%20Morocco",
    );
  });

  it("formats plain-text inquiry briefs while dropping blank entries", () => {
    expect(
      formatInquiryBrief("Private Route Inquiry", [
        ["Name", "  Nadia  "],
        ["Phone", " \t "],
        ["Email", "nadia@example.com"],
        ["Notes", undefined],
      ]),
    ).toBe("Private Route Inquiry\nName: Nadia\nEmail: nadia@example.com");
  });

  it("builds encoded mailto links and handles clipboard availability safely", async () => {
    expect(buildMailtoHref("desk@example.com", "Sahara & Atlas", "Line 1\nLine 2")).toBe(
      "mailto:desk@example.com?subject=Sahara%20%26%20Atlas&body=Line%201%0ALine%202",
    );

    vi.stubGlobal("navigator", {});
    expect(await copyText("hello")).toBe(false);

    const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue();
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    expect(await copyText("hello")).toBe(true);
    expect(writeText).toHaveBeenCalledWith("hello");

    vi.stubGlobal("navigator", {
      clipboard: { writeText: vi.fn<() => Promise<void>>().mockRejectedValue(new Error("Denied")) },
    });
    expect(await copyText("hello")).toBe(false);
    vi.unstubAllGlobals();
  });
});

describe("serializeTour and serializeExcursion", () => {
  it("extracts client-safe tour and excursion fields without fabricating unused metadata", () => {
    const fakeTour = {
      id: "sahara-3-days",
      data: {
        shortTitle: "Erg Chebbi 3D",
        region: "Sahara Desert",
        regionsCovered: ["High Atlas", "Sahara"],
        departureCity: "marrakech",
        startCityLabel: "Marrakech",
        durationDays: 3,
        priceEur: 295,
        summary: "Private Sahara desert loop.",
        heroImage: { src: "/_astro/sahara.webp" },
        heroAlt: "Erg Chebbi dunes",
      },
    };

    expect(serializeTour(fakeTour)).toEqual({
      slug: "sahara-3-days",
      shortTitle: "Erg Chebbi 3D",
      region: "Sahara Desert",
      regionsCovered: ["High Atlas", "Sahara"],
      departureCity: "marrakech",
      startCityLabel: "Marrakech",
      durationDays: 3,
      priceEur: 295,
      summary: "Private Sahara desert loop.",
      imageSrc: "/_astro/sahara.webp",
      imageAlt: "Erg Chebbi dunes",
    });

    const fakeExcursion = {
      id: "ouzoud-day-trip",
      data: {
        title: "Ouzoud Waterfalls Day Trip",
        departureCity: "Marrakech",
        priceEur: 65,
        summary: "Full-day waterfalls excursion.",
        heroImage: { src: "/_astro/ouzoud.webp" },
        heroAlt: "Ouzoud Waterfalls",
      },
    };

    expect(serializeExcursion(fakeExcursion)).toEqual({
      slug: "ouzoud-day-trip",
      shortTitle: "Ouzoud Waterfalls Day Trip",
      startCityLabel: "Marrakech",
      priceEur: 65,
      summary: "Full-day waterfalls excursion.",
      imageSrc: "/_astro/ouzoud.webp",
      imageAlt: "Ouzoud Waterfalls",
    });

    const responsive = {
      avifSrcset: "/_astro/card-400.avif 400w, /_astro/card-640.avif 640w",
      webpSrcset: "/_astro/card-400.webp 400w, /_astro/card-640.webp 640w",
      src: "/_astro/card-640.webp",
    };

    expect(serializeTour(fakeTour, responsive)).toMatchObject({
      imageSrc: responsive.src,
      imageAvifSrcset: responsive.avifSrcset,
      imageWebpSrcset: responsive.webpSrcset,
    });
    expect(serializeExcursion(fakeExcursion, responsive)).toMatchObject({
      imageSrc: responsive.src,
      imageAvifSrcset: responsive.avifSrcset,
      imageWebpSrcset: responsive.webpSrcset,
    });
  });
});
