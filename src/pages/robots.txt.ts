import type { APIRoute } from "astro";

export const GET: APIRoute = ({ site }) => {
  const lines = [
    "# Standard search engines & AI search citability crawlers",
    "User-agent: Googlebot",
    "Allow: /",
    "",
    "User-agent: OAI-SearchBot",
    "Allow: /",
    "",
    "User-agent: Claude-SearchBot",
    "Allow: /",
    "",
    "User-agent: PerplexityBot",
    "Allow: /",
    "",
    "User-agent: Applebot",
    "Allow: /",
    "",
    "# Default rule for all other compliant crawlers",
    "User-agent: *",
    "Allow: /",
    "Disallow: /example-components",
  ];

  if (site) {
    lines.push("", `Sitemap: ${new URL("sitemap-index.xml", site).href}`);
  }

  return new Response(`${lines.join("\n")}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
