import { expect, test } from "@playwright/test";

test.describe("Interactive Vue islands, localized pages, and consent map seam", () => {
  test("HeroStage controls pause autoplay and open BookingModal with BookingDateRangePicker", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    // Pause hero autoplay and verify aria-pressed state
    const pauseBtn = page.locator("button.travel-hero_pause-btn");
    await expect(pauseBtn).toBeVisible();
    await expect(pauseBtn).toHaveAttribute("aria-pressed", "false");
    await pauseBtn.click();
    await expect(pauseBtn).toHaveAttribute("aria-pressed", "true");

    // Open lazy-loaded BookingModal from hero CTA
    await page.locator("button.travel-hero_cta").click();
    const modal = page.locator("dialog#booking[open]");
    await expect(modal).toBeVisible();

    // Empty submit shows validation alert and focuses fullName
    await modal.locator('button[type="submit"]').click();
    await expect(modal.locator('[role="alert"]')).toContainText("Enter your full name");
    await expect(modal.locator('input[name="fullName"]')).toBeFocused();

    // Fill name & email, pick a date range in BookingDateRangePicker, and submit
    await modal.locator('input[name="fullName"]').fill("Nadia Traveler");
    await modal.locator('input[name="email"]').fill("nadia@example.com");

    await modal.locator("button.date-picker_trigger").click();
    const pickerDialog = modal.locator(".date-picker_popover:popover-open");
    await expect(pickerDialog).toBeVisible();

    const enabledDays = pickerDialog.locator(
      ".date-picker_desktop-months button.date-picker_day:not(:disabled)",
    );
    await enabledDays.nth(2).click();
    await enabledDays.nth(5).click();
    await pickerDialog.getByRole("button", { name: "Save dates" }).click();
    await expect(pickerDialog).toBeHidden();

    await modal.locator('button[type="submit"]').click();
    await expect(modal.locator(".booking-modal_success")).toBeVisible();
    const mailtoHref = await modal
      .locator('.booking-modal_success a[href^="mailto:"]')
      .getAttribute("href");
    expect(mailtoHref).toContain("Nadia");

    // Close modal cleanly
    await modal.locator("button.booking-modal_close").click();
    await expect(modal).toBeHidden();
  });

  test("CustomTripWizard steps through regions, validates contact step, and prepares a route brief", async ({
    page,
  }) => {
    await page.goto("/contact", { waitUntil: "networkidle" });

    const wizard = page.locator(".trip-wizard_shell");
    await wizard.scrollIntoViewIfNeeded();
    await expect(wizard).toBeVisible();
    await expect(page.locator("astro-island:has(.trip-wizard_shell):not([ssr])")).toHaveCount(1);

    // Toggle a region option on step 1
    const regionButtons = wizard.locator(".trip-wizard_region-grid button.trip-wizard_option-card");
    const firstRegion = regionButtons.first();
    const initialPressed = await firstRegion.getAttribute("aria-pressed");
    await firstRegion.click();
    await expect(firstRegion).toHaveAttribute(
      "aria-pressed",
      initialPressed === "true" ? "false" : "true",
    );

    // Advance to step 4 via step navigation
    const stepButtons = wizard.locator(".trip-wizard_step-btn");
    await stepButtons.nth(3).click();
    await expect(stepButtons.nth(3)).toHaveAttribute("aria-current", "step");

    // Empty submit triggers validation alert
    await wizard.locator('button[type="submit"]').click();
    await expect(wizard.locator('[role="alert"]')).toContainText("Enter your full name");

    // Fill contact details and submit
    await wizard.locator('input[autocomplete="name"]').fill("Omar Custom");
    await wizard.locator('input[type="email"]').fill("omar@example.com");
    await wizard.locator('button[type="submit"]').click();

    const successPanel = wizard.locator(".trip-wizard_success");
    await expect(successPanel).toBeVisible();
    await expect(successPanel).toContainText("Omar Custom");
    const mailtoHref = await successPanel.locator('a[href^="mailto:"]').getAttribute("href");
    expect(mailtoHref).toContain("Custom%20Morocco%20Route");

    // Edit route resets back to step 1
    await successPanel.getByRole("button", { name: "Edit route" }).click();
    await expect(stepButtons.first()).toHaveAttribute("aria-current", "step");
  });

  test("FleetTourneoShowcase switches vehicle views via tabs on /transfers", async ({ page }) => {
    await page.goto("/transfers", { waitUntil: "networkidle" });

    const showcase = page.locator(".tourneo-stack_track");
    await showcase.scrollIntoViewIfNeeded();
    await expect(page.locator("astro-island:has(.tourneo-stack_track):not([ssr])")).toHaveCount(1);

    const tabs = page.locator(".tourneo-stack_tabs button.tourneo-stack_tab");
    await expect(tabs).toHaveCount(3);
    await tabs.nth(2).click();
    await expect(tabs.nth(2)).toHaveAttribute("aria-pressed", "true");
  });

  test("MoroccoRouteMap enables iframe on preference consent and disables it on consent revocation", async ({
    page,
  }) => {
    await page.goto("/destinations", { waitUntil: "networkidle" });

    const consentBox = page.locator("[data-map-consent]");
    const mapIframe = page.locator("[data-map-iframe]");
    await expect(consentBox).toBeVisible();
    await expect(mapIframe).toBeHidden();

    // Grant all cookies (includes preferences) -> map loads
    await page.locator("[data-cookie-banner] [data-cookie-accept]").click();
    await expect(consentBox).toBeHidden();
    await expect(mapIframe).toBeVisible();
    await expect(mapIframe).toHaveAttribute("src", /^https:\/\/maps\.google\.com\/maps\?/u);

    // Revoke preferences via cookie settings dialog -> map disables and clears src
    await page.locator("[data-open-cookie-settings]").first().click();
    const dialog = page.locator("[data-cookie-dialog]");
    await expect(dialog).toBeVisible();
    await dialog.locator('label[for="cookie-toggle-preferences"]').click();
    await dialog.locator("[data-cookie-save]").click();

    await expect(mapIframe).toBeHidden();
    await expect(mapIframe).not.toHaveAttribute("src");
    await expect(consentBox).toBeVisible();
  });

  test("French /fr/faq and /fr/about render localized FAQ categories, review standards, and desert table", async ({
    page,
  }) => {
    await page.goto("/fr/faq", { waitUntil: "networkidle" });
    await expect(page.locator("main")).toContainText("Réservation, tarifs et personnalisation");
    await expect(page.locator("main")).toContainText("Comparatif déserts du Maroc");
    await expect(page.locator("main")).not.toContainText("Booking, Pricing & Customization");

    await page.goto("/fr/about", { waitUntil: "networkidle" });
    await expect(page.locator("main")).toContainText("Nous publions uniquement des avis vérifiés");
    await expect(page.locator("main")).not.toContainText("We publish only verified reviews");

    await page.goto("/fr/destinations", { waitUntil: "networkidle" });
    await expect(page.locator("morocco-route-map")).toContainText("Routes du Maroc");
    await expect(page.locator("morocco-route-map [data-map-iframe]")).toHaveAttribute(
      "data-src",
      /hl=fr/u,
    );

    await page.goto("/fr/contact", { waitUntil: "networkidle" });
    const frWizard = page.locator(".trip-wizard_shell");
    await frWizard.scrollIntoViewIfNeeded();
    await expect(frWizard).toContainText("Nord Méditerranéen");
    await expect(frWizard).toContainText("Ville d'arrivée");
    await expect(frWizard).not.toContainText("Arrival city");
  });
});
