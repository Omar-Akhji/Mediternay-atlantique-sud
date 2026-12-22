export interface ConsentRecord {
  readonly analytics: boolean;
  readonly essential: true;
  readonly expiresAt: number;
  readonly preferences: boolean;
  readonly updatedAt: string;
  readonly version: number;
}

export interface WriteConsentResult {
  readonly persisted: boolean;
  readonly record: ConsentRecord;
}

export type ReadConsentResult =
  | { readonly record: ConsentRecord; readonly status: "ok" }
  | { readonly record: null; readonly status: "expired" | "invalid" | "missing" | "unavailable" };

export const CONSENT_CHANGE_EVENT = "mas:consent-change";

const STORAGE_KEY = "mas_cookie_consent";
const CONSENT_TTL_DAYS = 180;
const SECONDS_PER_DAY = 86_400;
const MS_PER_SECOND = 1000;
const MAX_AGE_MS = CONSENT_TTL_DAYS * SECONDS_PER_DAY * MS_PER_SECOND;

function tryRemoveStoredConsent(): void {
  try {
    globalThis.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore cleanup failures in restricted storage contexts.
  }
}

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

export function onConsentChange(
  listener: (record: ConsentRecord | null) => void,
  signal: AbortSignal,
): void {
  globalThis.addEventListener(
    CONSENT_CHANGE_EVENT,
    (event: Event) => {
      const detail = event instanceof CustomEvent ? (event.detail as unknown) : null;
      listener(isConsentRecord(detail) ? detail : null);
    },
    { signal },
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

export function readConsent(now = Date.now()): ReadConsentResult {
  let raw: string | null;
  try {
    raw = globalThis.localStorage.getItem(STORAGE_KEY);
  } catch {
    // Storage access can throw SecurityError in restricted/private browser contexts.
    return { status: "unavailable", record: null };
  }
  if (!raw) {
    return { status: "missing", record: null };
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isConsentRecord(parsed)) {
      tryRemoveStoredConsent();
      return { status: "invalid", record: null };
    }
    if (now > parsed.expiresAt) {
      tryRemoveStoredConsent();
      return { status: "expired", record: null };
    }
    return { status: "ok", record: parsed };
  } catch {
    tryRemoveStoredConsent();
    return { status: "invalid", record: null };
  }
}

export function writeConsentRecord(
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

  return { persisted, record };
}

export function clearConsentRecord(): { readonly cleared: boolean } {
  let cleared = true;
  try {
    globalThis.localStorage.removeItem(STORAGE_KEY);
  } catch {
    cleared = false;
  }
  return { cleared };
}
