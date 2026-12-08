import { getContainerRenderer as getVueRenderer } from "@astrojs/vue/container-renderer";
import type { CollectionEntry } from "astro:content";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { loadRenderers } from "astro:container";
import { describe, expect, it } from "vitest";

import destFes from "@/assets/images/dest-fes-tanneries.webp";
import heroMarrakech from "@/assets/images/hero-marrakech-atlas.webp";
import BlogAtlasGrid from "@/components/content/BlogAtlasGrid.astro";
import BookingSection from "@/components/content/BookingSection.astro";
import SkipLink from "@/components/global/SkipLink.astro";

describe("Astro Container API component rendering", () => {
  it("renders localized SkipLink targeting #main and respects render={false}", async () => {
    const container = await AstroContainer.create();

    const enHtml = await container.renderToString(SkipLink, { props: { locale: "en" } });
    expect(enHtml).toContain('href="#main"');
    expect(enHtml).toContain("Skip to content");

    const frHtml = await container.renderToString(SkipLink, { props: { locale: "fr" } });
    expect(frHtml).toContain("Aller au contenu");

    const hiddenHtml = await container.renderToString(SkipLink, { props: { render: false } });
    expect(hiddenHtml.trim()).toBe("");
  });

  it("renders BookingSection + Vue BookingModal with propagated French locale", async () => {
    const renderers = await loadRenderers([getVueRenderer()]);
    const container = await AstroContainer.create({ renderers });

    const frHtml = await container.renderToString(BookingSection, {
      props: { destination: "Sahara Erg Chebbi", locale: "fr" },
    });
    expect(frHtml).toContain("Retrouvez-nous sur TripAdvisor");
    expect(frHtml).toContain("Demander un itinéraire privé");
    expect(frHtml).toContain("Préparer ma demande privée");
  });

  it("renders BlogAtlasGrid with Marrakech first, rich details, and respects render={false}", async () => {
    const container = await AstroContainer.create();

    const samplePosts: CollectionEntry<"blog">[] = [
      {
        id: "fes",
        collection: "blog",
        data: {
          title: "Fes: Exploring Morocco's Spiritual and Cultural Capital",
          shortTitle: "Fes",
          description: "Explore Fes el-Bali and its medieval madrasas.",
          tags: ["Fes", "UNESCO"],
          category: "Imperial Cities",
          regionSlug: "imperial-cities",
          order: 2,
          cardVariant: "wide-light",
          publishedDate: "2026-12-07",
          readingTimeMinutes: 3,
          coordinates: "34.03°N · 5.00°W",
          bestTime: "Apr to May & Sep to Oct",
          gettingThere: "Car-free Fes el-Bali",
          stayOrTip: "Try Pastilla",
          highlights: ["Al Quaraouiyine", "Chouara Tannery", "Bab Bou Jeloud"],
          heroImage: destFes,
          heroAlt: "Fes el-Bali rooftops at golden hour",
          ctaLabel: "Read Fes Guide",
          intro: "Founded in the 8th century, Fes is the oldest of Morocco's four Imperial Cities.",
          attractionsHeading: "Top Attractions in Fes",
          attractions: [
            { id: "al-quaraouiyine", title: "Al Quaraouiyine", description: "Oldest university." },
            {
              id: "chouara-tannery",
              title: "Chouara Tannery",
              description: "11th-century leather vats.",
            },
            { id: "bab-bou-jeloud", title: "Bab Bou Jeloud", description: "The Blue Gate." },
          ],
          tipsHeading: "Practical Travel Tips",
          practicalTips: [
            { label: "Hire a Guide", text: "Navigate Fes el-Bali with a licensed guide." },
            { label: "Best Time", text: "Spring and Autumn bring mild weather." },
          ],
        },
      },
      {
        id: "marrakech",
        collection: "blog",
        data: {
          title: "Marrakech Travel Guide: Medina, Palaces, and Souks",
          shortTitle: "Marrakech",
          description: "Jemaa el-Fnaa, Jardin Majorelle, and southern palaces.",
          tags: ["Marrakech", "Red City"],
          category: "Imperial Cities",
          regionSlug: "marrakech-high-atlas",
          order: 1,
          cardVariant: "lead",
          publishedDate: "2026-12-07",
          readingTimeMinutes: 3,
          coordinates: "31.63°N · 7.98°W",
          bestTime: "Mar to May & Sep to Nov",
          gettingThere: "Walk the Medina",
          stayOrTip: "Medina Riad",
          highlights: ["Jemaa el-Fnaa", "Jardin Majorelle", "Koutoubia Mosque"],
          heroImage: heroMarrakech,
          heroAlt: "Marrakech riad rooftops facing the High Atlas",
          ctaLabel: "Read Marrakech Guide",
          intro: "Known around the world as the Red City for its terracotta walls.",
          attractionsHeading: "Top Attractions in Marrakech",
          attractions: [
            { id: "jemaa-el-fnaa", title: "Jemaa el-Fnaa", description: "UNESCO main square." },
            { id: "jardin-majorelle", title: "Jardin Majorelle", description: "Botanical oasis." },
            { id: "koutoubia", title: "Koutoubia Mosque", description: "77-meter minaret." },
          ],
          tipsHeading: "Practical Travel Tips",
          practicalTips: [
            { label: "Best Time", text: "March to May and September to November." },
            { label: "Where to Stay", text: "Choose a traditional Riad in the Medina." },
          ],
        },
      },
    ];

    const html = await container.renderToString(BlogAtlasGrid, {
      props: { locale: "en", posts: samplePosts },
    });

    const marrakechIdx = html.indexOf('data-slug="marrakech"');
    const fesIdx = html.indexOf('data-slug="fes"');
    expect(marrakechIdx).toBeGreaterThan(-1);
    expect(fesIdx).toBeGreaterThan(marrakechIdx);
    expect(html).toContain("31.63°N · 7.98°W");
    expect(html).toContain("Jemaa el-Fnaa");
    expect(html).toContain("Read Marrakech Guide");

    const hiddenHtml = await container.renderToString(BlogAtlasGrid, {
      props: { render: false, posts: samplePosts },
    });
    expect(hiddenHtml).not.toContain("<blog-atlas-filter");
    expect(hiddenHtml).not.toContain("data-blog-card");
  });
});
