const MS_PER_DAY = 86_400_000;

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/u;

/** Format a local `Date` as `YYYY-MM-DD`, returning `""` for invalid dates. */
export function toIsoDate(value: Date): string {
  if (Number.isNaN(value.getTime())) {
    return "";
  }
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${value.getFullYear()}-${month}-${day}`;
}

/** Parse a strict `YYYY-MM-DD` string into a local `Date`, rejecting malformed or overflow dates. */
export function parseIsoDate(iso: string): Date | null {
  const match = ISO_DATE_PATTERN.exec(iso);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }
  return date;
}

/** Format a `YYYY-MM-DD` string as `DD.MM.YYYY` for compact range display. */
export function formatDotDate(iso: string): string {
  const parsed = parseIsoDate(iso);
  if (!parsed) {
    return "";
  }
  const day = String(parsed.getDate()).padStart(2, "0");
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  return `${day}.${month}.${parsed.getFullYear()}`;
}

/** Whole-day difference between two `YYYY-MM-DD` dates (`null` when either date is invalid). */
export function diffDays(startIso: string, endIso: string): number | null {
  const start = parseIsoDate(startIso);
  const end = parseIsoDate(endIso);
  if (!start || !end) {
    return null;
  }
  return Math.round((end.getTime() - start.getTime()) / MS_PER_DAY);
}

/** Validate a traveler contact email address without rejecting valid internationalized local parts. */
export function isValidEmail(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || /\s/u.test(trimmed)) {
    return false;
  }
  const parts = trimmed.split("@");
  if (parts.length !== 2) {
    return false;
  }
  const [local, domain] = parts;
  if (!local || !domain?.includes(".")) {
    return false;
  }
  const labels = domain.split(".");
  if (labels.some((label) => label.length === 0)) {
    return false;
  }
  const tld = labels.at(-1) ?? "";
  return tld.length >= 2;
}

/** Clamp day count to the valid booking range [3, 16]. */
export function clampDays(raw: number): number {
  if (!Number.isFinite(raw)) {
    return 3;
  }
  return Math.min(16, Math.max(3, Math.round(raw)));
}

/** Clamp traveler count to the valid booking range [1, 14]. */
export function clampTravelers(raw: number): number {
  if (!Number.isFinite(raw)) {
    return 1;
  }
  return Math.min(14, Math.max(1, Math.round(raw)));
}

/** Group discount factor based on traveler count. */
export function groupDiscountFactor(travelers: number): number {
  return travelers >= 5 ? 0.8 : travelers >= 3 ? 0.88 : 1;
}

/** Calculate indicative per-person price in EUR. */
export function calculatePerPersonEur(
  days: number,
  travelers: number,
  tier: "boutique" | "luxury",
): number {
  const dailyBase = tier === "luxury" ? 310 : 195;
  return Math.round(days * dailyBase * groupDiscountFactor(travelers));
}

/** Build a plain-text inquiry brief from a title and label/value pairs, omitting blank entries. */
export function formatInquiryBrief(
  title: string,
  entries: readonly (readonly [label: string, value: string | null | undefined])[],
): string {
  const lines = [title];
  for (const [label, rawValue] of entries) {
    const value = rawValue?.trim();
    if (value) {
      lines.push(`${label}: ${value}`);
    }
  }
  return lines.join("\n");
}

/** Build a URL-encoded `mailto:` href for an inquiry subject and body. */
export function buildMailtoHref(recipient: string, subject: string, body: string): string {
  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** Copy text via the Clipboard API, returning `false` when unavailable or rejected. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export type VehicleTier = "minibus" | "suv" | "vclass";

/** Determine locale-neutral vehicle tier based on traveler count. */
export function getVehicleTier(travelers: number): VehicleTier {
  if (travelers <= 3) {
    return "suv";
  }
  if (travelers <= 6) {
    return "vclass";
  }
  return "minibus";
}
