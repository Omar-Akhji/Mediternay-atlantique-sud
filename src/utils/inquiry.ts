const MS_PER_DAY = 86_400_000;

/** Format a local `Date` as `YYYY-MM-DD`. */
export function toIsoDate(value: Date): string {
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${value.getFullYear()}-${month}-${day}`;
}

/** Parse a `YYYY-MM-DD` string into a local `Date`, returning `null` for malformed input. */
export function parseIsoDate(iso: string): Date | null {
  if (!iso) {
    return null;
  }
  const [year, month, day] = iso.split("-", 3).map(Number);
  if (
    year === undefined
    || month === undefined
    || day === undefined
    || Number.isNaN(year)
    || Number.isNaN(month)
    || Number.isNaN(day)
  ) {
    return null;
  }
  return new Date(year, month - 1, day);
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
