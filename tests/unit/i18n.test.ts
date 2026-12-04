import { describe, expect, it } from "vitest";

import deJson from "@/content/i18n/de.json";
import enJson from "@/content/i18n/en.json";
import esJson from "@/content/i18n/es.json";
import frJson from "@/content/i18n/fr.json";
import {
  buildAlternates,
  compareLocalized,
  formatLocaleDate,
  formatLocaleList,
  formatLocalePrice,
  formatMessage,
  formatPlural,
  getTranslations,
  localizePath,
  resolveLocale,
  stripLocalePrefix,
  SUPPORTED_LOCALES,
} from "@/i18n/index.ts";
import { translationDictionarySchema } from "@/i18n/schema.ts";

describe("i18n dictionaries & Zod boundary schema", () => {
  it("validates every supported locale dictionary against translationDictionarySchema", () => {
    const dictionaries = { en: enJson, fr: frJson, es: esJson, de: deJson };
    for (const locale of SUPPORTED_LOCALES) {
      const parsed = translationDictionarySchema.safeParse(dictionaries[locale]);
      expect(parsed.success, `Locale "${locale}" failed schema validation`).toBe(true);
    }
  });

  it("falls back safely to default locale on unknown input", () => {
    const emptyParams: Record<string, string> = {};
    expect(resolveLocale("fr")).toBe("fr");
    expect(resolveLocale("unknown")).toBe("en");
    expect(resolveLocale(emptyParams["locale"])).toBe("en");
    expect(getTranslations("de").footer.about).toBe("Über uns");
  });
});

describe("i18n formatting, CLDR plurals, Intl.Collator, and paths", () => {
  it("interpolates named placeholders without concatenating fragments", () => {
    expect(formatMessage("From {city} ({count})", { city: "Marrakech", count: 4 })).toBe(
      "From Marrakech (4)",
    );
    expect(formatMessage("Keep {missing}", {})).toBe("Keep {missing}");
  });

  it("handles zero, one, and other CLDR plural rules", () => {
    const forms = { zero: "No routes", one: "{count} route", other: "{count} routes" };
    expect(formatPlural(0, forms, "en")).toBe("No routes");
    expect(formatPlural(1, forms, "en")).toBe("1 route");
    expect(formatPlural(5, forms, "en")).toBe("5 routes");
  });

  it("formats EUR currency, dates, lists, and localized sorting via Intl APIs", () => {
    expect(formatLocalePrice(490, "en")).toContain("490");
    expect(formatLocalePrice(490, "fr")).toContain("€");

    const sampleDate = new Date("2026-12-03T00:00:00Z");
    expect(formatLocaleDate(sampleDate, "en")).toContain("2026");
    expect(formatLocaleDate(sampleDate, "fr")).toContain("2026");

    expect(formatLocaleList(["Tangier", "Fes", "Marrakech"], "en")).toBe(
      "Tangier, Fes, and Marrakech",
    );

    const sorted = ["Éssaouira", "Agadir", "Fès"].toSorted((a, b) => compareLocalized(a, b, "fr"));
    expect(sorted).toEqual(["Agadir", "Éssaouira", "Fès"]);
  });

  it("localizes paths, strips prefixes, and emits reciprocal hreflang + x-default", () => {
    expect(stripLocalePrefix("/fr/tours/")).toBe("/tours");
    expect(stripLocalePrefix("/de")).toBe("/");
    expect(localizePath("/tours#pricing", "fr")).toBe("/fr/tours#pricing");
    expect(localizePath("/fr/tours", "en")).toBe("/tours");
    expect(localizePath("https://example.com", "de")).toBe("https://example.com");

    const alternates = buildAlternates("/fr/tours", new URL("https://mediterany-atlanticsud.ma"));
    const hreflangs = alternates.map((item) => item.hreflang);
    expect(hreflangs).toEqual(["en", "fr", "es", "de", "x-default"]);
    expect(alternates.find((item) => item.hreflang === "x-default")?.href).toBe(
      "https://mediterany-atlanticsud.ma/tours",
    );
  });
});
