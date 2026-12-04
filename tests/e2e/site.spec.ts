import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const KEY_ROUTES = ["/", "/fr", "/contact", "/tours", "/tours/sahara-erg-chebbi-3-days-marrakech"];

test.describe("Production build E2E verification (Rules 01–08)", () => {
  for (const route of KEY_ROUTES) {
    test(`zero CSP violations, console errors, or broken heading hierarchy on ${route}`, async ({
      page,
    }) => {
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];
      const cspViolations: string[] = [];

      page.on("console", (msg) => {
        if (msg.type() === "error") {
          consoleErrors.push(msg.text());
        }
      });
      page.on("pageerror", (err) => {
        pageErrors.push(err.message);
      });

      await page.addInitScript(() => {
        globalThis.addEventListener("securitypolicyviolation", (event) => {
          const existing = document.documentElement.dataset["cspViolations"] ?? "";
          const entry = `${event.violatedDirective}: ${event.blockedURI}`;
          document.documentElement.dataset["cspViolations"] =
            existing ? `${existing}\n${entry}` : entry;
        });
      });

      const response = await page.goto(route, { waitUntil: "networkidle" });
      expect(response?.status()).toBe(200);

      const collectedCsp = await page.evaluate(() => {
        const raw = document.documentElement.dataset["cspViolations"] ?? "";
        return raw ? raw.split("\n") : [];
      });
      cspViolations.push(...collectedCsp);

      expect(cspViolations, "CSP violations detected").toEqual([]);
      expect(pageErrors, "Uncaught page errors detected").toEqual([]);
      expect(consoleErrors, "Console errors detected").toEqual([]);

      // Single visible <h1> and unbroken heading hierarchy
      const headings = await page.evaluate(() =>
        [...document.querySelectorAll("h1, h2, h3, h4, h5, h6")]
          .filter((el) => {
            const style = globalThis.getComputedStyle(el);
            return (
              style.display !== "none" && style.visibility !== "hidden" && !el.closest("[hidden]")
            );
          })
          .map((el) => Number(el.tagName.slice(1))),
      );

      expect(headings.filter((level) => level === 1).length).toBe(1);
      expect(headings[0]).toBe(1);
      for (let i = 1; i < headings.length; i += 1) {
        const prev = headings[i - 1] ?? 1;
        const curr = headings[i] ?? 1;
        expect(curr, `Skipped heading level h${prev} -> h${curr}`).toBeLessThanOrEqual(prev + 1);
      }
    });
  }

  test("WCAG 2.2 AA accessibility & SkipLink focus on homepage", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    // SkipLink keyboard navigation
    await page.keyboard.press("Tab");
    const skipLink = page.locator("a.skip-link");
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toHaveAttribute("href", "#main");

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();

    expect(
      results.violations.map(
        (v) =>
          `${v.id}: ${v.help} (${v.nodes.length}) -> ${v.nodes.map((n) => `${n.target.join(" ")} [${n.failureSummary ?? ""}]`).join(" | ")}`,
      ),
      "WCAG 2.2 AA violations found",
    ).toEqual([]);
  });

  test("200% zoom reflow & RTL parity produce zero horizontal overflow", async ({ page }) => {
    // 200% zoom equivalent at 640px CSS viewport width (1280px / 2)
    await page.setViewportSize({ width: 640, height: 800 });
    await page.goto("/tours", { waitUntil: "networkidle" });

    const ltrOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(ltrOverflow).toBeLessThanOrEqual(1);

    // RTL smoke check
    await page.evaluate(() => {
      document.documentElement.dir = "rtl";
    });
    const rtlOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(rtlOverflow).toBeLessThanOrEqual(1);
  });

  test("reciprocal hreflang, canonical URLs, and valid JSON-LD across locales", async ({
    page,
  }) => {
    await page.goto("/fr/tours", { waitUntil: "networkidle" });

    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(canonical).toBe("https://mediterany-atlanticsud.ma/fr/tours");

    const hreflangs = await page.evaluate(() =>
      [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map((el) => ({
        hreflang: el.getAttribute("hreflang"),
        href: el.getAttribute("href"),
      })),
    );
    expect(hreflangs.map((item) => item.hreflang)).toEqual(["en", "fr", "es", "de", "x-default"]);

    const jsonLdBlocks = await page.evaluate(() =>
      [...document.querySelectorAll('script[type="application/ld+json"]')].map(
        (el) => el.textContent,
      ),
    );
    expect(jsonLdBlocks.length).toBeGreaterThan(0);
    for (const raw of jsonLdBlocks) {
      expect(() => {
        const parsed: unknown = JSON.parse(raw);
        expect(parsed).toBeTruthy();
      }).not.toThrow();
    }
  });

  test("JS-disabled progressive fallback renders direct contact links on /contact", async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/contact", { waitUntil: "domcontentloaded" });

    await expect(page.locator("form.form_fields")).toBeVisible();
    await expect(page.locator(".form_noscript a[href^='mailto:']")).toBeVisible();
    await context.close();
  });
});
