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
  "/privacy-policy",
  "/terms-and-conditions",
  "/transfers",
  "/tours",
  "/tours/from/marrakech",
  "/tours/sahara-erg-chebbi-3-days-marrakech",
  "/excursions",
  "/excursions/agafay-stone-desert-sunset",
  "/destinations",
  "/destinations/sahara-desert",
  "/faq",
  "/destinations/marrakech",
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

  test("404 page renders recovery link with noindex robots tag", async ({ page }) => {
    const response = await page.goto("/404", { waitUntil: "domcontentloaded" });
    expect([200, 404]).toContain(response?.status());
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/u);
    await expect(page.locator('main a[href="/"]')).toBeVisible();
  });

  for (const path of ["/", "/contact"]) {
    test(`WCAG 2.2 AA accessibility & SkipLink focus on ${path}`, async ({ page }) => {
      await page.goto(path, { waitUntil: "networkidle" });

      if (path === "/") {
        await page.keyboard.press("Tab");
        const skipLink = page.locator("a.skip-link");
        await expect(skipLink).toBeFocused();
        await expect(skipLink).toHaveAttribute("href", "#main");
      }

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();

      expect(
        results.violations.map(
          (v) =>
            `${v.id}: ${v.help} (${v.nodes.length}) -> ${v.nodes.map((n) => `${n.target.join(" ")} [${n.failureSummary ?? ""}]`).join(" | ")}`,
        ),
        `WCAG 2.2 AA violations found on ${path}`,
      ).toEqual([]);
    });
  }

  for (const path of ["/tours", "/contact"]) {
    test(`200% zoom reflow & RTL parity produce zero horizontal overflow on ${path}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 640, height: 800 });
      await page.goto(path, { waitUntil: "networkidle" });
      await page.evaluate(() => {
        document.documentElement.dir = "ltr";
      });
      const ltrOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(ltrOverflow, `LTR overflow on ${path}`).toBeLessThanOrEqual(1);

      await page.evaluate(() => {
        document.documentElement.dir = "rtl";
      });
      const rtlOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(rtlOverflow, `RTL overflow on ${path}`).toBeLessThanOrEqual(1);
    });
  }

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

  test("destinations index renders city guides with Marrakech first and filters by category", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    const desktopDestLink = page.locator('header nav[data-nav-menu] a[href="/destinations"]');
    await expect(desktopDestLink).toBeVisible();
    await desktopDestLink.click();
    await page.waitForURL("**/destinations");
    await expect(page.locator('header nav[data-nav-menu] a[href="/destinations"]')).toHaveAttribute(
      "aria-current",
      "page",
    );

    const cards = page.locator("[data-blog-card]");
    const totalCount = await cards.count();
    expect(totalCount).toBeGreaterThan(1);
    await expect(cards.first()).toHaveAttribute("data-slug", "marrakech");
    await expect(cards.first()).toContainText("Read the Marrakech guide");
    await expect(cards.first()).toContainText("Jemaa el-Fnaa");

    const rifFilter = page.locator('[data-blog-filter="Rif & North"]');
    await rifFilter.click();
    await expect(rifFilter).toHaveAttribute("aria-pressed", "true");
    const visibleFiltered = page.locator("[data-blog-card]:not([hidden])");
    expect(await visibleFiltered.count()).toBeLessThan(totalCount);
    expect(await visibleFiltered.count()).toBeGreaterThan(0);
    await expect(page.locator("[data-blog-status]")).toContainText("Showing");

    await page.locator('[data-blog-filter="all"]').click();
    await expect(page.locator("[data-blog-card]:not([hidden])")).toHaveCount(totalCount);
  });

  test("destinations index passes WCAG 2.2 AA, 200% zoom, RTL, and mobile layout checks", async ({
    page,
  }) => {
    await page.goto("/destinations", { waitUntil: "networkidle" });

    const destResults = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      destResults.violations.map(
        (v) =>
          `${v.id}: ${v.help} (${v.nodes.length}) -> ${v.nodes.map((n) => `${n.target.join(" ")} [${n.failureSummary ?? ""}]`).join(" | ")}`,
      ),
      "WCAG 2.2 AA violations found on /destinations",
    ).toEqual([]);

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

    await page.evaluate(() => {
      document.documentElement.dir = "ltr";
    });
    await page.setViewportSize({ width: 375, height: 812 });
    const mobileDestLink = page.locator('#mobile-bottom-nav a[href="/destinations"]');
    await expect(mobileDestLink).toBeVisible();
    await expect(mobileDestLink).toHaveAttribute("aria-current", "page");
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(mobileOverflow).toBeLessThanOrEqual(1);
  });

  test("city guide detail page under /destinations renders sidebar index and main guide cards", async ({
    page,
  }) => {
    await page.goto("/destinations/marrakech", { waitUntil: "networkidle" });
    await expect(page.locator("aside line-sidebar-nav")).toBeVisible();
    await expect(page.locator("main .blog-cards_wrap")).toBeVisible();
    await expect(page.locator("aside .blog-cards_wrap")).toHaveCount(0);
  });

  test("cookie consent supports accept, essential-only, customize dialog, reload persistence, and reset", async ({
    page,
  }) => {
    await page.goto("/cookie-policy", { waitUntil: "load" });
    const banner = page.locator("[data-cookie-banner]");
    await expect(banner).toBeVisible();

    // Essential-only selection
    await banner.locator("[data-cookie-essential]").click();
    await expect(banner).toBeHidden();
    await expect(page.locator("html")).toHaveAttribute("data-cookie-consent", "essential");

    // Reset consent on /cookie-policy reopens the banner and clears attribute
    await page.locator("[data-reset-cookie-consent]").first().click();
    await expect(banner).toBeVisible();
    await expect(page.locator("html")).not.toHaveAttribute("data-cookie-consent");

    // Customize dialog: enable preferences only, save -> custom
    await banner.locator("[data-open-cookie-settings]").click();
    const dialog = page.locator("[data-cookie-dialog]");
    await expect(dialog).toBeVisible();
    await dialog.locator('label[for="cookie-toggle-preferences"]').click();
    await dialog.locator("[data-cookie-save]").click();
    await expect(dialog).toBeHidden();
    await expect(page.locator("html")).toHaveAttribute("data-cookie-consent", "custom");

    // Reload preserves custom consent and keeps banner hidden
    await page.reload({ waitUntil: "load" });
    await expect(page.locator("html")).toHaveAttribute("data-cookie-consent", "custom");
    await expect(page.locator("[data-cookie-banner]")).toBeHidden();
  });

  test("JS-enabled /contact form validates input, prepares a mailto brief, and allows editing", async ({
    page,
  }) => {
    await page.goto("/contact", { waitUntil: "load" });
    const wrap = page.locator(".form_wrap");
    const submitBtn = wrap.locator('button[type="submit"], input[type="submit"]').first();

    await submitBtn.click();
    await expect(wrap).toHaveAttribute("data-state", "idle");

    await wrap.locator('input[name*="name" i], input[type="text"]').first().fill("Amina Test");
    await wrap.locator('input[type="email"]').first().fill("amina@example.com");
    await wrap.locator('select[name="topic"]').selectOption({ index: 1 });
    await wrap.locator("textarea").first().fill("Looking for a private 4-day Atlas route.");
    await submitBtn.click();

    await expect(wrap).toHaveAttribute("data-state", "sent");
    const mailtoHref = await wrap.locator(".form_mailto-link").getAttribute("href");
    expect(mailtoHref).toContain("mailto:");
    expect(mailtoHref).toContain("Amina");

    // Edit details returns to idle with submit enabled
    await wrap.locator(".form_edit-btn").click();
    await expect(wrap).toHaveAttribute("data-state", "idle");
    await expect(submitBtn).toBeEnabled();
  });

  test("Form.astro handles HTTP endpoint failures by focusing alert and exposing mailto fallback", async ({
    page,
  }) => {
    await page.route("**/api/test-contact-fail", async (route) => {
      await route.fulfill({ status: 500, contentType: "application/json", body: "{}" });
    });

    await page.goto("/contact", { waitUntil: "load" });
    const wrap = page.locator(".form_wrap");
    await wrap.evaluate((el) => {
      if (el instanceof HTMLElement) {
        el.dataset["endpoint"] = "/api/test-contact-fail";
      }
    });

    await wrap.locator('input[name*="name" i], input[type="text"]').first().fill("Karim ErrorTest");
    await wrap.locator('input[type="email"]').first().fill("karim@example.com");
    await wrap.locator('select[name="topic"]').selectOption({ index: 1 });
    await wrap.locator("textarea").first().fill("Testing HTTP 500 recovery.");
    const submitBtn = wrap.locator('button[type="submit"], input[type="submit"]').first();
    await submitBtn.click();

    await expect(wrap).toHaveAttribute("data-state", "failed");
    await expect(wrap.locator(".form_note-failed")).toBeFocused();
    await expect(submitBtn).toBeEnabled();
    const fallbackHref = await wrap.locator(".form_failed-mailto").getAttribute("href");
    expect(fallbackHref).toContain("mailto:");
    expect(fallbackHref).toContain("Karim");
  });

  test("tour catalog filtering updates aria-pressed and strictly narrows visible cards on /tours", async ({
    page,
  }) => {
    await page.goto("/tours", { waitUntil: "networkidle" });
    const cards = page.locator(".tour-filter_card");
    const initialCount = await cards.count();
    expect(initialCount).toBeGreaterThan(1);

    const filterTabs = page.locator(".tour-filter_tabs button");
    const tabCount = await filterTabs.count();
    expect(tabCount).toBeGreaterThan(1);

    const targetTab = filterTabs.nth(1);
    await targetTab.click();
    await expect(targetTab).toHaveAttribute("aria-pressed", "true");

    const filteredCount = await cards.count();
    expect(filteredCount).toBeGreaterThan(0);
    expect(filteredCount).toBeLessThan(initialCount);

    await filterTabs.first().click();
    await expect(filterTabs.first()).toHaveAttribute("aria-pressed", "true");
    await expect(cards).toHaveCount(initialCount);
  });

  for (const width of [320, 375]) {
    test(`mobile responsive layout at ${width}px has zero header/rail collision, unclipped dock, and visible footer language switcher`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: width === 320 ? 568 : 812 });
      await page.goto("/", { waitUntil: "networkidle" });

      const metrics = await page.evaluate(() => {
        const header = document.querySelector(".travel-hero_header");
        const rail = document.querySelector(".travel-hero_rail");
        const dock = document.querySelector(".mobile-dock_wrap");
        const footerLang = document.querySelector(".lang-switcher_nav");
        const headerRect = header?.getBoundingClientRect();
        const railRect = rail?.getBoundingClientRect();
        const overlaps =
          headerRect !== undefined &&
          railRect !== undefined &&
          headerRect.right > railRect.left &&
          headerRect.left < railRect.right &&
          headerRect.bottom > railRect.top &&
          headerRect.top < railRect.bottom;
        return {
          docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          headerRight: headerRect ? Math.round(headerRect.right) : 0,
          headerOverlapsRail: overlaps,
          dockClip: dock ? dock.scrollWidth - dock.clientWidth : 0,
          footerLangVisible: footerLang ? getComputedStyle(footerLang).display !== "none" : false,
        };
      });

      expect(metrics.docOverflow, `docOverflow at ${width}px`).toBeLessThanOrEqual(1);
      expect(metrics.headerRight, `headerRight at ${width}px`).toBeLessThanOrEqual(width + 1);
      expect(metrics.headerOverlapsRail, `hero header overlaps rail at ${width}px`).toBe(false);
      expect(metrics.dockClip, `mobile dock clipped at ${width}px`).toBeLessThanOrEqual(1);
      expect(metrics.footerLangVisible, `footer lang switcher hidden at ${width}px`).toBe(true);
    });
  }
});
