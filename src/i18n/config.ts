import { SITE_URL } from "@/consts.ts";
import type { AlternateLocale } from "@/types.ts";

export const SUPPORTED_LOCALES = ["en", "fr", "es", "de"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export interface LocaleMeta {
  readonly bcp47: string;
  readonly code: string;
  readonly dir: "ltr";
  readonly nativeName: string;
  readonly ogLocale: string;
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: { bcp47: "en-US", code: "EN", dir: "ltr", nativeName: "English", ogLocale: "en_US" },
  fr: { bcp47: "fr-FR", code: "FR", dir: "ltr", nativeName: "Français", ogLocale: "fr_FR" },
  es: { bcp47: "es-ES", code: "ES", dir: "ltr", nativeName: "Español", ogLocale: "es_ES" },
  de: { bcp47: "de-DE", code: "DE", dir: "ltr", nativeName: "Deutsch", ogLocale: "de_DE" },
};

export function isSupportedLocale(value: string | undefined): value is Locale {
  return value !== undefined && (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

/** Resolve an Astro `currentLocale` or route param to a valid `Locale`. */
export function resolveLocale(value: string | undefined): Locale {
  return isSupportedLocale(value) ? value : DEFAULT_LOCALE;
}

/** Static path entries for Astro `[...locale]` pages (`undefined` = unprefixed English). */
export function getLocaleStaticPaths(): {
  params: { locale: Exclude<Locale, "en"> | undefined };
  props: { locale: Locale };
}[] {
  return SUPPORTED_LOCALES.map((locale) => ({
    params: { locale: locale === "en" ? undefined : locale },
    props: { locale },
  }));
}

/** Strip any leading `/fr`, `/es`, or `/de` prefix from a pathname. */
export function stripLocalePrefix(pathname: string): string {
  const clean = pathname.replace(/\/+$/u, "") || "/";
  for (const locale of SUPPORTED_LOCALES) {
    if (locale === DEFAULT_LOCALE) {
      continue;
    }
    if (clean === `/${locale}`) {
      return "/";
    }
    if (clean.startsWith(`/${locale}/`)) {
      return clean.slice(locale.length + 1);
    }
  }
  return clean;
}

/** Localize an internal path while preserving hash/query and leaving external links untouched. */
export function localizePath(path: string, locale: Locale): string {
  if (
    !path.startsWith("/")
    || path.startsWith("//")
    || path.startsWith("/_astro")
    || path.startsWith("/favicon")
  ) {
    return path;
  }

  const hashIdx = path.indexOf("#");
  const queryIdx = path.indexOf("?");
  let splitIdx = path.length;
  if (queryIdx !== -1 && queryIdx < splitIdx) {
    splitIdx = queryIdx;
  }
  if (hashIdx !== -1 && hashIdx < splitIdx) {
    splitIdx = hashIdx;
  }

  const rawPathname = path.slice(0, splitIdx);
  const suffix = path.slice(splitIdx);
  const barePath = stripLocalePrefix(rawPathname);

  if (locale === DEFAULT_LOCALE) {
    return `${barePath}${suffix}`;
  }
  if (barePath === "/") {
    return `/${locale}${suffix}`;
  }
  return `/${locale}${barePath}${suffix}`;
}

/** Build reciprocal `hreflang` + `x-default` alternates for a localized page URL. */
export function buildAlternates(pathname: string, site: URL | undefined): AlternateLocale[] {
  const origin = site ?? new URL(SITE_URL);
  const barePath = stripLocalePrefix(pathname);

  const items: AlternateLocale[] = SUPPORTED_LOCALES.map((locale) => ({
    hreflang: locale,
    href: new URL(localizePath(barePath, locale), origin).href,
  }));

  items.push({
    hreflang: "x-default",
    href: new URL(localizePath(barePath, DEFAULT_LOCALE), origin).href,
  });

  return items;
}

/** Format an integer EUR tariff using `Intl.NumberFormat` for the active locale. */
export function formatLocalePrice(eurAmount: number, locale: Locale): string {
  return new Intl.NumberFormat(LOCALE_META[locale].bcp47, {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(Math.round(eurAmount));
}

/** Interpolate `{key}` placeholders in a full localized template (never concatenate fragments). */
export function formatMessage(template: string, params: Record<string, string | number>): string {
  return template.replaceAll(/\{(\w+)\}/gu, (_, key: string) =>
    key in params ? String(params[key]) : `{${key}}`,
  );
}

export interface PluralForms {
  readonly few?: string | undefined;
  readonly many?: string | undefined;
  readonly one: string;
  readonly other: string;
  readonly two?: string | undefined;
  readonly zero?: string | undefined;
}

/** Select and format a full CLDR plural template using `Intl.PluralRules` and `Intl.NumberFormat`. */
export function formatPlural(count: number, forms: PluralForms, locale: Locale): string {
  const bcp47 = LOCALE_META[locale].bcp47;
  const formattedCount = new Intl.NumberFormat(bcp47).format(count);
  if (count === 0 && forms.zero !== undefined) {
    return formatMessage(forms.zero, { count: formattedCount });
  }
  const category = new Intl.PluralRules(bcp47).select(count);
  const template = forms[category] ?? forms.other;
  return formatMessage(template, { count: formattedCount });
}

const DEFAULT_DATE_FORMAT_OPTIONS: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "long",
  day: "numeric",
};

/** Format a date using `Intl.DateTimeFormat` for the active locale. */
export function formatLocaleDate(
  date: Date,
  locale: Locale,
  options: Intl.DateTimeFormatOptions = DEFAULT_DATE_FORMAT_OPTIONS,
): string {
  return new Intl.DateTimeFormat(LOCALE_META[locale].bcp47, options).format(date);
}

/** Join localized items using `Intl.ListFormat`. */
export function formatLocaleList(
  items: readonly string[],
  locale: Locale,
  type: Intl.ListFormatType = "conjunction",
): string {
  return new Intl.ListFormat(LOCALE_META[locale].bcp47, { style: "long", type }).format(items);
}

/** Locale-aware string comparison using `Intl.Collator`. */
export function compareLocalized(a: string, b: string, locale: Locale): number {
  return new Intl.Collator(LOCALE_META[locale].bcp47, { sensitivity: "base" }).compare(a, b);
}
