import type { APIRoute } from "astro";

import { localizePath, resolveLocale } from "@/i18n/index.ts";

export const prerender = false;

export const GET: APIRoute = ({ currentLocale, params, redirect }) => {
  const locale = resolveLocale(currentLocale ?? params["locale"]);
  return redirect(localizePath("/destinations", locale), 301);
};
