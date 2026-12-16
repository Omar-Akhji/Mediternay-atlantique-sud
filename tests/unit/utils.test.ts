import { describe, expect, it, vi } from "vitest";

import { buildWhatsAppUrl, BUSINESS_INFO, NOINDEX_ROUTES, SITE_NAME, SITE_URL } from "@/consts.ts";
import { FAQ_CATEGORIES, HERO_SLIDES, REVIEW_STANDARDS, ROUTE_MAP_NODES } from "@/data/morocco.ts";
import { diffDays, formatDotDate, isValidEmail, parseIsoDate, toIsoDate } from "@/utils/inquiry.ts";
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
    expect(REVIEW_STANDARDS.length).toBeGreaterThan(0);
    expect(FAQ_CATEGORIES.length).toBeGreaterThan(0);
    expect(ROUTE_MAP_NODES.length).toBeGreaterThan(0);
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

  it("creates normalized field slugs and monotonic unique IDs", () => {
    expect(slug("  Sahara & High Atlas 4x4! ")).toBe("sahara-high-atlas-4x4");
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
    expect(diffDays("", "2026-12-18")).toBe(0);
  });

  it("validates traveler email addresses strictly", () => {
    expect(isValidEmail("traveler@example.com")).toBe(true);
    expect(isValidEmail("  guest+morocco@sub.domain.co.uk  ")).toBe(true);
    expect(isValidEmail("")).toBe(false);
    expect(isValidEmail("missing-at.com")).toBe(false);
    expect(isValidEmail("no-tld@localhost")).toBe(false);
    expect(isValidEmail("bad@.example.com")).toBe(false);
    expect(isValidEmail("has space@example.com")).toBe(false);
  });
});

describe("serializeTour and serializeExcursion", () => {
  it("extracts client-safe tour and excursion fields without fabricating unused metadata", () => {
    const fakeTour = {
      id: "sahara-3-days",
      data: {
        shortTitle: "Erg Chebbi 3D",
        region: "sahara",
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
      region: "sahara",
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
  });
});
