interface ConsentRecord {
  analytics: boolean;
  essential: true;
  expiresAt: number;
  preferences: boolean;
  updatedAt: string;
  version: number;
}

const STORAGE_KEY = "mas_cookie_consent";
const MAX_AGE_MS = 180 * 24 * 60 * 60 * 1000;

function isConsentRecord(value: unknown): value is ConsentRecord {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  return (
    "version" in value
    && value.version === 1
    && "essential" in value
    && value.essential === true
    && "preferences" in value
    && typeof value.preferences === "boolean"
    && "analytics" in value
    && typeof value.analytics === "boolean"
    && "updatedAt" in value
    && typeof value.updatedAt === "string"
    && "expiresAt" in value
    && typeof value.expiresAt === "number"
  );
}

function syncLiveSummaries(record: ConsentRecord | null): void {
  const banner = document.querySelector<HTMLElement>("[data-cookie-banner]");
  const emptyTemplate =
    banner?.dataset["summaryEmpty"]
    ?? "No consent choice saved yet. Only essential storage is active until you choose an option.";
  const savedTemplate =
    banner?.dataset["summarySaved"]
    ?? "Saved on {date}: strictly necessary active, experience preferences {preferences}, privacy-first analytics {analytics}.";
  const onLabel = banner?.dataset["statusOn"] ?? "enabled";
  const offLabel = banner?.dataset["statusOff"] ?? "off";

  const summaries = document.querySelectorAll<HTMLElement>("[data-cookie-live-summary]");
  for (const el of summaries) {
    if (!record) {
      el.textContent = emptyTemplate;
      continue;
    }
    const prefText = record.preferences ? onLabel : offLabel;
    const analyticsText = record.analytics ? onLabel : offLabel;
    const dateText = record.updatedAt.slice(0, 10);
    el.textContent = savedTemplate
      .replaceAll("{date}", () => dateText)
      .replaceAll("{preferences}", () => prefText)
      .replaceAll("{analytics}", () => analyticsText);
  }
}

function applyConsentState(record: ConsentRecord): void {
  let mode = "essential";
  if (record.preferences && record.analytics) {
    mode = "accepted";
  } else if (record.preferences || record.analytics) {
    mode = "custom";
  }
  document.documentElement.dataset["cookieConsent"] = mode;
  syncLiveSummaries(record);
  globalThis.dispatchEvent(new CustomEvent("mas:consent-change", { detail: record }));
}

function readConsent(): ConsentRecord | null {
  try {
    const raw = globalThis.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!isConsentRecord(parsed)) {
      return null;
    }
    if (Date.now() > parsed.expiresAt) {
      globalThis.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeConsent(preferences: boolean, analytics: boolean): ConsentRecord {
  const now = Date.now();
  const record: ConsentRecord = {
    analytics,
    essential: true,
    expiresAt: now + MAX_AGE_MS,
    preferences,
    updatedAt: new Date(now).toISOString(),
    version: 1,
  };

  try {
    globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }

  applyConsentState(record);
  return record;
}

function clearConsent(): void {
  try {
    globalThis.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage restrictions.
  }

  delete document.documentElement.dataset["cookieConsent"];
  globalThis.dispatchEvent(new CustomEvent("mas:consent-change", { detail: null }));
}

function initCookieConsent(): void {
  const banner = document.querySelector<HTMLElement>("[data-cookie-banner]");
  const dialog = document.querySelector<HTMLDialogElement>("[data-cookie-dialog]");
  if (!banner || !dialog || banner.dataset["cookieInit"] === "true") {
    return;
  }
  banner.dataset["cookieInit"] = "true";

  const statusEl = document.querySelector<HTMLOutputElement>("[data-cookie-status]");
  const prefToggle = document.querySelector<HTMLInputElement>("#cookie-toggle-preferences");
  const analyticsToggle = document.querySelector<HTMLInputElement>("#cookie-toggle-analytics");
  const prefLabel = document.querySelector<HTMLElement>('[data-cookie-label="preferences"]');
  const analyticsLabel = document.querySelector<HTMLElement>('[data-cookie-label="analytics"]');

  let lastTrigger: HTMLElement | null = null;

  function syncToggleLabels(): void {
    if (prefToggle && prefLabel) {
      prefLabel.textContent = prefToggle.checked ? "Enabled" : "Off";
    }
    if (analyticsToggle && analyticsLabel) {
      analyticsLabel.textContent = analyticsToggle.checked ? "Enabled" : "Off";
    }
  }

  function hydrateControls(record: ConsentRecord | null): void {
    if (prefToggle) {
      prefToggle.checked = record?.preferences ?? false;
    }
    if (analyticsToggle) {
      analyticsToggle.checked = record?.analytics ?? false;
    }
    syncToggleLabels();
  }

  function openPreferencesDialog(trigger?: HTMLElement | null): void {
    lastTrigger = trigger ?? null;
    hydrateControls(readConsent());
    if (statusEl) {
      statusEl.hidden = true;
      statusEl.textContent = "";
    }
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }

  function closePreferencesDialog(): void {
    if (dialog?.open) {
      dialog.close();
    }
    if (lastTrigger && document.contains(lastTrigger)) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  function commitChoice(preferences: boolean, analytics: boolean, announcement: string): void {
    writeConsent(preferences, analytics);
    if (banner) {
      banner.hidden = true;
    }
    if (dialog?.open) {
      if (statusEl) {
        statusEl.hidden = false;
        statusEl.textContent = announcement;
      }
      closePreferencesDialog();
    }
  }

  const existing = readConsent();
  if (existing) {
    applyConsentState(existing);
    hydrateControls(existing);
  } else {
    hydrateControls(null);
    syncLiveSummaries(null);
    banner.hidden = false;
  }

  prefToggle?.addEventListener("change", syncToggleLabels);
  analyticsToggle?.addEventListener("change", syncToggleLabels);

  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-cookie-accept]")) {
    btn.addEventListener("click", () => {
      commitChoice(true, true, "All cookie categories saved.");
    });
  }

  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-cookie-essential]")) {
    btn.addEventListener("click", () => {
      commitChoice(false, false, "Essential-only storage saved.");
    });
  }

  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-cookie-save]")) {
    btn.addEventListener("click", () => {
      commitChoice(
        prefToggle?.checked ?? false,
        analyticsToggle?.checked ?? false,
        "Your cookie preferences were saved.",
      );
    });
  }

  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-cookie-close]")) {
    btn.addEventListener("click", closePreferencesDialog);
  }

  for (const btn of document.querySelectorAll<HTMLElement>("[data-open-cookie-settings]")) {
    btn.addEventListener("click", () => {
      openPreferencesDialog(btn);
    });
  }

  for (const btn of document.querySelectorAll<HTMLButtonElement>("[data-reset-cookie-consent]")) {
    btn.addEventListener("click", () => {
      clearConsent();
      hydrateControls(null);
      syncLiveSummaries(null);
      banner.hidden = false;
    });
  }

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      closePreferencesDialog();
    }
  });

  dialog.addEventListener("cancel", () => {
    if (lastTrigger && document.contains(lastTrigger)) {
      queueMicrotask(() => {
        lastTrigger?.focus();
        lastTrigger = null;
      });
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initCookieConsent, { once: true });
} else {
  initCookieConsent();
}

export { initCookieConsent };
