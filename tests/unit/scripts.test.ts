import { afterEach, describe, expect, it, vi } from "vitest";

import { clearConsent, initCookieConsent, writeConsent } from "@/scripts/cookie-consent.ts";
import { footerStackLoop } from "@/scripts/footer-stack.ts";
import { initLegalPrint } from "@/scripts/legal-print.ts";
import { marqueeVelocityLoop } from "@/scripts/marquee-velocity.ts";
import { initNavIndicators } from "@/scripts/nav-indicator.ts";
import { parallaxLoop } from "@/scripts/parallax.ts";
import { initScrollAnimations } from "@/scripts/scroll-animate.ts";
import { createScrollLoop, isReducedMotionPreferred } from "@/scripts/scroll-loop.ts";
import { initScrollProgress, teardownScrollProgress } from "@/scripts/scroll-progress.ts";
import {
  getSlotPose,
  getSnakeLag,
  initSnakeGrid,
  resolveCardStateName,
} from "@/scripts/snake-grid.ts";
import { resolveBlogCardSlot } from "@/utils/blog-layout.ts";
import { isConsentRecord, readConsent, resolveConsentMode } from "@/utils/consent.ts";
import { clamp, lerp, parsePx, smootherstep } from "@/utils/math.ts";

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
    expect(parsePx("", 16)).toBe(16);
    expect(parsePx(" \t ", 16)).toBe(16);
    expect(parsePx("px", 16)).toBe(16);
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
    version: 1 as const,
    essential: true as const,
    preferences: true,
    analytics: false,
    updatedAt: "2026-12-01T00:00:00.000Z",
    expiresAt: Date.UTC(2027, 5, 1),
  };

  it("validates ConsentRecord shapes and resolves consent modes", () => {
    expect(isConsentRecord(validRecord)).toBe(true);
    expect(isConsentRecord({ ...validRecord, version: 2 })).toBe(false);
    expect(isConsentRecord({ ...validRecord, expiresAt: Number("invalid") })).toBe(false);
    expect(isConsentRecord({ ...validRecord, expiresAt: Number("Infinity") })).toBe(false);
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

  it("reads valid records and cleans up expired or corrupted localStorage entries consistently", () => {
    const store = new Map<string, string>();
    const removeItem = vi.fn((key: string) => {
      store.delete(key);
    });
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, val: string) => store.set(key, val),
      removeItem,
    });

    expect(readConsent(Date.UTC(2026, 11, 15))).toEqual({ status: "missing", record: null });

    store.set("mas_cookie_consent", JSON.stringify(validRecord));
    expect(readConsent(Date.UTC(2026, 11, 15))).toEqual({ status: "ok", record: validRecord });
    expect(readConsent(Date.UTC(2028, 0, 1))).toEqual({ status: "expired", record: null });
    expect(removeItem).toHaveBeenCalledWith("mas_cookie_consent");

    store.set("mas_cookie_consent", "{broken-json");
    expect(readConsent()).toEqual({ status: "invalid", record: null });
    expect(removeItem).toHaveBeenCalledTimes(2);

    const saved = writeConsent(true, false, Date.UTC(2026, 11, 15));
    expect(saved.persisted).toBe(true);
    expect(saved.record.preferences).toBe(true);
    expect(readConsent(Date.UTC(2026, 11, 15)).record?.preferences).toBe(true);
    expect(clearConsent()).toEqual({ cleared: true });
    expect(removeItem).toHaveBeenCalledWith("mas_cookie_consent");

    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
      removeItem: () => {
        throw new Error("SecurityError");
      },
    });
    expect(readConsent()).toEqual({ status: "unavailable", record: null });
    expect(writeConsent(false, false, Date.UTC(2026, 11, 15)).persisted).toBe(false);
    expect(clearConsent()).toEqual({ cleared: false });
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
      teardownScrollProgress();
    }).not.toThrow();
    expect(() => {
      footerStackLoop.init();
    }).not.toThrow();
    expect(() => {
      marqueeVelocityLoop.init();
    }).not.toThrow();
    expect(() => {
      parallaxLoop.init();
    }).not.toThrow();
    expect(() => {
      initSnakeGrid();
    }).not.toThrow();
    expect(isReducedMotionPreferred()).toBe(false);
    const noopLoop = createScrollLoop({
      collect: () => 0,
      reset: () => {
        throw new Error("The non-DOM guard must skip reset hooks");
      },
      step: () => false,
    });
    expect(() => {
      noopLoop.init();
      noopLoop.teardown();
    }).not.toThrow();
  });

  it("imports Custom Element modules safely without HTMLElement and parses line indices", async () => {
    const { parseLineIndex, registerLineSidebar } = await import("@/scripts/line-sidebar.ts");
    const { registerBlogAtlasFilter } = await import("@/scripts/blog-filter.ts");

    expect(parseLineIndex("3")).toBe(3);
    expect(parseLineIndex("abc")).toBeNull();
    expect(parseLineIndex("")).toBeNull();
    expect(parseLineIndex(" \t ")).toBeNull();
    expect(parseLineIndex("1.9")).toBeNull();
    expect(parseLineIndex("-1")).toBeNull();
    expect([0, 1, 2, 3, 4, 5, 6].map((idx) => resolveBlogCardSlot(idx, 7))).toEqual([
      "big",
      "small",
      "small",
      "big",
      "big",
      "small",
      "full",
    ]);
    expect([0, 1, 2, 3].map((idx) => resolveBlogCardSlot(idx, 4))).toEqual([
      "big",
      "small",
      "small",
      "big",
    ]);
    expect(resolveBlogCardSlot(0, 1)).toBe("full");
    expect(() => {
      registerLineSidebar();
      registerBlogAtlasFilter();
    }).not.toThrow();
  });
});
