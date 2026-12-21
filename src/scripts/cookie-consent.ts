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

interface ConsentSession {
  readonly dom: ConsentDom;
  lastTrigger: HTMLElement | null;
}

const STORAGE_KEY = "mas_cookie_consent";
const CONSENT_TTL_DAYS = 180;
const SECONDS_PER_DAY = 86_400;
const MS_PER_SECOND = 1000;
const MAX_AGE_MS = CONSENT_TTL_DAYS * SECONDS_PER_DAY * MS_PER_SECOND;

let consentController: AbortController | null = null;

export function isConsentRecord(value: unknown): value is ConsentRecord {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  return (
    "version" in value &&
    value.version === 1 &&
    "essential" in value &&
    value.essential === true &&
    "preferences" in value &&
    typeof value.preferences === "boolean" &&
    "analytics" in value &&
    typeof value.analytics === "boolean" &&
    "updatedAt" in value &&
    typeof value.updatedAt === "string" &&
    "expiresAt" in value &&
    typeof value.expiresAt === "number"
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
      banner?.dataset["summaryEmpty"] ??
      "No consent choice saved yet. Only essential storage is active until you choose an option.",
    savedTemplate:
      banner?.dataset["summarySaved"] ??
      "Saved on {date}: strictly necessary active, experience preferences {preferences}, privacy-first analytics {analytics}.",
    onLabel: banner?.dataset["statusOn"] ?? "enabled",
    offLabel: banner?.dataset["statusOff"] ?? "off",
  };
}

function syncLiveSummaries(record: ConsentRecord | null): void {
  if (typeof document === "undefined") {
    return;
  }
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
  if (typeof document === "undefined") {
    return;
  }
  document.documentElement.dataset["cookieConsent"] = resolveConsentMode(record);
  syncLiveSummaries(record);
  globalThis.dispatchEvent(new CustomEvent("mas:consent-change", { detail: record }));
}

export function readConsent(now = Date.now()): ConsentRecord | null {
  let raw: string | null;
  try {
    raw = globalThis.localStorage.getItem(STORAGE_KEY);
  } catch {
    // Storage access can throw SecurityError in restricted/private browser contexts.
    return null;
  }
  if (!raw) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isConsentRecord(parsed) || now > parsed.expiresAt) {
      return null;
    }
    return parsed;
  } catch (error) {
    if (error instanceof SyntaxError) {
      try {
        globalThis.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore cleanup failures in restricted storage contexts.
      }
    }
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

export function clearConsent(): { readonly cleared: boolean } {
  let cleared = true;
  try {
    globalThis.localStorage.removeItem(STORAGE_KEY);
  } catch {
    cleared = false;
  }

  if (typeof document !== "undefined") {
    delete document.documentElement.dataset["cookieConsent"];
    syncLiveSummaries(null);
    globalThis.dispatchEvent(new CustomEvent("mas:consent-change", { detail: null }));
  }
  return { cleared };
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

function restoreFocus(trigger: HTMLElement | null): void {
  if (trigger && document.contains(trigger)) {
    trigger.focus();
  }
}

function closeConsentDialog(session: ConsentSession): void {
  if (session.dom.dialog.open) {
    session.dom.dialog.close();
  }
  restoreFocus(session.lastTrigger);
  session.lastTrigger = null;
}

function openConsentDialog(session: ConsentSession, trigger: HTMLElement | null): void {
  session.lastTrigger = trigger;
  hydrateControls(session.dom, readConsent());
  if (session.dom.statusEl) {
    session.dom.statusEl.hidden = true;
    session.dom.statusEl.textContent = "";
  }
  if (!session.dom.dialog.open) {
    session.dom.dialog.showModal();
  }
}

interface ConsentChoice {
  readonly analytics: boolean;
  readonly announcement: string;
  readonly preferences: boolean;
}

function setStatusMessage(el: HTMLOutputElement | null, message: string): void {
  if (!el) {
    return;
  }
  el.hidden = false;
  el.textContent = message;
}

const DEFAULT_STORAGE_ERROR = "Applied for this visit only; browser storage is unavailable.";

function clearStatusMessage(el: HTMLOutputElement | null): void {
  if (!el) {
    return;
  }
  el.hidden = true;
  el.textContent = "";
}

function commitConsentChoice(session: ConsentSession, choice: ConsentChoice): void {
  const { persisted } = writeConsent(choice.preferences, choice.analytics);
  const storageError = session.dom.banner.dataset["statusStorageError"] ?? DEFAULT_STORAGE_ERROR;
  const message = persisted ? choice.announcement : storageError;
  const bannerStatusEl = session.dom.banner.querySelector<HTMLOutputElement>(
    "[data-cookie-banner-status]",
  );

  if (!persisted && !session.dom.dialog.open) {
    // Keep the banner visible so users see persistence errors triggered outside the dialog.
    session.dom.banner.hidden = false;
    setStatusMessage(bannerStatusEl, message);
    return;
  }

  clearStatusMessage(bannerStatusEl);
  session.dom.banner.hidden = true;
  setStatusMessage(session.dom.statusEl, message);
  if (persisted && session.dom.dialog.open) {
    closeConsentDialog(session);
  }
}

function bindActionButtons(
  selector: string,
  signal: AbortSignal,
  handler: (btn: HTMLElement) => void,
): void {
  for (const btn of document.querySelectorAll<HTMLElement>(selector)) {
    btn.addEventListener(
      "click",
      () => {
        handler(btn);
      },
      { signal },
    );
  }
}

function handleResetConsent(dom: ConsentSession["dom"]): void {
  const { cleared } = clearConsent();
  const bannerStatusEl = dom.banner.querySelector<HTMLOutputElement>("[data-cookie-banner-status]");
  if (cleared) {
    clearStatusMessage(bannerStatusEl);
  } else {
    setStatusMessage(
      bannerStatusEl,
      dom.banner.dataset["statusStorageError"] ?? DEFAULT_STORAGE_ERROR,
    );
  }
  hydrateControls(dom, null);
  dom.banner.hidden = false;
}

function bindConsentEvents(session: ConsentSession, signal: AbortSignal): void {
  const { dom } = session;
  const onToggleChange = (): void => {
    syncToggleLabels(dom);
  };
  dom.prefToggle?.addEventListener("change", onToggleChange, { signal });
  dom.analyticsToggle?.addEventListener("change", onToggleChange, { signal });

  bindActionButtons("[data-cookie-accept]", signal, () => {
    commitConsentChoice(session, {
      preferences: true,
      analytics: true,
      announcement: dom.banner.dataset["announceAll"] ?? "All cookie categories saved.",
    });
  });
  bindActionButtons("[data-cookie-essential]", signal, () => {
    commitConsentChoice(session, {
      preferences: false,
      analytics: false,
      announcement: dom.banner.dataset["announceEssential"] ?? "Essential-only storage saved.",
    });
  });
  bindActionButtons("[data-cookie-save]", signal, () => {
    commitConsentChoice(session, {
      preferences: dom.prefToggle?.checked ?? false,
      analytics: dom.analyticsToggle?.checked ?? false,
      announcement: dom.banner.dataset["announceSaved"] ?? "Your cookie preferences were saved.",
    });
  });
  bindActionButtons("[data-cookie-close]", signal, () => {
    closeConsentDialog(session);
  });
  bindActionButtons("[data-open-cookie-settings]", signal, (btn) => {
    openConsentDialog(session, btn);
  });
  bindActionButtons("[data-reset-cookie-consent]", signal, () => {
    handleResetConsent(dom);
  });

  dom.dialog.addEventListener(
    "click",
    (event) => {
      if (event.target === dom.dialog) {
        closeConsentDialog(session);
      }
    },
    { signal },
  );

  dom.dialog.addEventListener(
    "cancel",
    () => {
      const triggerToRestore = session.lastTrigger;
      session.lastTrigger = null;
      queueMicrotask(() => {
        restoreFocus(triggerToRestore);
      });
    },
    { signal },
  );
}

function queryConsentDom(): ConsentDom | null {
  const banner = document.querySelector<HTMLElement>("[data-cookie-banner]");
  const dialog = document.querySelector<HTMLDialogElement>("[data-cookie-dialog]");
  if (!banner || !dialog) {
    return null;
  }
  return {
    banner,
    dialog,
    statusEl: document.querySelector<HTMLOutputElement>("[data-cookie-status]"),
    prefToggle: document.querySelector<HTMLInputElement>("#cookie-toggle-preferences"),
    analyticsToggle: document.querySelector<HTMLInputElement>("#cookie-toggle-analytics"),
    prefLabel: document.querySelector<HTMLElement>('[data-cookie-label="preferences"]'),
    analyticsLabel: document.querySelector<HTMLElement>('[data-cookie-label="analytics"]'),
  };
}

function initCookieConsent(): void {
  if (typeof document === "undefined") {
    return;
  }
  const dom = queryConsentDom();
  if (!dom) {
    return;
  }

  consentController?.abort();
  consentController = new AbortController();

  const session: ConsentSession = { dom, lastTrigger: null };
  const existing = readConsent();
  if (existing) {
    applyConsentState(existing);
    hydrateControls(dom, existing);
  } else {
    hydrateControls(dom, null);
    syncLiveSummaries(null);
    dom.banner.hidden = false;
  }

  bindConsentEvents(session, consentController.signal);
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCookieConsent, { once: true });
  } else {
    initCookieConsent();
  }
}

export { initCookieConsent };
