export interface ConsentRecord {
  analytics: boolean;
  essential: true;
  expiresAt: number;
  preferences: boolean;
  updatedAt: string;
  version: number;
}

export interface WriteConsentResult {
  readonly persisted: boolean;
  readonly record: ConsentRecord;
}

interface ConsentDom {
  readonly analyticsLabel: HTMLElement | null;
  readonly analyticsToggle: HTMLInputElement | null;
  readonly banner: HTMLElement;
  readonly dialog: HTMLDialogElement;
  readonly prefLabel: HTMLElement | null;
  readonly prefToggle: HTMLInputElement | null;
  readonly statusEl: HTMLOutputElement | null;
}

const STORAGE_KEY = "mas_cookie_consent";
const CONSENT_TTL_DAYS = 180;
const SECONDS_PER_DAY = 86_400;
const MS_PER_SECOND = 1000;
const MAX_AGE_MS = CONSENT_TTL_DAYS * SECONDS_PER_DAY * MS_PER_SECOND;

export function isConsentRecord(value: unknown): value is ConsentRecord {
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

export function resolveConsentMode(record: ConsentRecord): "accepted" | "custom" | "essential" {
  if (record.preferences && record.analytics) {
    return "accepted";
  }
  if (record.preferences || record.analytics) {
    return "custom";
  }
  return "essential";
}

function getConsentLabels(banner: HTMLElement | null): {
  readonly emptyTemplate: string;
  readonly offLabel: string;
  readonly onLabel: string;
  readonly savedTemplate: string;
} {
  return {
    emptyTemplate:
      banner?.dataset["summaryEmpty"]
      ?? "No consent choice saved yet. Only essential storage is active until you choose an option.",
    savedTemplate:
      banner?.dataset["summarySaved"]
      ?? "Saved on {date}: strictly necessary active, experience preferences {preferences}, privacy-first analytics {analytics}.",
    onLabel: banner?.dataset["statusOn"] ?? "enabled",
    offLabel: banner?.dataset["statusOff"] ?? "off",
  };
}

function syncLiveSummaries(record: ConsentRecord | null): void {
  const banner = document.querySelector<HTMLElement>("[data-cookie-banner]");
  const labels = getConsentLabels(banner);
  const summaries = document.querySelectorAll<HTMLElement>("[data-cookie-live-summary]");

  for (const el of summaries) {
    if (!record) {
      el.textContent = labels.emptyTemplate;
      continue;
    }
    const prefText = record.preferences ? labels.onLabel : labels.offLabel;
    const analyticsText = record.analytics ? labels.onLabel : labels.offLabel;
    const dateText = record.updatedAt.slice(0, 10);
    el.textContent = labels.savedTemplate
      .replaceAll("{date}", () => dateText)
      .replaceAll("{preferences}", () => prefText)
      .replaceAll("{analytics}", () => analyticsText);
  }
}

function applyConsentState(record: ConsentRecord): void {
  document.documentElement.dataset["cookieConsent"] = resolveConsentMode(record);
  syncLiveSummaries(record);
  globalThis.dispatchEvent(new CustomEvent("mas:consent-change", { detail: record }));
}

export function readConsent(now = Date.now()): ConsentRecord | null {
  try {
    const raw = globalThis.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!isConsentRecord(parsed) || now > parsed.expiresAt) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function writeConsent(
  preferences: boolean,
  analytics: boolean,
  now = Date.now(),
): WriteConsentResult {
  const record: ConsentRecord = {
    analytics,
    essential: true,
    expiresAt: now + MAX_AGE_MS,
    preferences,
    updatedAt: new Date(now).toISOString(),
    version: 1,
  };

  let persisted = true;
  try {
    globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch {
    persisted = false;
  }

  applyConsentState(record);
  return { persisted, record };
}

export function clearConsent(): void {
  try {
    globalThis.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage restrictions in private contexts.
  }

  delete document.documentElement.dataset["cookieConsent"];
  globalThis.dispatchEvent(new CustomEvent("mas:consent-change", { detail: null }));
}

function syncToggleLabels(dom: ConsentDom): void {
  const { onLabel, offLabel } = getConsentLabels(dom.banner);
  if (dom.prefToggle && dom.prefLabel) {
    dom.prefLabel.textContent = dom.prefToggle.checked ? onLabel : offLabel;
  }
  if (dom.analyticsToggle && dom.analyticsLabel) {
    dom.analyticsLabel.textContent = dom.analyticsToggle.checked ? onLabel : offLabel;
  }
}

function hydrateControls(dom: ConsentDom, record: ConsentRecord | null): void {
  if (dom.prefToggle) {
    dom.prefToggle.checked = record?.preferences ?? false;
  }
  if (dom.analyticsToggle) {
    dom.analyticsToggle.checked = record?.analytics ?? false;
  }
  syncToggleLabels(dom);
}

function bindButtons(selector: string, handler: (btn: HTMLElement) => void): void {
  for (const btn of document.querySelectorAll<HTMLElement>(selector)) {
    btn.addEventListener("click", () => {
      handler(btn);
    });
  }
}

function restoreFocus(trigger: HTMLElement | null): void {
  if (trigger && document.contains(trigger)) {
    trigger.focus();
  }
}

function initCookieConsent(): void {
  if (typeof document === "undefined") {
    return;
  }
  const banner = document.querySelector<HTMLElement>("[data-cookie-banner]");
  const dialog = document.querySelector<HTMLDialogElement>("[data-cookie-dialog]");
  if (!banner || !dialog || banner.dataset["cookieInit"] === "true") {
    return;
  }
  banner.dataset["cookieInit"] = "true";

  const dom: ConsentDom = {
    banner,
    dialog,
    statusEl: document.querySelector<HTMLOutputElement>("[data-cookie-status]"),
    prefToggle: document.querySelector<HTMLInputElement>("#cookie-toggle-preferences"),
    analyticsToggle: document.querySelector<HTMLInputElement>("#cookie-toggle-analytics"),
    prefLabel: document.querySelector<HTMLElement>('[data-cookie-label="preferences"]'),
    analyticsLabel: document.querySelector<HTMLElement>('[data-cookie-label="analytics"]'),
  };

  let lastTrigger: HTMLElement | null = null;

  const closeDialog = (): void => {
    if (dom.dialog.open) {
      dom.dialog.close();
    }
    restoreFocus(lastTrigger);
    lastTrigger = null;
  };

  const openDialog = (trigger: HTMLElement | null): void => {
    lastTrigger = trigger;
    hydrateControls(dom, readConsent());
    if (dom.statusEl) {
      dom.statusEl.hidden = true;
      dom.statusEl.textContent = "";
    }
    if (!dom.dialog.open) {
      dom.dialog.showModal();
    }
  };

  const commitChoice = (preferences: boolean, analytics: boolean, announcement: string): void => {
    const { persisted } = writeConsent(preferences, analytics);
    dom.banner.hidden = true;
    if (dom.statusEl) {
      dom.statusEl.hidden = false;
      dom.statusEl.textContent =
        persisted ? announcement : (
          (dom.banner.dataset["statusStorageError"]
          ?? "Applied for this visit only; browser storage is unavailable.")
        );
    }
    if (dom.dialog.open) {
      closeDialog();
    }
  };

  const existing = readConsent();
  if (existing) {
    applyConsentState(existing);
    hydrateControls(dom, existing);
  } else {
    hydrateControls(dom, null);
    syncLiveSummaries(null);
    dom.banner.hidden = false;
  }

  const onToggleChange = (): void => {
    syncToggleLabels(dom);
  };
  dom.prefToggle?.addEventListener("change", onToggleChange);
  dom.analyticsToggle?.addEventListener("change", onToggleChange);

  bindButtons("[data-cookie-accept]", () => {
    commitChoice(true, true, "All cookie categories saved.");
  });
  bindButtons("[data-cookie-essential]", () => {
    commitChoice(false, false, "Essential-only storage saved.");
  });
  bindButtons("[data-cookie-save]", () => {
    commitChoice(
      dom.prefToggle?.checked ?? false,
      dom.analyticsToggle?.checked ?? false,
      "Your cookie preferences were saved.",
    );
  });
  bindButtons("[data-cookie-close]", closeDialog);
  bindButtons("[data-open-cookie-settings]", openDialog);
  bindButtons("[data-reset-cookie-consent]", () => {
    clearConsent();
    hydrateControls(dom, null);
    syncLiveSummaries(null);
    dom.banner.hidden = false;
  });

  dom.dialog.addEventListener("click", (event) => {
    if (event.target === dom.dialog) {
      closeDialog();
    }
  });

  dom.dialog.addEventListener("cancel", () => {
    const triggerToRestore = lastTrigger;
    lastTrigger = null;
    queueMicrotask(() => {
      restoreFocus(triggerToRestore);
    });
  });
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCookieConsent, { once: true });
  } else {
    initCookieConsent();
  }
}

export { initCookieConsent };
