// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import sitemap from "@astrojs/sitemap";
import vue from "@astrojs/vue";
import htmlValidate from "astro-html-validate";

import { SITE_URL } from "./src/consts.ts";
import { isNoindexRoute } from "./src/utils/seo.ts";

export default defineConfig({
  site: SITE_URL,
  trailingSlash: "never",
  integrations: [
    vue(),
    htmlValidate(),
    sitemap({ filter: (page) => !isNoindexRoute(new URL(page).pathname) }),
  ],
  fonts: [
    {
      name: "Montserrat",
      cssVariable: "--font-montserrat",
      provider: fontProviders.google(),
      weights: [300, 400, 500, 600, 700, 800],
      styles: ["normal"],
    },
    {
      name: "JetBrains Mono",
      cssVariable: "--font-jetbrains-mono",
      provider: fontProviders.local(),
      weights: ["100 800"],
      styles: ["normal"],
      fallbacks: ["ui-monospace", "monospace"],
      options: {
        variants: [
          {
            src: ["./src/assets/fonts/JetBrainsMono-Variable.woff2"],
            weight: "100 800",
            style: "normal",
            display: "swap",
          },
        ],
      },
    },
  ],
  vite: { build: { cssTarget: "safari15.4" } },
});
