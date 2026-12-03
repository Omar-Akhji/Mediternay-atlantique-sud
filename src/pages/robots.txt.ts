import type { APIRoute } from "astro";

const AI_AND_SEARCH_AGENTS = [
  "Googlebot",
  "OAI-SearchBot",
  "Claude-SearchBot",
  "PerplexityBot",
  "Applebot",
] as const;

const CONTENT_SIGNAL = "Content-Signal: ai-train=yes, search=yes, ai-input=yes";

export const GET: APIRoute = ({ site }) => {
  const lines: string[] = [
    "# Standard search engines & AI search citability crawlers",
    "# Content Signals preference (https://contentsignals.org/) repeated per RFC 9309 group",
  ];

  for (const agent of AI_AND_SEARCH_AGENTS) {
    lines.push(
      `User-agent: ${agent}`,
      "Allow: /",
      "Disallow: /example-components",
      CONTENT_SIGNAL,
      "",
    );
  }

  lines.push(
    "# Default rule for all other compliant crawlers",
    "User-agent: *",
    "Allow: /",
    "Disallow: /example-components",
    CONTENT_SIGNAL,
  );

  if (site) {
    lines.push("", `Sitemap: ${new URL("sitemap-index.xml", site).href}`);
  }

  return new Response(`${lines.join("\n")}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
