import { NOINDEX_ROUTES } from "../consts.ts";

const normalize = (path: string) => `/${path.replaceAll(/^\/+|\/+$/gu, "")}`;

const excluded = new Set(NOINDEX_ROUTES.map((route) => normalize(route)));

function truncateAtWordBoundary(value: string, maxLength: number): string {
  const clean = value.replaceAll(/\s+/gu, " ").trim();
  if (clean.length <= maxLength) {
    return clean;
  }
  const slice = clean.slice(0, maxLength - 1);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > Math.floor(maxLength * 0.6) ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[\s,.;:–—|-]+$/u, "")}…`;
}

/** Checks whether a route should be hidden from search. Used by BaseHead. */
export function isNoindexRoute(pathname: string): boolean {
  return excluded.has(normalize(pathname));
}

/**
 * Formats `<title>` cleanly within 60 chars, appending the site name whenever it fits without
 * duplication.
 */
export function formatPageTitle(
  title: string | undefined,
  siteName: string,
  maxLength = 60,
): string {
  const cleanSite = siteName.replaceAll(/\s+/gu, " ").trim();
  if (!title) {
    return cleanSite;
  }
  const cleanTitle = title.replaceAll(/\s+/gu, " ").trim();
  if (cleanTitle.toLowerCase().includes(cleanSite.toLowerCase())) {
    return cleanTitle.length <= maxLength ?
        cleanTitle
      : truncateAtWordBoundary(cleanTitle, maxLength);
  }
  const withBrand = `${cleanTitle} | ${cleanSite}`;
  if (withBrand.length <= maxLength) {
    return withBrand;
  }
  if (cleanTitle.length <= maxLength) {
    return cleanTitle;
  }
  return truncateAtWordBoundary(cleanTitle, maxLength);
}

/** Formats `<meta name="description">` within the 150–160 character search snippet budget. */
export function formatMetaDescription(description: string, maxLength = 158): string {
  return truncateAtWordBoundary(description, maxLength);
}
