// @ts-check

import { defineConfig, fontProviders } from "astro/config";

import { napiImageService } from "@astrojs/image-napi";
import sitemap from "@astrojs/sitemap";
import vue from "@astrojs/vue";
import htmlValidate from "astro-html-validate";

import { SITE_URL } from "./src/consts.ts";
import { isNoindexRoute } from "./src/utils/seo.ts";

export default defineConfig({
  site: SITE_URL,
  trailingSlash: "never",
  i18n: {
    defaultLocale: "en",
    locales: ["en", "fr", "es", "de"],
    routing: { prefixDefaultLocale: false },
  },
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  image: { service: napiImageService() },
  markdown: { syntaxHighlight: false },
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "frame-src 'self' https://maps.google.com https://www.google.com",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
      scriptDirective: { resources: ["'self'", "'inline-speculation-rules'"] },
      styleDirective: {
        resources: [
          { resource: "'self'", kind: "element" },
          { resource: "'unsafe-inline'", kind: "attribute" },
        ],
      },
    },
  },
  integrations: [
    vue({
      template: {
        compilerOptions: {
          // Vue 3.5's @vue/shared HTML tag list omits the standard HTML <search> landmark element.
          isCustomElement: (tag) => tag === "search",
        },
      },
    }),
    htmlValidate(),
    sitemap({
      filter: (page) => !isNoindexRoute(new URL(page).pathname),
      i18n: { defaultLocale: "en", locales: { en: "en", fr: "fr", es: "es", de: "de" } },
      serialize: (item) => ({ ...item, lastmod: new Date().toISOString() }),
    }),
  ],
  fonts: [
    {
      name: "Montserrat",
      cssVariable: "--font-montserrat",
      provider: fontProviders.google(),
      weights: [300, 400, 500, 600, 700, 800],
      styles: ["normal"],
      subsets: ["latin"],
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
