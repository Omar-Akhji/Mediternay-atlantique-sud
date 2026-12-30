import type { APIContext, MiddlewareNext } from "astro";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { onRequest } from "@/middleware.ts";
import { GET as blogSlugGet } from "@/pages/[...locale]/blog/[slug].ts";
import { GET as blogIndexGet } from "@/pages/[...locale]/blog/index.ts";
import { POST as bookingPost } from "@/pages/api/booking.ts";
import { POST as contactPost } from "@/pages/api/contact.ts";
import { POST as customTripPost } from "@/pages/api/custom-trip.ts";
import { GET as healthGet } from "@/pages/api/health.ts";

const { isSmtpConfiguredMock, sendInquiryEmailMock } = vi.hoisted(() => ({
  isSmtpConfiguredMock: vi.fn(() => false),
  sendInquiryEmailMock: vi.fn(),
}));

vi.mock("@/lib/mailer.ts", () => ({
  isSmtpConfigured: isSmtpConfiguredMock,
  sendInquiryEmail: sendInquiryEmailMock,
}));

vi.mock("astro:middleware", () => ({ defineMiddleware: (fn: unknown) => fn }));

function makeApiContext(overrides: Partial<APIContext>): APIContext {
  const ctx: Partial<APIContext> = {
    params: {},
    props: {},
    redirect: (path: string, status = 302) =>
      new Response(null, { status, headers: { Location: path } }),
    request: new Request("https://example.com/api/test"),
    url: new URL("https://example.com/api/test"),
    ...overrides,
  };
  // Test harness builds a minimal Astro APIContext stub for unit tests.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  return ctx as unknown as APIContext;
}

function makePost(ip: string): APIContext {
  return makeApiContext({
    clientAddress: ip,
    request: new Request("https://example.com/api/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    }),
  });
}

const okNext: MiddlewareNext = async () => {
  const response = await Promise.resolve(new Response("ok", { status: 200 }));
  return response;
};

describe("API routes", () => {
  beforeEach(() => {
    isSmtpConfiguredMock.mockReset().mockReturnValue(false);
    sendInquiryEmailMock.mockReset().mockResolvedValue({ ok: true, messageId: "msg-1" });
  });

  it("GET /api/health returns smtp status with no-store header", async () => {
    isSmtpConfiguredMock.mockReturnValue(true);
    const response = await healthGet(makeApiContext({}));
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    await expect(response.json()).resolves.toEqual({ ok: true, smtpConfigured: true });
  });

  it("POST inquiry endpoints reject empty JSON payloads with 400", async () => {
    const handlers = [contactPost, bookingPost, customTripPost];
    const responses = await Promise.all(
      handlers.map(async (handler, index) => {
        const res = await handler(makePost(`198.51.100.${index + 1}`));
        return res;
      }),
    );
    for (const response of responses) {
      expect(response.status).toBe(400);
      expect(response.headers.get("Cache-Control")).toBe("no-store");
    }
  });
});

describe("legacy blog redirects", () => {
  it("redirects blog index to localized destinations index", async () => {
    const response = await blogIndexGet(makeApiContext({ currentLocale: "fr" }));
    expect(response.status).toBe(301);
    expect(response.headers.get("Location")).toBe("/fr/destinations");
  });

  it("redirects blog slug to localized destination slug", async () => {
    const response = await blogSlugGet(
      makeApiContext({ currentLocale: "en", params: { slug: "marrakech" } }),
    );
    expect(response.status).toBe(301);
    expect(response.headers.get("Location")).toBe("/destinations/marrakech");
  });
});

describe("security middleware", () => {
  it("skips header mutation for prerendered responses", async () => {
    const result = await onRequest(makeApiContext({ isPrerendered: true }), okNext);
    expect(result).toBeInstanceOf(Response);
    if (result instanceof Response) {
      expect(result.headers.has("X-Frame-Options")).toBe(false);
    }
  });

  it("adds security headers and HSTS for HTTPS requests", async () => {
    const result = await onRequest(
      makeApiContext({ isPrerendered: false, url: new URL("https://example.com/about") }),
      okNext,
    );
    expect(result).toBeInstanceOf(Response);
    if (result instanceof Response) {
      expect(result.headers.get("X-Frame-Options")).toBe("DENY");
      expect(result.headers.get("X-Content-Type-Options")).toBe("nosniff");
      expect(result.headers.get("Strict-Transport-Security")).toBe(
        "max-age=31536000; includeSubDomains",
      );
    }
  });
});
