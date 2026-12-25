import { describe, expect, it } from "vitest";

import { dedupeRoutePlaces, resolveRoutePlace } from "@/utils/map.ts";

describe("map place helpers", () => {
  it("resolves known Moroccan stop keywords to canonical queries", () => {
    expect(resolveRoutePlace("Erg Chebbi Sunset Camp")).toBe("Merzouga, Morocco");
    expect(resolveRoutePlace("Ait Benhaddou Kasbah")).toBe("Ait Benhaddou, Morocco");
  });

  it("falls back to cleaned primary stop name with Morocco suffix", () => {
    expect(resolveRoutePlace("Skoura (Oasis) & Valley")).toBe("Skoura, Morocco");
  });

  it("collapses consecutive duplicates and caps routes at 6 stops", () => {
    expect(
      dedupeRoutePlaces([
        "Marrakech, Morocco",
        "Marrakech, Morocco",
        "Ouarzazate, Morocco",
        "Boumalne Dades, Morocco",
        "Tinghir, Morocco",
        "Merzouga, Morocco",
        "Fes, Morocco",
        "Tangier, Morocco",
      ]),
    ).toEqual([
      "Marrakech, Morocco",
      "Ouarzazate, Morocco",
      "Boumalne Dades, Morocco",
      "Tinghir, Morocco",
      "Merzouga, Morocco",
      "Fes, Morocco",
    ]);
  });
});
