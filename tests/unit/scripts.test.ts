import { afterEach, describe, expect, it, vi } from "vitest";

import {
  initCookieConsent,
  isConsentRecord,
  readConsent,
  resolveConsentMode,
} from "@/scripts/cookie-consent.ts";
import { initLegalPrint } from "@/scripts/legal-print.ts";
import { initNavIndicators } from "@/scripts/nav-indicator.ts";
import { initScrollAnimations } from "@/scripts/scroll-animate.ts";
import { initScrollProgress } from "@/scripts/scroll-progress.ts";
import { initScrollStack } from "@/scripts/scroll-stack.ts";
import {
  clamp,
  getSlotPose,
  getSnakeLag,
  lerp,
  parsePx,
  resolveCardStateName,
  smootherstep,
} from "@/scripts/snake-grid.ts";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("snake-grid pure geometry and state transitions", () => {
  it("clamps, lerps, eases, and parses px values accurately", () => {
    expect(clamp(5, 0, 1)).toBe(1);
    expect(clamp(-2, 0, 1)).toBe(0);
    expect(lerp(10, 20, 0.25)).toBe(12.5);
    expect(smootherstep(0, 1, 0)).toBe(0);
    expect(smootherstep(0, 1, 0.5)).toBe(0.5);
    expect(smootherstep(0, 1, 1)).toBe(1);
    expect(parsePx("24px", 16)).toBe(24);
    expect(parsePx("auto", 16)).toBe(16);
  });

  it("computes slot poses, progressive lag, and card state names across beats", () => {
    const metrics = { gap: 24, wideW: 600, narrowW: 360, rowH: 400 };
    expect(getSlotPose(0, metrics)).toMatchObject({ x: 0, y: 0, w: 600, opacity: 1 });
    expect(getSlotPose(1, metrics)).toMatchObject({ x: 624, y: 0, w: 360 });
    expect(getSlotPose(2, metrics)).toMatchObject({ x: 384, y: 424, w: 600 });
    expect(getSlotPose(-1, metrics).veil).toBeGreaterThan(0);
    expect(getSlotPose(5, metrics).opacity).toBe(0);

    expect(getSnakeLag(0)).toBe(0);
    expect(getSnakeLag(2)).toBeGreaterThan(0);
    expect(getSnakeLag(4)).toBeGreaterThan(getSnakeLag(3));

    expect(resolveCardStateName(-1, 0)).toBe("stacked");
    expect(resolveCardStateName(0, 0.2)).toBe("head");
    expect(resolveCardStateName(0, 0.8)).toBe("stacked");
    expect(resolveCardStateName(4, 0.1)).toBe("queued");
    expect(resolveCardStateName(2, 0.5)).toBe("active");
  });
});

describe("cookie-consent record validation and storage reads", () => {
  const validRecord = {
    version: 1,
    essential: true as const,
    preferences: true,
    analytics: false,
    updatedAt: "2026-12-01T00:00:00.000Z",
    expiresAt: Date.UTC(2027, 5, 1),
  };

  it("validates ConsentRecord shapes and resolves consent modes", () => {
    expect(isConsentRecord(validRecord)).toBe(true);
    expect(isConsentRecord({ ...validRecord, version: 2 })).toBe(false);
    expect(isConsentRecord(null)).toBe(false);

    expect(resolveConsentMode({ ...validRecord, preferences: true, analytics: true })).toBe(
      "accepted",
    );
    expect(resolveConsentMode({ ...validRecord, preferences: true, analytics: false })).toBe(
      "custom",
    );
    expect(resolveConsentMode({ ...validRecord, preferences: false, analytics: false })).toBe(
      "essential",
    );
  });

  it("reads valid records and rejects expired or corrupted localStorage entries without mutating", () => {
    const store = new Map<string, string>();
    const removeItem = vi.fn();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, val: string) => store.set(key, val),
      removeItem,
    });

    store.set("mas_cookie_consent", JSON.stringify(validRecord));
    expect(readConsent(Date.UTC(2026, 11, 15))).toEqual(validRecord);
    expect(readConsent(Date.UTC(2028, 0, 1))).toBeNull();
    expect(removeItem).not.toHaveBeenCalled();

    store.set("mas_cookie_consent", "{broken-json");
    expect(readConsent()).toBeNull();
  });
});

describe("client scripts non-DOM guards and Custom Element helpers", () => {
  it("returns safely without throwing when invoked in a non-DOM server/test runtime", () => {
    expect(() => {
      initCookieConsent();
    }).not.toThrow();
    expect(() => {
      initLegalPrint();
    }).not.toThrow();
    expect(() => {
      initNavIndicators();
    }).not.toThrow();
    expect(() => {
      initScrollAnimations();
    }).not.toThrow();
    expect(() => {
      initScrollProgress();
    }).not.toThrow();
    expect(() => {
      initScrollStack();
    }).not.toThrow();
  });

  it("parses line-sidebar attributes and registers Custom Elements safely when HTMLElement exists", async () => {
    class StubElement {
      public readonly tagName = "DIV";
    }
    vi.stubGlobal("HTMLElement", StubElement);
    const { parseDefaultActive, parseFalloff, parseLineIndex, parsePositiveNumber } =
      await import("@/scripts/line-sidebar.ts");
    const { BlogAtlasFilter } = await import("@/scripts/blog-filter.ts");

    expect(parsePositiveNumber("240")).toBe(240);
    expect(parsePositiveNumber("-5")).toBe(1);
    expect(parsePositiveNumber("")).toBe(100);
    expect(parseFalloff("sharp")).toBe("sharp");
    expect(parseFalloff("invalid")).toBe("smooth");
    expect(parseLineIndex("3")).toBe(3);
    expect(parseLineIndex("abc")).toBeNull();
    expect(parseDefaultActive("2", 5)).toBe(2);
    expect(parseDefaultActive("9", 5)).toBeNull();
    expect(BlogAtlasFilter).toBeDefined();
  });
});
