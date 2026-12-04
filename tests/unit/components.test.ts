import { getContainerRenderer as getVueRenderer } from "@astrojs/vue/container-renderer";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { loadRenderers } from "astro:container";
import { describe, expect, it } from "vitest";

import BookingSection from "@/components/content/BookingSection.astro";
import EditorialMetaStrip from "@/components/content/EditorialMetaStrip.astro";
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

  it("renders EditorialMetaStrip with localized review date and respects render={false}", async () => {
    const container = await AstroContainer.create();

    const deHtml = await container.renderToString(EditorialMetaStrip, {
      props: { locale: "de", reviewedDate: "2026-12-03" },
    });
    expect(deHtml).toContain("Betriebsbüro Mediterany Atlantic Sud, Marrakesch");
    expect(deHtml).toContain('datetime="2026-12-03"');

    const emptyHtml = await container.renderToString(EditorialMetaStrip, {
      props: { locale: "de", render: false },
    });
    expect(emptyHtml.trim()).toBe("");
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
});
