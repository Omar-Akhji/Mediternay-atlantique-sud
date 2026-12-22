import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const KEY_ROUTES = [
  "/",
  "/fr",
  "/es",
  "/de",
  "/about",
  "/contact",
  "/cookie-policy",
  "/transfers",
  "/tours",
  "/tours/sahara-erg-chebbi-3-days-marrakech",
  "/excursions",
  "/destinations",
  "/faq",
  "/blog",
  "/blog/marrakech",
];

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
          document.documentElement.dataset["cspViolations"] = existing
            ? `${existing}\n${entry}`
            : entry;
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

  test("blog index renders Marrakech first, unique cards with details, working filters, and clean WCAG/RTL", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    // Desktop navbar link navigates to /blog and marks aria-current
    const desktopBlogLink = page.locator('header nav[data-nav-menu] a[href="/blog"]');
    await expect(desktopBlogLink).toBeVisible();
    await desktopBlogLink.click();
    await page.waitForURL("**/blog");
    await expect(page.locator('header nav[data-nav-menu] a[href="/blog"]')).toHaveAttribute(
      "aria-current",
      "page",
    );

    const cards = page.locator("[data-blog-card]");
    await expect(cards).toHaveCount(7);
    await expect(cards.first()).toHaveAttribute("data-slug", "marrakech");
    await expect(cards.first()).toContainText("Read the Marrakech guide");
    await expect(cards.first()).toContainText("Jemaa el-Fnaa");

    // Verify category filtering and status readout
    const rifFilter = page.locator('[data-blog-filter="Rif & North"]');
    await rifFilter.click();
    await expect(rifFilter).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("[data-blog-card]:not([hidden])")).toHaveCount(1);
    await expect(page.locator("[data-blog-status]")).toContainText("Showing 1 city guide");

    // Reset back to All Guides
    const allFilter = page.locator('[data-blog-filter="all"]');
    await allFilter.click();
    await expect(page.locator("[data-blog-card]:not([hidden])")).toHaveCount(7);

    // WCAG 2.2 AA check on /blog
    const blogResults = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      blogResults.violations.map(
        (v) =>
          `${v.id}: ${v.help} (${v.nodes.length}) -> ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`,
      ),
      "WCAG 2.2 AA violations found on /blog",
    ).toEqual([]);

    // 200% zoom & RTL overflow checks on /blog
    await page.setViewportSize({ width: 640, height: 800 });
    const ltrOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(ltrOverflow).toBeLessThanOrEqual(1);

    await page.evaluate(() => {
      document.documentElement.dir = "rtl";
    });
    const rtlOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(rtlOverflow).toBeLessThanOrEqual(1);

    // Mobile navbar link visibility and zero overflow at 375x812
    await page.evaluate(() => {
      document.documentElement.dir = "ltr";
    });
    await page.setViewportSize({ width: 375, height: 812 });
    const mobileBlogLink = page.locator('#mobile-bottom-nav a[href="/blog"]');
    await expect(mobileBlogLink).toBeVisible();
    await expect(mobileBlogLink).toHaveAttribute("aria-current", "page");
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(mobileOverflow).toBeLessThanOrEqual(1);

    // Detail guide page: aside has LineSidebar index list, main blog flow holds cards
    await page.goto("/blog/marrakech", { waitUntil: "networkidle" });
    await expect(page.locator("aside .line-sidebar_wrap")).toBeVisible();
    await expect(page.locator(".trip-dossier_main .blog-cards_wrap")).toBeVisible();
    await expect(page.locator("aside .blog-cards_wrap")).toHaveCount(0);
  });

  test("cookie consent banner saves preferences across reload and can be reset", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "load" });
    const banner = page.locator("[data-cookie-banner]");
    await expect(banner).toBeVisible();

    await banner.locator("[data-cookie-accept]").click();
    await expect(banner).toBeHidden();
    await expect(page.locator("html")).toHaveAttribute("data-cookie-consent", "accepted");

    await page.reload({ waitUntil: "load" });
    await expect(page.locator("html")).toHaveAttribute("data-cookie-consent", "accepted");
    await expect(page.locator("[data-cookie-banner]")).toBeHidden();
  });

  test("JS-enabled /contact form validates input and prepares a mailto brief", async ({ page }) => {
    await page.goto("/contact", { waitUntil: "load" });
    const wrap = page.locator(".form_wrap");
    const submitBtn = wrap.locator('button[type="submit"], input[type="submit"]').first();

    // Empty submit stays idle
    await submitBtn.click();
    await expect(wrap).toHaveAttribute("data-state", "idle");

    // Fill required fields and submit
    const nameInput = wrap.locator('input[name*="name" i], input[type="text"]').first();
    const emailInput = wrap.locator('input[type="email"]').first();
    const messageInput = wrap.locator("textarea").first();
    await nameInput.fill("Amina Test");
    await emailInput.fill("amina@example.com");
    await wrap.locator('select[name="topic"]').selectOption({ index: 1 });
    await messageInput.fill("Looking for a private 4-day Atlas route.");
    await submitBtn.click();

    await expect(wrap).toHaveAttribute("data-state", "sent");
    const mailtoHref = await wrap.locator(".form_mailto-link").getAttribute("href");
    expect(mailtoHref).toContain("mailto:");
    expect(mailtoHref).toContain("Amina");
  });

  test("tour catalog filtering updates visible cards on /tours", async ({ page }) => {
    await page.goto("/tours", { waitUntil: "load" });
    const cards = page.locator(".tour-filter_card, [data-tour-card]");
    const initialCount = await cards.count();
    expect(initialCount).toBeGreaterThan(0);

    const filterTabs = page.locator('.tour-filter_tabs button, [role="tab"]');
    const tabCount = await filterTabs.count();
    if (tabCount > 1) {
      await filterTabs.nth(1).click();
      const filteredCount = await cards.count();
      expect(filteredCount).toBeGreaterThan(0);
      expect(filteredCount).toBeLessThanOrEqual(initialCount);
    }
  });
});
