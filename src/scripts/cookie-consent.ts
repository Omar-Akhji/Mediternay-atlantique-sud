import { formatMessage } from "@/i18n/config.ts";
import {
  CONSENT_CHANGE_EVENT,
  type ConsentRecord,
  clearConsentRecord,
  readConsent,
  resolveConsentMode,
  type WriteConsentResult,
  writeConsentRecord,
} from "@/utils/consent.ts";

import { bindPageLifecycle } from "./scroll-loop.ts";

interface ConsentDom {
  readonly analyticsLabel: HTMLElement | null;
  readonly analyticsToggle: HTMLInputElement | null;
  readonly banner: HTMLElement;
  readonly bannerStatusEl: HTMLOutputElement | null;
  readonly dialog: HTMLDialogElement;
  readonly prefLabel: HTMLElement | null;
  readonly prefToggle: HTMLInputElement | null;
  readonly statusEl: HTMLOutputElement | null;
}

interface ConsentSession {
  readonly dom: ConsentDom;
  readonly labels: ConsentLabels;
  lastTrigger: HTMLElement | null;
}

interface ConsentLabels {
  readonly announceAll: string;
  readonly announceEssential: string;
  readonly announceSaved: string;
  readonly emptyTemplate: string;
  readonly offLabel: string;
  readonly onLabel: string;
  readonly savedTemplate: string;
  readonly storageError: string;
}

let consentController: AbortController | null = null;

function readDataLabel(banner: HTMLElement | null, key: string, fallback: string): string {
  return banner?.dataset[key] ?? fallback;
}

function getConsentLabels(banner: HTMLElement | null): ConsentLabels {
  return {
    announceAll: readDataLabel(banner, "announceAll", "All cookie categories saved."),
    announceEssential: readDataLabel(banner, "announceEssential", "Essential-only storage saved."),
    announceSaved: readDataLabel(banner, "announceSaved", "Your cookie preferences were saved."),
    emptyTemplate: readDataLabel(
      banner,
      "summaryEmpty",
      "No consent choice saved yet. Only essential storage is active until you choose an option.",
    ),
    savedTemplate: readDataLabel(
      banner,
      "summarySaved",
      "Saved on {date}: strictly necessary active, experience preferences {preferences}, privacy-first analytics {analytics}.",
    ),
    onLabel: readDataLabel(banner, "statusOn", "enabled"),
    offLabel: readDataLabel(banner, "statusOff", "off"),
    storageError: readDataLabel(
      banner,
      "statusStorageError",
      "Applied for this visit only; browser storage is unavailable.",
    ),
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
    el.textContent = formatMessage(labels.savedTemplate, {
      analytics: analyticsText,
      date: dateText,
      preferences: prefText,
    });
  }
}

function applyConsentState(record: ConsentRecord): void {
  if (typeof document === "undefined") {
    return;
  }
  document.documentElement.dataset["cookieConsent"] = resolveConsentMode(record);
  syncLiveSummaries(record);
  globalThis.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT, { detail: record }));
}

export function writeConsent(
  preferences: boolean,
  analytics: boolean,
  now = Date.now(),
): WriteConsentResult {
  const result = writeConsentRecord(preferences, analytics, now);
  applyConsentState(result.record);
  return result;
}

export function clearConsent(): { readonly cleared: boolean } {
  const result = clearConsentRecord();

  if (typeof document !== "undefined") {
    delete document.documentElement.dataset["cookieConsent"];
    syncLiveSummaries(null);
    globalThis.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT, { detail: null }));
  }
  return result;
}

function syncToggleLabels(dom: ConsentDom, labels: ConsentLabels): void {
  if (dom.prefToggle && dom.prefLabel) {
    dom.prefLabel.textContent = dom.prefToggle.checked ? labels.onLabel : labels.offLabel;
  }
  if (dom.analyticsToggle && dom.analyticsLabel) {
    dom.analyticsLabel.textContent = dom.analyticsToggle.checked ? labels.onLabel : labels.offLabel;
  }
}

function hydrateControls(
  dom: ConsentDom,
  labels: ConsentLabels,
  record: ConsentRecord | null,
): void {
  if (dom.prefToggle) {
    dom.prefToggle.checked = record?.preferences ?? false;
  }
  if (dom.analyticsToggle) {
    dom.analyticsToggle.checked = record?.analytics ?? false;
  }
  syncToggleLabels(dom, labels);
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

function clearStatusMessage(el: HTMLOutputElement | null): void {
  if (!el) {
    return;
  }
  el.hidden = true;
  el.textContent = "";
}

function openConsentDialog(session: ConsentSession, trigger: HTMLElement | null): void {
  session.lastTrigger = trigger;
  hydrateControls(session.dom, session.labels, readConsent().record);
  clearStatusMessage(session.dom.statusEl);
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

function commitConsentChoice(session: ConsentSession, choice: ConsentChoice): void {
  const { persisted } = writeConsent(choice.preferences, choice.analytics);
  const message = persisted ? choice.announcement : session.labels.storageError;

  if (!persisted && !session.dom.dialog.open) {
    // Keep the banner visible so users see persistence errors triggered outside the dialog.
    session.dom.banner.hidden = false;
    setStatusMessage(session.dom.bannerStatusEl, message);
    return;
  }

  clearStatusMessage(session.dom.bannerStatusEl);
  session.dom.banner.hidden = true;
  if (!persisted) {
    setStatusMessage(session.dom.statusEl, message);
    return;
  }

  clearStatusMessage(session.dom.statusEl);
  if (session.dom.dialog.open) {
    closeConsentDialog(session);
  }
  // Announce persisted saves via the persistent live region outside the dialog.
  const liveEl = document.querySelector<HTMLOutputElement>("[data-cookie-announce]");
  if (liveEl) {
    liveEl.textContent = message;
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

function handleResetConsent(session: ConsentSession): void {
  const { dom, labels } = session;
  const { cleared } = clearConsent();
  if (cleared) {
    clearStatusMessage(dom.bannerStatusEl);
  } else {
    setStatusMessage(dom.bannerStatusEl, labels.storageError);
  }
  hydrateControls(dom, labels, null);
  dom.banner.hidden = false;
}

function bindConsentEvents(session: ConsentSession, signal: AbortSignal): void {
  const { dom, labels } = session;
  const onToggleChange = (): void => {
    syncToggleLabels(dom, labels);
  };
  dom.prefToggle?.addEventListener("change", onToggleChange, { signal });
  dom.analyticsToggle?.addEventListener("change", onToggleChange, { signal });

  bindActionButtons("[data-cookie-accept]", signal, () => {
    commitConsentChoice(session, {
      preferences: true,
      analytics: true,
      announcement: labels.announceAll,
    });
  });
  bindActionButtons("[data-cookie-essential]", signal, () => {
    commitConsentChoice(session, {
      preferences: false,
      analytics: false,
      announcement: labels.announceEssential,
    });
  });
  bindActionButtons("[data-cookie-save]", signal, () => {
    commitConsentChoice(session, {
      preferences: dom.prefToggle?.checked ?? false,
      analytics: dom.analyticsToggle?.checked ?? false,
      announcement: labels.announceSaved,
    });
  });
  bindActionButtons("[data-cookie-close]", signal, () => {
    closeConsentDialog(session);
  });
  bindActionButtons("[data-open-cookie-settings]", signal, (btn) => {
    openConsentDialog(session, btn);
  });
  bindActionButtons("[data-reset-cookie-consent]", signal, () => {
    handleResetConsent(session);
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
    bannerStatusEl: banner.querySelector<HTMLOutputElement>("[data-cookie-banner-status]"),
    dialog,
    statusEl: document.querySelector<HTMLOutputElement>("[data-cookie-status]"),
    prefToggle: document.querySelector<HTMLInputElement>("#cookie-toggle-preferences"),
    analyticsToggle: document.querySelector<HTMLInputElement>("#cookie-toggle-analytics"),
    prefLabel: document.querySelector<HTMLElement>('[data-cookie-label="preferences"]'),
    analyticsLabel: document.querySelector<HTMLElement>('[data-cookie-label="analytics"]'),
  };
}

function teardownCookieConsent(): void {
  consentController?.abort();
  consentController = null;
}

export function initCookieConsent(): void {
  if (typeof document === "undefined") {
    return;
  }
  const dom = queryConsentDom();
  if (!dom) {
    return;
  }

  teardownCookieConsent();
  consentController = new AbortController();

  const labels = getConsentLabels(dom.banner);
  const session: ConsentSession = { dom, labels, lastTrigger: null };
  const existing = readConsent();
  if (existing.status === "ok") {
    dom.banner.hidden = true;
    applyConsentState(existing.record);
    hydrateControls(dom, labels, existing.record);
  } else {
    hydrateControls(dom, labels, null);
    syncLiveSummaries(null);
    dom.banner.hidden = false;
  }

  bindConsentEvents(session, consentController.signal);
}

bindPageLifecycle({ init: initCookieConsent, teardown: teardownCookieConsent });
