import type { APIRoute } from "astro";

import { SITE_URL } from "@/consts.ts";

const CONTENT_SIGNAL = "Content-Signal: ai-train=yes, search=yes, ai-input=yes";

export function buildRobotsTxt(site?: URL): string {
  const baseUrl = site ?? new URL(SITE_URL);
  const lines = [
    "# Allow all search engines and AI crawlers (search, grounding, and training)",
    "# Content Signals preference (https://contentsignals.org/)",
    "User-agent: *",
    "Allow: /",
    CONTENT_SIGNAL,
    "",
    `Sitemap: ${new URL("sitemap-index.xml", baseUrl).href}`,
  ];

  return `${lines.join("\n")}\n`;
}

export const GET: APIRoute = ({ site }) =>
  new Response(buildRobotsTxt(site), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400, s-maxage=604800",
    },
  });
