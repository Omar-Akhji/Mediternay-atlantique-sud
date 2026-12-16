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

/** Whole-day difference between two `YYYY-MM-DD` dates (`0` when either date is invalid). */
export function diffDays(startIso: string, endIso: string): number {
  const start = parseIsoDate(startIso);
  const end = parseIsoDate(endIso);
  if (!start || !end) {
    return 0;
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
  const tld = domain.slice(domain.lastIndexOf(".") + 1);
  return tld.length >= 2 && !domain.startsWith(".");
}
