import { getAbsoluteLocaleUrl, getRelativeLocaleUrl } from "astro:i18n";

import type { AlternateLocale } from "@/types.ts";

import { DEFAULT_LOCALE, stripLocalePrefix, SUPPORTED_LOCALES, type Locale } from "./config.ts";

function splitPathSuffix(path: string): { pathname: string; suffix: string } {
  const hashIdx = path.indexOf("#");
  const queryIdx = path.indexOf("?");
  let splitIdx = path.length;
  if (queryIdx !== -1 && queryIdx < splitIdx) {
    splitIdx = queryIdx;
  }
  if (hashIdx !== -1 && hashIdx < splitIdx) {
    splitIdx = hashIdx;
  }
  return { pathname: path.slice(0, splitIdx), suffix: path.slice(splitIdx) };
}

function normalizeRelativeUrl(url: string): string {
  if (url === "/") {
    return "/";
  }
  return url.replace(/\/+$/u, "");
}

function normalizeAbsoluteUrl(href: string): string {
  const url = new URL(href);
  if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
    url.pathname = url.pathname.replace(/\/+$/u, "");
  }
  return url.href;
}

/**
 * Localize an internal path on the server using Astro's official `astro:i18n`
 * `getRelativeLocaleUrl` helper while preserving query strings and hashes.
 */
export function getLocalizedHref(path: string, locale: Locale): string {
  if (
    !path.startsWith("/")
    || path.startsWith("//")
    || path.startsWith("/_astro")
    || path.startsWith("/favicon")
  ) {
    return path;
  }
  const { pathname, suffix } = splitPathSuffix(path);
  const barePath = stripLocalePrefix(pathname);
  const relativeArg = barePath === "/" ? "" : barePath.slice(1);
  const resolved = normalizeRelativeUrl(getRelativeLocaleUrl(locale, relativeArg));
  return `${resolved}${suffix}`;
}

/**
 * Build reciprocal `hreflang` + `x-default` alternates using Astro's official `astro:i18n`
 * `getAbsoluteLocaleUrl` helper.
 */
export function buildAstroAlternates(pathname: string): AlternateLocale[] {
  const barePath = stripLocalePrefix(pathname);
  const relativeArg = barePath === "/" ? "" : barePath.slice(1);

  const items: AlternateLocale[] = SUPPORTED_LOCALES.map((locale) => ({
    hreflang: locale,
    href: normalizeAbsoluteUrl(getAbsoluteLocaleUrl(locale, relativeArg)),
  }));

  items.push({
    hreflang: "x-default",
    href: normalizeAbsoluteUrl(getAbsoluteLocaleUrl(DEFAULT_LOCALE, relativeArg)),
  });

  return items;
}
