import { describe, expect, it, vi } from "vitest";

import {
  bookingSchema,
  buildBookingEmail,
  buildContactEmail,
  buildCustomTripEmail,
  contactSchema,
  createRateLimiter,
  customTripSchema,
  escapeHtml,
  handleInquiryRequest,
  stripHeaderNewlines,
} from "@/lib/forms.ts";

describe("forms helpers", () => {
  it("escapes HTML special characters", () => {
    expect(escapeHtml(`<script>alert("x") & 'y'</script>`)).toBe(
      "&lt;script&gt;alert(&quot;x&quot;) &amp; &#39;y&#39;&lt;/script&gt;",
    );
  });

  it("strips CR/LF characters from header values", () => {
    expect(stripHeaderNewlines("Hello\r\nBcc: evil@example.com")).toBe(
      "Hello Bcc: evil@example.com",
    );
  });

  it("enforces fixed-window rate limits per key", () => {
    const limiter = createRateLimiter({ maxRequests: 2, windowMs: 1000 });
    expect(limiter.check("1.2.3.4", 0)).toEqual({ allowed: true, retryAfterSeconds: 0 });
    expect(limiter.check("1.2.3.4", 100)).toEqual({ allowed: true, retryAfterSeconds: 0 });
    const blocked = limiter.check("1.2.3.4", 200);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(1);
    expect(limiter.check("5.6.7.8", 200).allowed).toBe(true);
    expect(limiter.check("1.2.3.4", 1000).allowed).toBe(true);
  });
});

describe("contact and booking schemas", () => {
  it("accepts a valid contact payload and builds escaped email content", () => {
    const parsed = contactSchema.parse({
      fullName: "Amina <Test>",
      email: "amina@example.com",
      topic: "Private Tour",
      message: "Looking for 5 days in November.",
    });
    const email = buildContactEmail(parsed);
    expect(email.subject).toBe("Contact Inquiry: Private Tour");
    expect(email.replyTo).toBe("amina@example.com");
    expect(email.html).toContain("Amina &lt;Test&gt;");
    expect(email.text).toContain("Topic: Private Tour");
  });

  it("rejects booking endDate before startDate", () => {
    const result = bookingSchema.safeParse({
      destination: "Sahara",
      fullName: "Karim",
      email: "karim@example.com",
      numberOfPeople: "2",
      date: "2026-11-10",
      endDate: "2026-11-08",
    });
    expect(result.success).toBe(false);
  });

  it("coerces valid booking payloads and formats date ranges", () => {
    const parsed = bookingSchema.parse({
      destination: "Sahara Erg Chebbi",
      fullName: "Karim",
      email: "karim@example.com",
      numberOfPeople: "4",
      date: "2026-11-10",
      endDate: "2026-11-14",
    });
    const email = buildBookingEmail(parsed);
    expect(parsed.numberOfPeople).toBe(4);
    expect(email.text).toContain("Preferred Dates: 2026-11-10 to 2026-11-14");
  });

  it("validates custom trip payloads and formats email brief", () => {
    const parsed = customTripSchema.parse({
      arrivalCity: "Marrakech",
      dates: "Nov 10 – Nov 17",
      days: "8",
      email: "layla@example.com",
      fullName: "Layla",
      priorities: ["Riads", "Sahara"],
      regions: ["Marrakech & High Atlas", "Sahara Desert"],
      stayTier: "Boutique",
      travelers: "2",
    });
    const email = buildCustomTripEmail(parsed);
    expect(email.subject).toBe("Custom Morocco Route (8 days, 2 travelers)");
    expect(email.text).toContain("Regions: Marrakech & High Atlas, Sahara Desert");
    expect(email.html).toContain("Private Route Estimate");
    expect(email.html).toContain("Boutique");
    expect(email.html).toContain("Marrakech &amp; High Atlas");
    expect(email.html).toContain("mailto:layla@example.com?subject=");
  });
});

describe("handleInquiryRequest", () => {
  it("silently accepts honeypot triggers without sending mail", async () => {
    const sendMail = vi.fn();
    const request = new Request("https://example.com/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Bot",
        email: "bot@example.com",
        topic: "Spam",
        message: "Buy now",
        website: "https://spam.example",
      }),
    });

    const response = await handleInquiryRequest({
      request,
      clientAddress: "10.0.0.1",
      schema: contactSchema,
      buildEmail: buildContactEmail,
      sendMail,
    });

    expect(response.status).toBe(200);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("returns 400 on invalid payloads", async () => {
    const sendMail = vi.fn();
    const request = new Request("https://example.com/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: "", email: "not-an-email" }),
    });

    const response = await handleInquiryRequest({
      request,
      clientAddress: "10.0.0.2",
      schema: contactSchema,
      buildEmail: buildContactEmail,
      sendMail,
    });

    expect(response.status).toBe(400);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("returns 503 when SMTP is not configured", async () => {
    const sendMail = vi.fn().mockResolvedValue({ ok: false, code: "NOT_CONFIGURED" });
    const request = new Request("https://example.com/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Sara",
        email: "sara@example.com",
        topic: "Transfers",
        message: "Airport pickup please.",
      }),
    });

    const response = await handleInquiryRequest({
      request,
      clientAddress: "10.0.0.3",
      schema: contactSchema,
      buildEmail: buildContactEmail,
      sendMail,
    });

    expect(response.status).toBe(503);
    expect(sendMail).toHaveBeenCalledTimes(1);
  });

  it("returns 200 with messageId on successful send", async () => {
    const sendMail = vi.fn().mockResolvedValue({ ok: true, messageId: "msg-123" });
    const request = new Request("https://example.com/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Nadia",
        email: "nadia@example.com",
        topic: "Itinerary",
        message: "Interested in the 7-day north tour.",
      }),
    });

    const response = await handleInquiryRequest({
      request,
      clientAddress: "10.0.0.4",
      schema: contactSchema,
      buildEmail: buildContactEmail,
      sendMail,
    });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true, id: "msg-123" });
  });

  it("returns 502 when SMTP delivery fails", async () => {
    const sendMail = vi.fn().mockResolvedValue({ ok: false, code: "SEND_FAILED" });
    const request = new Request("https://example.com/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Youssef",
        email: "youssef@example.com",
        topic: "Private Tour",
        message: "Testing failure path.",
      }),
    });

    const response = await handleInquiryRequest({
      request,
      clientAddress: "10.0.0.5",
      schema: contactSchema,
      buildEmail: buildContactEmail,
      sendMail,
    });

    expect(response.status).toBe(502);
    expect(sendMail).toHaveBeenCalledTimes(1);
  });

  it("returns 429 with Retry-After when a client exceeds the rate limit", async () => {
    const sendMail = vi.fn().mockResolvedValue({ ok: true, messageId: "msg-ok" });
    const makeRequest = async () => {
      const response = await handleInquiryRequest({
        request: new Request("https://example.com/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName: "Rate Test",
            email: "rate@example.com",
            topic: "Inquiry",
            message: "Hello",
          }),
        }),
        clientAddress: "192.0.2.99",
        schema: contactSchema,
        buildEmail: buildContactEmail,
        sendMail,
      });
      return response;
    };

    const allowed = await Promise.all(Array.from({ length: 5 }, makeRequest));
    for (const response of allowed) {
      expect(response.status).toBe(200);
    }
    const blocked = await makeRequest();
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("retry-after")).toBeTruthy();
    expect(sendMail).toHaveBeenCalledTimes(5);
  });
});
