import type { APIRoute } from "astro";

import { NOINDEX_ROUTES, SITE_URL } from "@/consts.ts";

const AI_AND_SEARCH_AGENTS = [
  "Googlebot",
  "OAI-SearchBot",
  "Claude-SearchBot",
  "PerplexityBot",
  "Applebot",
] as const;

const CONTENT_SIGNAL = "Content-Signal: ai-train=yes, search=yes, ai-input=yes";

export function buildRobotsTxt(site?: URL): string {
  const baseUrl = site ?? new URL(SITE_URL);
  const disallowLines = NOINDEX_ROUTES.map(
    (route) => `Disallow: /${route.replaceAll(/^\/+|\/+$/gu, "")}`,
  );

  const lines: string[] = [
    "# Standard search engines & AI search citability crawlers",
    "# Content Signals preference (https://contentsignals.org/) repeated per RFC 9309 group",
  ];

  for (const agent of AI_AND_SEARCH_AGENTS) {
    lines.push(`User-agent: ${agent}`, "Allow: /", ...disallowLines, CONTENT_SIGNAL, "");
  }

  lines.push(
    "# Default rule for all other compliant crawlers",
    "User-agent: *",
    "Allow: /",
    ...disallowLines,
    CONTENT_SIGNAL,
    "",
    `Sitemap: ${new URL("sitemap-index.xml", baseUrl).href}`,
  );

  return `${lines.join("\n")}\n`;
}

export const GET: APIRoute = ({ site }) =>
  new Response(buildRobotsTxt(site), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400, s-maxage=604800",
    },
  });
