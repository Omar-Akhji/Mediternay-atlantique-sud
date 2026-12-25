import { expect, test } from "@playwright/test";

test.describe("API endpoints and middleware", () => {
  test("GET /api/health returns status and security headers", async ({ request }) => {
    const response = await request.get("/api/health");
    expect(response.status()).toBe(200);
    expect(response.headers()["x-content-type-options"]).toBe("nosniff");
    expect(response.headers()["x-frame-options"]).toBe("DENY");
    expect(response.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(response.headers()["cache-control"]).toBe("no-store");
    const body: unknown = await response.json();
    expect(body).toMatchObject({ ok: true, smtpConfigured: expect.any(Boolean) });
  });

  test("POST endpoints reject invalid payloads with 400", async ({ request }) => {
    const paths = ["/api/contact", "/api/booking", "/api/custom-trip"];
    const responses = await Promise.all(
      paths.map(async (path) => ({
        path,
        response: await request.post(path, { data: { fullName: "" } }),
      })),
    );
    for (const { path, response } of responses) {
      expect(response.status(), path).toBe(400);
    }
  });

  test("POST /api/custom-trip silently accepts honeypot payloads", async ({ request }) => {
    const response = await request.post("/api/custom-trip", {
      data: {
        arrivalCity: "Marrakech",
        days: 8,
        email: "bot@example.com",
        fullName: "Bot",
        priorities: ["Sahara"],
        regions: ["Sahara Desert"],
        stayTier: "Boutique",
        travelers: 2,
        website: "https://spam.example",
      },
    });
    expect(response.status()).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true });
  });
});
