<script setup lang="ts">
import { computed, ref } from "vue";
import {
  formatLocalePrice,
  formatMessage,
  formatPlural,
  localizePath,
  type Locale,
} from "@/i18n/config.ts";
import type { SerializedTour } from "@/types.ts";

interface InitialFilter {
  departure?: string;
  region?: string;
}

interface Props {
  basePath?: string;
  ctaLabel?: string;
  footnote?: string;
  headingTag?: "h2" | "h3";
  initialFilter?: InitialFilter;
  locale?: Locale;
  showControls?: boolean;
  tours: SerializedTour[];
}

const props = withDefaults(defineProps<Props>(), {
  basePath: "/tours",
  ctaLabel: "",
  footnote: "",
  headingTag: "h3",
  initialFilter: () => ({}),
  locale: "en",
  showControls: true,
});

const FILTER_UI: Record<
  Locale,
  {
    readonly all: string;
    readonly ariaFilter: string;
    readonly ariaGroup: string;
    readonly ariaStatus: string;
    readonly buildCustom: string;
    readonly days: { readonly one: string; readonly other: string };
    readonly defaultCta: string;
    readonly defaultFootnote: string;
    readonly departureLabel: string;
    readonly durationLabel: string;
    readonly emptyText: string;
    readonly fromGuest: string;
    readonly nights: { readonly one: string; readonly other: string };
    readonly regions: Record<string, string>;
    readonly resetFilters: string;
    readonly showingRoutes: { readonly one: string; readonly other: string };
  }
> = {
  en: {
    all: "All",
    ariaFilter: "Filter private Morocco tours",
    ariaGroup: "Filter Morocco tours by region",
    ariaStatus: "Matching private tours count",
    buildCustom: "Build a Custom Route",
    days: { one: "{count} day", other: "{count} days" },
    defaultCta: "View Itinerary",
    defaultFootnote: "100% private route",
    departureLabel: "departure",
    durationLabel: "Duration",
    emptyText: "No preset circuit matches that exact combination. Every route can be built custom.",
    fromGuest: "from / guest",
    nights: { one: "{count} night", other: "{count} nights" },
    regions: {
      "Mediterranean North": "Mediterranean North",
      "Chefchaouen & Rif": "Chefchaouen & Rif",
      "Imperial Cities": "Imperial Cities",
      "Marrakech & High Atlas": "Marrakech & High Atlas",
      "Sahara Desert": "Sahara Desert",
      "Atlantic South": "Atlantic South",
    },
    resetFilters: "Reset Filters",
    showingRoutes: {
      one: "Showing {count} private route",
      other: "Showing {count} private routes",
    },
  },
  fr: {
    all: "Tous",
    ariaFilter: "Filtrer les circuits privés au Maroc",
    ariaGroup: "Filtrer les circuits par région",
    ariaStatus: "Nombre de circuits correspondants",
    buildCustom: "Créer un itinéraire sur-mesure",
    days: { one: "{count} jour", other: "{count} jours" },
    defaultCta: "Voir l’itinéraire",
    defaultFootnote: "Circuit 100 % privé",
    departureLabel: "départ",
    durationLabel: "Durée",
    emptyText:
      "Aucun circuit prédéfini ne correspond à cette combinaison. Chaque itinéraire peut être conçu sur-mesure.",
    fromGuest: "dès / pers.",
    nights: { one: "{count} nuit", other: "{count} nuits" },
    regions: {
      "Mediterranean North": "Nord Méditerranéen",
      "Chefchaouen & Rif": "Chefchaouen & Rif",
      "Imperial Cities": "Villes Impériales",
      "Marrakech & High Atlas": "Marrakech & Haut Atlas",
      "Sahara Desert": "Désert du Sahara",
      "Atlantic South": "Sud Atlantique",
    },
    resetFilters: "Réinitialiser les filtres",
    showingRoutes: {
      one: "{count} circuit privé affiché",
      other: "{count} circuits privés affichés",
    },
  },
  es: {
    all: "Todos",
    ariaFilter: "Filtrar circuitos privados en Marruecos",
    ariaGroup: "Filtrar circuitos por región",
    ariaStatus: "Número de circuitos coincidentes",
    buildCustom: "Diseñar ruta a medida",
    days: { one: "{count} día", other: "{count} días" },
    defaultCta: "Ver itinerario",
    defaultFootnote: "Ruta 100 % privada",
    departureLabel: "salida",
    durationLabel: "Duración",
    emptyText:
      "Ningún circuito predefinido coincide con esa combinación. Cada ruta puede diseñarse a medida.",
    fromGuest: "desde / pers.",
    nights: { one: "{count} noche", other: "{count} noches" },
    regions: {
      "Mediterranean North": "Norte Mediterráneo",
      "Chefchaouen & Rif": "Chefchaouen y Rif",
      "Imperial Cities": "Ciudades Imperiales",
      "Marrakech & High Atlas": "Marrakech y Alto Atlas",
      "Sahara Desert": "Desierto del Sáhara",
      "Atlantic South": "Sur Atlántico",
    },
    resetFilters: "Restablecer filtros",
    showingRoutes: {
      one: "Mostrando {count} ruta privada",
      other: "Mostrando {count} rutas privadas",
    },
  },
  de: {
    all: "Alle",
    ariaFilter: "Private Marokko-Rundreisen filtern",
    ariaGroup: "Rundreisen nach Region filtern",
    ariaStatus: "Anzahl passender Privatrundreisen",
    buildCustom: "Wunschroute gestalten",
    days: { one: "{count} Tag", other: "{count} Tage" },
    defaultCta: "Route ansehen",
    defaultFootnote: "100 % private Route",
    departureLabel: "Start",
    durationLabel: "Dauer",
    emptyText:
      "Keine Standardroute entspricht genau dieser Auswahl. Jede Reise kann individuell geplant werden.",
    fromGuest: "ab / Gast",
    nights: { one: "{count} Nacht", other: "{count} Nächte" },
    regions: {
      "Mediterranean North": "Mittelmeer-Norden",
      "Chefchaouen & Rif": "Chefchaouen & Rif",
      "Imperial Cities": "Königsstädte",
      "Marrakech & High Atlas": "Marrakesch & Hoher Atlas",
      "Sahara Desert": "Sahara-Wüste",
      "Atlantic South": "Atlantik-Süden",
    },
    resetFilters: "Filter zurücksetzen",
    showingRoutes: {
      one: "{count} private Route angezeigt",
      other: "{count} private Routen angezeigt",
    },
  },
};

const ui = computed(() => FILTER_UI[props.locale]);
const resolvedCtaLabel = computed(() => props.ctaLabel || ui.value.defaultCta);
const resolvedFootnote = computed(() => props.footnote || ui.value.defaultFootnote);
const customTripHref = computed(() => localizePath("/custom-trip", props.locale));
const showDuration = computed(() => !props.basePath.endsWith("/excursions"));

const regions = [
  "All",
  "Mediterranean North",
  "Chefchaouen & Rif",
  "Imperial Cities",
  "Marrakech & High Atlas",
  "Sahara Desert",
  "Atlantic South",
] as const;

function getRegionLabel(region: (typeof regions)[number]): string {
  if (region === "All") {
    return ui.value.all;
  }
  return ui.value.regions[region] ?? region;
}

function formatDuration(daysCount: number): string {
  const daysText = formatPlural(daysCount, ui.value.days, props.locale);
  if (daysCount <= 1) {
    return daysText;
  }
  const nightsText = formatPlural(daysCount - 1, ui.value.nights, props.locale);
  return formatMessage("{days} / {nights}", { days: daysText, nights: nightsText });
}

const selectedRegion = ref<string>(props.initialFilter.region ?? "All");
const selectedDeparture = ref<string>(props.initialFilter.departure ?? "All");

const filteredTours = computed<SerializedTour[]>(() =>
  props.tours.filter((tour) => {
    const matchesRegion =
      selectedRegion.value === "All"
      || tour.region === selectedRegion.value
      || tour.regionsCovered.includes(selectedRegion.value);
    const matchesDeparture =
      selectedDeparture.value === "All" || tour.departureCity === selectedDeparture.value;
    return matchesRegion && matchesDeparture;
  }),
);

const statusText = computed(() =>
  formatPlural(filteredTours.value.length, ui.value.showingRoutes, props.locale),
);

function resetFilters() {
  selectedRegion.value = "All";
  selectedDeparture.value = "All";
}
</script>

<template>
  <div class="tour-filter_wrap">
    <search
      v-if="showControls"
      class="tour-filter_controls"
      :aria-label="ui.ariaFilter"
    >
      <div
        class="tour-filter_tabs"
        role="group"
        :aria-label="ui.ariaGroup"
      >
        <button
          v-for="region in regions"
          :key="region"
          type="button"
          :aria-pressed="selectedRegion === region"
          class="tour-filter_tab"
          :class="{ 'is-active': selectedRegion === region }"
          @click="selectedRegion = region"
        >
          {{ getRegionLabel(region) }}
        </button>
      </div>

      <output
        class="tour-filter_status text-style-small"
        :aria-label="ui.ariaStatus"
      >
        {{ statusText }}
      </output>
    </search>

    <div
      v-if="filteredTours.length === 0"
      class="tour-filter_empty"
    >
      <p class="text-style-main">
        {{ ui.emptyText }}
      </p>
      <div class="tour-filter_empty-actions">
        <button
          type="button"
          class="button_wrap"
          @click="resetFilters"
        >
          <span class="button_text text-style-trim">{{ ui.resetFilters }}</span>
          <span
            class="button_badge"
            aria-hidden="true"
          >
            <span class="button_arrows">
              <svg
                aria-hidden="true"
                class="button_arrow button_arrow-default"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M18 15V6H9M18 6L11.5 12.5M6 18L8.5 15.5" />
              </svg>
              <svg
                aria-hidden="true"
                class="button_arrow button_arrow-hover"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M14 18L20 12L14 6M20 12H9.5M4 12H6.5" />
              </svg>
            </span>
          </span>
        </button>
        <a
          :href="customTripHref"
          class="button_wrap secondary"
        >
          <span class="button_text text-style-trim">{{ ui.buildCustom }}</span>
          <span
            class="button_badge"
            aria-hidden="true"
          >
            <span class="button_arrows">
              <svg
                aria-hidden="true"
                class="button_arrow button_arrow-default"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M18 15V6H9M18 6L11.5 12.5M6 18L8.5 15.5" />
              </svg>
              <svg
                aria-hidden="true"
                class="button_arrow button_arrow-hover"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M14 18L20 12L14 6M20 12H9.5M4 12H6.5" />
              </svg>
            </span>
          </span>
        </a>
      </div>
    </div>

    <div
      v-else
      class="tour-filter_list"
    >
      <article
        v-for="tour in filteredTours"
        :key="tour.slug"
        class="tour-filter_card"
      >
        <!-- Outer Shell Header Bar -->
        <header class="tour-filter_bar-head">
          <div
            v-if="showDuration"
            class="tour-filter_bar-title"
          >
            <span class="tour-filter_region">
              {{ ui.durationLabel }}:
              <data :value="tour.durationDays">
                {{ formatDuration(tour.durationDays) }}
              </data>
            </span>
          </div>
        </header>

        <!-- Inner Framed Panel -->
        <div class="tour-filter_panel">
          <!-- 1. Edge-to-Edge Media -->
          <figure class="tour-filter_media">
            <img
              :src="tour.imageSrc"
              :alt="tour.imageAlt"
              class="tour-filter_img is-base"
              width="1200"
              height="800"
              loading="lazy"
              decoding="async"
            />
            <img
              :src="tour.imageSrc"
              alt=""
              aria-hidden="true"
              class="tour-filter_img is-reveal"
              width="1200"
              height="800"
              loading="lazy"
              decoding="async"
            />
          </figure>

          <!-- 2. Title & Description Band -->
          <hgroup class="tour-filter_body">
            <component
              :is="props.headingTag"
              class="tour-filter_heading text-style-h5"
            >
              {{ tour.shortTitle }}
            </component>
            <p class="tour-filter_summary text-style-small">{{ tour.summary }}</p>
          </hgroup>

          <!-- 3. 2-Column Hairline Metrics Strip -->
          <dl class="tour-filter_metrics has-two">
            <div class="tour-filter_metric is-accent">
              <dt class="tour-filter_metric-label">{{ ui.fromGuest }}</dt>
              <dd class="tour-filter_metric-val">
                <data :value="tour.priceEur">{{
                  formatLocalePrice(tour.priceEur, props.locale)
                }}</data>
              </dd>
            </div>
            <div class="tour-filter_metric">
              <dt class="tour-filter_metric-label">{{ ui.departureLabel }}</dt>
              <dd class="tour-filter_metric-val">{{ tour.startCityLabel }}</dd>
            </div>
          </dl>

          <!-- 4. Footer Action Band -->
          <footer class="tour-filter_actions">
            <span class="tour-filter_footnote">{{ resolvedFootnote }}</span>
            <a
              :href="`${basePath}/${tour.slug}`"
              class="button_wrap is-compact tour-filter_cta"
            >
              <span class="button_text text-style-trim">{{ resolvedCtaLabel }}</span>
              <span
                class="button_badge"
                aria-hidden="true"
              >
                <span class="button_arrows">
                  <svg
                    aria-hidden="true"
                    class="button_arrow button_arrow-default"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M18 15V6H9M18 6L11.5 12.5M6 18L8.5 15.5" />
                  </svg>
                  <svg
                    aria-hidden="true"
                    class="button_arrow button_arrow-hover"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M14 18L20 12L14 6M20 12H9.5M4 12H6.5" />
                  </svg>
                </span>
              </span>
            </a>
          </footer>
        </div>
      </article>
    </div>
  </div>
</template>

<style>
@layer components {
  .tour-filter_wrap {
    inline-size: 100%;
    min-inline-size: 0;
    align-self: stretch;
    display: flex;
    flex-direction: column;
    gap: 2.5rem;
  }

  .tour-filter_controls {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .tour-filter_tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .tour-filter_tab {
    min-height: 2.375rem;
    padding: 0.4375rem 1rem;
    border-radius: var(--radius-round);
    border: var(--border-width) solid var(--border);
    background-color: var(--background-3);
    font-family: var(--mono-family);
    font-size: 0.8125rem;
    font-weight: var(--primary-medium);
    letter-spacing: 0.01em;
    font-variant-numeric: tabular-nums;
    color: var(--text);
    transition:
      background-color var(--hover-duration) var(--ease-snappy),
      color var(--hover-duration) var(--ease-snappy),
      border-color var(--hover-duration) var(--ease-snappy),
      transform var(--hover-duration) var(--ease-snappy);

    @media (pointer: coarse) {
      min-height: 2.75rem;
    }
  }

  .tour-filter_tab:not(:disabled):active {
    transform: scale(0.96);
  }

  .tour-filter_tab.is-active {
    background-color: var(--dark-900);
    border-color: var(--dark-900);
    color: var(--light-100);
  }

  @media (hover: hover) {
    .tour-filter_tab:hover {
      background-color: var(--dark-900);
      border-color: var(--dark-900);
      color: var(--light-100);
    }
  }

  .tour-filter_status {
    color: var(--text-2);
  }

  .tour-filter_empty {
    padding: var(--card-padding);
    border-radius: var(--card-radius);
    border: var(--card-border);
    background-color: var(--background-2);
    display: flex;
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }

  .tour-filter_empty-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: center;
  }

  /* Framed Shell + Hairline Inner Panel Card Grid (4-tier grid + container-responsive card internals) */
  .tour-filter_list {
    display: grid;
    inline-size: 100%;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--site-gutter);

    @media (width >= 48rem) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    @media (width >= 64rem) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  .tour-filter_card {
    --_shell-pad: var(--card-shell-padding);
    --_radius: var(--card-radius);
    --_inner-radius: calc(var(--_radius) - var(--_shell-pad));
    --_duration: 320ms;

    container-type: inline-size;
    container-name: tour-card;
    position: relative;
    display: flex;
    flex-direction: column;
    min-width: 0;
    height: 100%;
    padding: var(--_shell-pad);
    border-radius: var(--_radius);
    background-color: var(--background);
    color: var(--text);
    border: var(--card-border);
    transition: border-color var(--hover-duration) var(--ease-snappy);

    @media (hover: hover) {
      &:hover {
        border-color: var(--card-border-hover);
      }
    }
  }

  .tour-filter_bar-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.5rem 0.75rem 0.75rem;
  }

  .tour-filter_bar-title {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    min-width: 0;
    font-size: 0.8125rem;
    line-height: 1.2;
  }

  .tour-filter_region {
    font-weight: var(--primary-semibold);
    color: var(--text);
    white-space: nowrap;
  }

  .tour-filter_slash {
    color: var(--border);
  }

  .tour-filter_style {
    color: var(--text-2);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .tour-filter_status-tag {
    flex: none;
    font-family: var(--mono-family);
    font-size: 0.75rem;
    font-weight: var(--primary-semibold);
    font-variant-numeric: tabular-nums;
    color: var(--gold);
    white-space: nowrap;
  }

  .tour-filter_panel {
    position: relative;
    display: flex;
    flex-direction: column;
    flex: 1;
    border-radius: var(--_inner-radius);
    border: var(--card-border);
    background-color: var(--background-2);
  }

  .tour-filter_media {
    position: relative;
    margin: 0;
    display: grid;
    border-radius: calc(var(--_inner-radius) - var(--border-width))
      calc(var(--_inner-radius) - var(--border-width)) 0 0;
    overflow: clip;
  }

  .tour-filter_img {
    grid-area: 1 / 1;
    width: 100%;
    aspect-ratio: var(--aspect-golden);
    object-fit: cover;
  }

  .tour-filter_img.is-base {
    filter: brightness(0.88) grayscale(0.85);
  }

  .tour-filter_img.is-reveal {
    @media (hover: hover) {
      clip-path: inset(100% 0 0 0);
      transition: clip-path var(--_duration) var(--ease-snappy);
    }
  }

  @media (hover: hover) {
    .tour-filter_card:hover .tour-filter_img.is-reveal,
    .tour-filter_card:focus-within .tour-filter_img.is-reveal {
      clip-path: inset(0 0 0 0);
    }
  }

  .tour-filter_body {
    position: relative;
    z-index: 2;
    display: flex;
    flex-direction: column;
    gap: 0.875rem;
    padding: 1.125rem;
    flex: 1;
    border-top: var(--border-width) dashed var(--border);

    @container tour-card (width >= 21rem) {
      padding: 1.375rem 1.25rem;
    }

    /* Sub-pixel-immune semicircular left & right ticket notches */
    &::before,
    &::after {
      content: "";
      position: absolute;
      top: calc(var(--border-width) * -0.5);
      width: 0.5rem;
      height: 1rem;
      background-color: var(--background);
      border: var(--card-border);
      transform: translateY(-50%);
      pointer-events: none;
    }

    &::before {
      inset-inline-start: 0;
      border-inline-start: 0;
      border-radius: 0 var(--radius-round) var(--radius-round) 0;
      box-shadow: -0.1875rem 0 0 0 var(--background);
    }

    &::after {
      inset-inline-end: 0;
      border-inline-end: 0;
      border-radius: var(--radius-round) 0 0 var(--radius-round);
      box-shadow: 0.1875rem 0 0 0 var(--background);
    }
  }

  .tour-filter_heading {
    margin: 0;
    color: var(--text);
    line-height: 1.25;
  }

  .tour-filter_summary {
    color: var(--text-2);
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    overflow: hidden;
    margin: 0;
  }

  .tour-filter_metrics {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    border-top: var(--card-border);
    margin: 0;

    &.has-two {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .tour-filter_metric {
    display: flex;
    flex-direction: column-reverse;
    gap: 0.375rem;
    padding: 0.75rem 0.625rem;
    min-width: 0;

    @container tour-card (width >= 21rem) {
      padding: 0.875rem 1rem;
    }

    & + .tour-filter_metric {
      border-inline-start: var(--card-border);
    }
  }

  .tour-filter_metric-val {
    margin: 0;
    font-family: var(--mono-family);
    font-size: 0.8125rem;
    font-weight: var(--primary-semibold);
    font-variant-numeric: tabular-nums;
    color: var(--text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;

    @container tour-card (width >= 21rem) {
      font-size: 0.9375rem;
    }

    .tour-filter_metric.is-accent & {
      color: var(--gold);
    }
  }

  .tour-filter_metric-label {
    margin: 0;
    font-size: 0.6875rem;
    font-weight: var(--primary-regular);
    color: var(--text-2);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;

    @container tour-card (width >= 21rem) {
      font-size: 0.75rem;
    }
  }

  .tour-filter_actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 0.75rem;
    padding: 0.75rem 1rem;
    border-top: var(--card-border);

    @container tour-card (width >= 21rem) {
      flex-wrap: nowrap;
      padding: 0.875rem 1.25rem;
    }
  }

  .tour-filter_footnote {
    font-size: 0.75rem;
    color: var(--text-2);
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .tour-filter_cta {
    flex: none;
    margin-inline-start: auto;

    &::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: var(--_radius);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .tour-filter_img.is-reveal {
      clip-path: none;
      transition: none;
    }
  }
}
</style>
