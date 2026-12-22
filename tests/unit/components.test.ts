import { loadRenderers } from "astro:container";
import type { CollectionEntry } from "astro:content";
import { experimental_AstroContainer as AstroContainer } from "astro/container";

import { getContainerRenderer as getVueRenderer } from "@astrojs/vue/container-renderer";
import { describe, expect, it } from "vitest";

import destFes from "@/assets/images/dest-fes-tanneries.webp";
import heroMarrakech from "@/assets/images/hero-marrakech-atlas.webp";
import BlogAtlasGrid from "@/components/content/BlogAtlasGrid.astro";
import BookingSection from "@/components/content/BookingSection.astro";
import ChecklistCard from "@/components/content/ChecklistCard.astro";
import DesertComparisonSection from "@/components/content/DesertComparisonSection.astro";
import GoldenSpiralShowcase from "@/components/content/GoldenSpiralShowcase.astro";
import Footer from "@/components/global/Footer.astro";
import Nav from "@/components/global/Nav.astro";
import SkipLink from "@/components/global/SkipLink.astro";
import { MOROCCO_REGIONS } from "@/data/morocco.ts";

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
    expect(html).toContain('datetime="2026-12-07"');
    expect(html).toContain("Imperial Cities");
    expect(html).toContain("Jemaa el-Fnaa");
    expect(html).toContain("Read Marrakech Guide");

    const hiddenHtml = await container.renderToString(BlogAtlasGrid, {
      props: { render: false, posts: samplePosts },
    });
    expect(hiddenHtml).not.toContain("<blog-atlas-filter");
    expect(hiddenHtml).not.toContain("data-blog-card");
  });

  it("renders Footer sticky pre-footer curtain stack in EN/FR and respects showPreFooter/render", async () => {
    const container = await AstroContainer.create();

    const enHtml = await container.renderToString(Footer, { props: { locale: "en" } });
    expect(enHtml).toContain("data-footer-stack");
    expect(enHtml.match(/<footer\b/gu)?.length).toBe(1);
    expect(enHtml).toContain("Plan your private Morocco route with our local desk");
    expect(enHtml).toContain("Mediterranean North to Atlantic South");

    const frHtml = await container.renderToString(Footer, { props: { locale: "fr" } });
    expect(frHtml).toContain("Planifiez votre itinéraire privé au Maroc avec notre équipe locale");

    const noPreHtml = await container.renderToString(Footer, {
      props: { locale: "en", showPreFooter: false },
    });
    expect(noPreHtml).not.toContain("Plan your private Morocco route with our local desk");
    expect(noPreHtml).toContain("<footer");

    const hiddenHtml = await container.renderToString(Footer, { props: { render: false } });
    expect(hiddenHtml).not.toContain("<footer");
    expect(hiddenHtml).not.toContain("Plan your private Morocco route with our local desk");
  });

  it("renders GoldenSpiralShowcase with original card shapes and 6 serpentine stack cards", async () => {
    const container = await AstroContainer.create();

    const sampleDestinations: CollectionEntry<"destinations">[] = MOROCCO_REGIONS.map(
      (name, idx) => ({
        id: `region-${idx + 1}`,
        collection: "destinations",
        data: {
          name,
          regionKey: name,
          tagline: `${name} coastal and mountain routes.`,
          summary: `${name} route summary.`,
          metaDescription: `${name} regional travel guide across Morocco.`,
          primaryGateway: { label: "Private tours from Marrakech", slug: "marrakech" },
          bestSeason: "April to October",
          idealDuration: "3 to 4 days",
          nearestAirports: "Marrakech (RAK)",
          heroImage: heroMarrakech,
          heroAlt: `${name} landscape photograph across Morocco`,
          highlights: ["Highlight 1", "Highlight 2", "Highlight 3"],
          touristTypes: ["Cultural Explorers"],
          seasonalGuide: [{ season: "Spring", weather: "22°C", bestFor: "Touring" }],
          localTips: ["Book early"],
          order: idx + 1,
          overview: ["Overview paragraph."],
        },
      }),
    );

    const html = await container.renderToString(GoldenSpiralShowcase, {
      props: { destinations: sampleDestinations, locale: "en" },
    });

    expect(html).toContain('data-snake-grid="true"');
    expect(html).toContain("data-snake-stage");
    expect(html.match(/data-snake-card="/gu)?.length).toBe(6);
    expect(html).not.toContain("golden-spiral_index");
    expect(html).not.toContain("golden-spiral_hud");

    const hiddenHtml = await container.renderToString(GoldenSpiralShowcase, {
      props: { render: false, destinations: sampleDestinations },
    });
    expect(hiddenHtml).not.toContain("data-snake-grid");
    expect(hiddenHtml).not.toContain("data-snake-card");
  });

  it("renders Nav hero variant with /blog link, ChecklistCard in items mode, and localized DesertComparisonSection", async () => {
    const container = await AstroContainer.create();

    const heroNavHtml = await container.renderToString(Nav, {
      props: { locale: "en", variant: "hero" },
    });
    expect(heroNavHtml).toContain("<header");
    expect(heroNavHtml).toContain('href="/blog"');
    expect(heroNavHtml).toContain('href="/tours"');

    const itemsHtml = await container.renderToString(ChecklistCard, {
      props: { heading: "Included", items: ["Private 4x4", "Licensed driver"] },
    });
    expect(itemsHtml).toContain("<ol");
    expect(itemsHtml).toContain("Private 4x4");

    const desertFrHtml = await container.renderToString(DesertComparisonSection, {
      props: { locale: "fr" },
    });
    expect(desertFrHtml).toContain("Comparatif déserts du Maroc");
    expect(desertFrHtml).toContain('href="/fr/tours/sahara-erg-chebbi-3-days-marrakech"');
  });
});
