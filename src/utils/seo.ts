import { NOINDEX_ROUTES } from "../consts.ts";

const normalize = (path: string) => `/${path.replaceAll(/^\/+|\/+$/gu, "")}`;

const excluded = new Set(NOINDEX_ROUTES.map((route) => normalize(route)));

/** Checks whether a route should be hidden from search. Used by BaseHead. */
export function isNoindexRoute(pathname: string): boolean {
  return excluded.has(normalize(pathname));
}
