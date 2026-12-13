import { describe, expect, it } from "vitest";

import { NOINDEX_ROUTES, SITE_URL } from "@/consts.ts";
import { buildRobotsTxt } from "@/pages/robots.txt.ts";

describe("Crawler text endpoints", () => {
  it("emits robots.txt with NOINDEX_ROUTES disallows and SITE_URL sitemap fallback", () => {
    const body = buildRobotsTxt();
    for (const route of NOINDEX_ROUTES) {
      expect(body).toContain(`Disallow: ${route}`);
    }
    expect(body).toContain(`Sitemap: ${SITE_URL}/sitemap-index.xml`);
  });

  it("uses the provided Astro site URL for the robots.txt sitemap line", () => {
    const customOrigin = new URL("https://preview.example.com");
    const body = buildRobotsTxt(customOrigin);
    expect(body).toContain("Sitemap: https://preview.example.com/sitemap-index.xml");
  });
});
