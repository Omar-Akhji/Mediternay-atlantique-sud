<script setup lang="ts">
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, watch } from "vue";

import { HERO_SLIDES } from "@/data/morocco.ts";
import { type Locale, localizePath } from "@/i18n/config.ts";
import type { TranslationDictionary } from "@/i18n/schema.ts";

import ButtonArrowBadge from "./ButtonArrowBadge.vue";

interface ResponsiveHeroImage {
  readonly avifSrcset: string;
  readonly src: string;
  readonly webpSrcset: string;
}

interface Props {
  bookingCopy: TranslationDictionary["bookingModal"];
  datePickerCopy: TranslationDictionary["datePicker"];
  formErrorCopy: Pick<
    TranslationDictionary["formUi"],
    "errorFallback" | "errorNetwork" | "errorTimeout"
  >;
  heroCopy: TranslationDictionary["hero"];
  images: {
    atlantic: ResponsiveHeroImage;
    marrakech: ResponsiveHeroImage;
    mediterranean: ResponsiveHeroImage;
    sahara: ResponsiveHeroImage;
  };
  locale?: Locale;
}

const props = withDefaults(defineProps<Props>(), { locale: "en" });

const AUTOPLAY_INTERVAL_MS = 4000;

const activeIndex = ref(0);
const mountedSlideIndices = ref<number[]>([0]);
const bookingOpen = ref(false);
const hasOpenedBooking = ref(false);
const bookingLoadFailed = ref(false);
const userPaused = ref(false);
const reducedMotion = ref(false);
const documentHidden = ref(false);

const contactHref = computed(() => localizePath("/contact", props.locale));

let bookingLoadAttempts = 0;

const BookingModal = defineAsyncComponent({
  loader: () => import("./BookingModal.vue"),
  onError(_error, retry, fail) {
    bookingLoadAttempts += 1;
    if (bookingLoadAttempts <= 1) {
      retry();
      return;
    }
    bookingLoadFailed.value = true;
    bookingOpen.value = false;
    hasOpenedBooking.value = false;
    fail();
  },
});

const localizedSlides = computed(() => {
  const translationsById = new Map(props.heroCopy.slides.map((item) => [item.id, item]));
  return HERO_SLIDES.map((slide) => {
    const tr = translationsById.get(slide.id);
    if (!tr) {
      throw new Error(`Missing hero slide translation for "${slide.id}".`);
    }
    return {
      ...slide,
      alt: tr.alt,
      ctaLabel: tr.ctaLabel,
      description: tr.description,
      destination: tr.destination,
      eyebrow: tr.eyebrow,
      href: localizePath(slide.href, props.locale),
      subtitle: tr.subtitle,
      titleLeft: tr.titleLeft,
      titleRight: tr.titleRight,
    };
  });
});

let autoplayTimer: ReturnType<typeof globalThis.setInterval> | null = null;
let motionQuery: MediaQueryList | null = null;

const activeSlide = computed(() => {
  const fallback = localizedSlides.value[0];
  if (!fallback) {
    throw new Error("HERO_SLIDES must contain at least one slide.");
  }
  return localizedSlides.value[activeIndex.value] ?? fallback;
});

const shouldAutoplay = computed(
  () => !userPaused.value && !reducedMotion.value && !documentHidden.value && !bookingOpen.value,
);

function toggleAutoplay() {
  userPaused.value = !userPaused.value;
}

function stopAutoplay() {
  if (autoplayTimer !== null) {
    globalThis.clearInterval(autoplayTimer);
    autoplayTimer = null;
  }
}

function ensureSlideMounted(index: number) {
  if (!mountedSlideIndices.value.includes(index)) {
    mountedSlideIndices.value = [...mountedSlideIndices.value, index];
  }
}

function advanceSlide() {
  const nextIndex = (activeIndex.value + 1) % HERO_SLIDES.length;
  ensureSlideMounted(nextIndex);
  activeIndex.value = nextIndex;
}

function restartAutoplay() {
  stopAutoplay();
  if (!shouldAutoplay.value) {
    return;
  }
  autoplayTimer = globalThis.setInterval(advanceSlide, AUTOPLAY_INTERVAL_MS);
}

function selectSlide(index: number) {
  ensureSlideMounted(index);
  activeIndex.value = index;
  restartAutoplay();
}

function nextSlide() {
  advanceSlide();
  restartAutoplay();
}

function openBooking() {
  if (bookingLoadFailed.value) {
    bookingLoadAttempts = 0;
    bookingLoadFailed.value = false;
  }
  hasOpenedBooking.value = true;
  bookingOpen.value = true;
}

function handleVisibilityChange() {
  documentHidden.value = document.visibilityState === "hidden";
}

function handleMotionChange(event: MediaQueryListEvent) {
  reducedMotion.value = event.matches;
}

watch(shouldAutoplay, () => {
  restartAutoplay();
});

onMounted(() => {
  motionQuery = globalThis.matchMedia("(prefers-reduced-motion: reduce)");
  reducedMotion.value = motionQuery.matches;
  motionQuery.addEventListener("change", handleMotionChange);

  documentHidden.value = document.visibilityState === "hidden";
  document.addEventListener("visibilitychange", handleVisibilityChange);

  restartAutoplay();
});

onBeforeUnmount(() => {
  stopAutoplay();
  motionQuery?.removeEventListener("change", handleMotionChange);
  document.removeEventListener("visibilitychange", handleVisibilityChange);
});
</script>

<template>
  <section id="home" class="travel-hero_wrap theme-dark" :aria-label="props.heroCopy.ariaSection">
    <!-- Left dark teal rail -->
    <aside class="travel-hero_rail" :aria-label="props.heroCopy.ariaControls">
      <div class="travel-hero_pager">
        <div class="travel-hero_dots" role="group" :aria-label="props.heroCopy.ariaSlides">
          <button
            v-for="(slide, idx) in localizedSlides"
            :key="slide.id"
            type="button"
            :aria-pressed="idx === activeIndex"
            :aria-label="`${slide.number}: ${slide.destination}`"
            class="travel-hero_dot"
            :class="{ 'is-active': idx === activeIndex }"
            @click="selectSlide(idx)"
          />
        </div>

        <button
          type="button"
          class="travel-hero_arrow-btn"
          :aria-label="props.heroCopy.nextSlideAria"
          @click="nextSlide"
        >
          <svg viewBox="0 0 24 116" aria-hidden="true">
            <line x1="12" y1="0" x2="12" y2="110" />
            <polyline points="4,101 12,111 20,101" />
          </svg>
        </button>

        <button
          type="button"
          class="travel-hero_pause-btn"
          :aria-pressed="userPaused"
          :aria-label="userPaused ? props.heroCopy.playLabel : props.heroCopy.pauseLabel"
          @click="toggleAutoplay"
        >
          <svg
            v-if="userPaused"
            aria-hidden="true"
            class="solar solar-play-broken"
            fill="none"
            height="24"
            stroke-width="1.5"
            viewBox="0 0 24 24"
            width="24"
          >
            <path
              d="M3 12V18.9671C3 21.2763 5.53435 22.736 7.59662 21.6145L10.7996 19.8727M3 8V5.0329C3 2.72368 5.53435 1.26402 7.59661 2.38548L20.4086 9.35258C22.5305 10.5065 22.5305 13.4935 20.4086 14.6474L14.0026 18.131"
              stroke="currentColor"
              stroke-linecap="round"
            />
          </svg>
          <svg
            v-else
            aria-hidden="true"
            class="solar solar-pause-broken"
            fill="none"
            height="24"
            stroke-width="1.5"
            viewBox="0 0 24 24"
            width="24"
          >
            <path
              d="M2 18C2 19.8856 2 20.8284 2.58579 21.4142C3.17157 22 4.11438 22 6 22C7.88562 22 8.82843 22 9.41421 21.4142C10 20.8284 10 19.8856 10 18V6C10 4.11438 10 3.17157 9.41421 2.58579C8.82843 2 7.88562 2 6 2C4.11438 2 3.17157 2 2.58579 2.58579C2 3.17157 2 4.11438 2 6V14"
              stroke="currentColor"
              stroke-linecap="round"
            />
            <path
              d="M22 6C22 4.11438 22 3.17157 21.4142 2.58579C20.8284 2 19.8856 2 18 2C16.1144 2 15.1716 2 14.5858 2.58579C14 3.17157 14 4.11438 14 6V18C14 19.8856 14 20.8284 14.5858 21.4142C15.1716 22 16.1144 22 18 22C19.8856 22 20.8284 22 21.4142 21.4142C22 20.8284 22 19.8856 22 18V10"
              stroke="currentColor"
              stroke-linecap="round"
            />
          </svg>
        </button>

        <span class="travel-hero_counter" aria-live="polite">
          {{ activeSlide.number }}
        </span>
      </div>
    </aside>

    <!-- Top floating header pill (single source of truth in Nav.astro) -->
    <slot name="header" />

    <!-- Main hero canvas -->
    <div class="travel-hero_stage">
      <template v-for="(slide, idx) in localizedSlides" :key="slide.id">
        <picture
          v-if="idx === activeIndex || mountedSlideIndices.includes(idx)"
          class="travel-hero_picture"
        >
          <source type="image/avif" :srcset="props.images[slide.imageKey].avifSrcset" sizes="100vw" />
          <source type="image/webp" :srcset="props.images[slide.imageKey].webpSrcset" sizes="100vw" />
          <img
            :src="props.images[slide.imageKey].src"
            :alt="slide.alt"
            :aria-hidden="idx !== activeIndex"
            class="travel-hero_bg"
            :class="{ 'is-active': idx === activeIndex }"
            width="1600"
            height="900"
            :loading="idx === 0 ? 'eager' : 'lazy'"
            :fetchpriority="idx === 0 ? 'high' : undefined"
            :decoding="idx === 0 ? 'sync' : 'async'"
          />
        </picture>
      </template>
      <!-- Full-canvas translucent frosted glass over hero photo -->
      <div class="travel-hero_blur-pane" aria-hidden="true" />
      <svg class="travel-hero_texture-defs" aria-hidden="true" focusable="false">
        <defs>
          <filter id="world-chalk-texture" x="-5%" y="-10%" width="110%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.68"
              numOctaves="3"
              seed="7"
              result="noise"
            />
            <feColorMatrix
              in="noise"
              type="matrix"
              values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -1.6 1.62"
              result="grain"
            />
            <feComposite in="SourceGraphic" in2="grain" operator="in" />
          </filter>
        </defs>
      </svg>

      <!-- Hero Typography & Content -->
      <div :key="activeSlide.id" class="travel-hero_content">
        <div class="travel-hero_headline-group">
          <p class="travel-hero_title">
            <span class="travel-hero_title-word hero-anim_title-left">
              <span class="travel-hero_title-textured">{{ activeSlide.titleLeft }}</span>
            </span>
            <span class="travel-hero_title-word hero-anim_title-right">
              <span class="travel-hero_title-textured">{{ activeSlide.titleRight }}</span>
            </span>
          </p>
          <div class="travel-hero_lead">
            <p class="travel-hero_subtitle hero-anim_subtitle">{{ activeSlide.subtitle }}</p>
            <p class="travel-hero_desc hero-anim_desc">{{ activeSlide.description }}</p>
          </div>
        </div>

        <button
          type="button"
          class="button_wrap travel-hero_cta hero-anim_cta"
          @click="openBooking"
        >
          <span class="button_text text-style-trim">{{ activeSlide.ctaLabel }}</span>
          <ButtonArrowBadge />
        </button>
        <p v-if="bookingLoadFailed" role="alert" class="travel-hero_desc">
          {{ props.heroCopy.bookingLoadError }}
          <a :href="contactHref">{{ props.heroCopy.bookingLoadFallbackLink }}</a>
        </p>
      </div>
    </div>

    <BookingModal
      v-if="hasOpenedBooking"
      :copy="props.bookingCopy"
      :date-picker-copy="props.datePickerCopy"
      :error-copy="props.formErrorCopy"
      :open="bookingOpen"
      :locale="props.locale"
      :initial-destination="activeSlide.destination"
      @close="bookingOpen = false"
    />
  </section>
</template>

<style>
@layer components {
  .travel-hero_wrap {
    position: relative;
    display: grid;
    grid-template-columns: var(--rail-width) minmax(0, 1fr);
    grid-template-rows: 1fr;
    min-height: 100svh;
    background-color: var(--dark-900);
    color: var(--light-100);
    overflow: clip;

    @media (width < 48rem) {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: auto 1fr auto;
      min-height: auto;
    }
  }

  /* Left teal rail (desktop/tablet) -> bottom horizontal control bar (mobile) */
  .travel-hero_rail {
    grid-column: 1;
    grid-row: 1;
    position: relative;
    z-index: 30;
    background-color: var(--dark-900);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding-block: clamp(1.5rem, calc(1rem + 2svh), 2.5rem);
    border-inline-end: var(--border-width) solid
      color-mix(in sRGB, var(--light-100) 8%, transparent);

    @media (width < 48rem) {
      grid-column: 1;
      grid-row: 3;
      flex-direction: row;
      justify-content: space-between;
      min-block-size: 3.5rem;
      padding: var(--space-2) var(--site-margin);
      border-inline-end: none;
      border-block-start: var(--border-width) solid
        color-mix(in sRGB, var(--light-100) 10%, transparent);
    }
  }

  .travel-hero_pager {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.125rem;
    margin-block: auto;

    @media (width < 48rem) {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
      inline-size: 100%;
      margin-block: 0;
      gap: 0.5rem;
    }
  }

  .travel-hero_dots {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.125rem;

    @media (width < 48rem) {
      flex-direction: row;
      gap: 0.125rem;
    }
  }

  .travel-hero_dot {
    width: 2.75rem;
    height: 2.75rem;
    display: grid;
    place-items: center;
    border-radius: var(--radius-round);
    background-color: transparent;
  }

  .travel-hero_dot::after {
    content: "";
    width: 0.5625rem;
    height: 0.5625rem;
    border-radius: var(--radius-round);
    border: 0.0938rem solid var(--sahara-400);
    background-color: transparent;
    transition:
      transform var(--hover-duration) var(--hover-ease),
      background-color var(--hover-duration) var(--hover-ease),
      border-color var(--hover-duration) var(--hover-ease);
  }

  @media (hover: hover) {
    .travel-hero_dot:hover::after {
      border-color: var(--light-100);
    }
  }

  .travel-hero_dot.is-active::after {
    width: 0.875rem;
    height: 0.875rem;
    background-color: var(--sahara-400);
    border-color: var(--sahara-400);
  }

  .travel-hero_arrow-btn {
    color: var(--sahara-400);
    min-width: 2.75rem;
    display: grid;
    place-items: center;
    transition:
      color var(--hover-duration) var(--hover-ease),
      transform var(--hover-duration) var(--hover-ease);

    @media (width < 48rem) {
      display: none;
    }
  }

  @media (hover: hover) {
    .travel-hero_arrow-btn:hover {
      color: var(--light-100);
      transform: translateY(0.25rem);
    }
  }

  .travel-hero_arrow-btn svg {
    width: 1.25rem;
    height: clamp(4.5rem, calc(3rem + 6svh), 7.25rem);
    stroke: currentColor;
    stroke-width: 1.5;
    fill: none;
  }

  .travel-hero_pause-btn {
    width: 2.75rem;
    height: 2.75rem;
    border-radius: var(--radius-round);
    display: grid;
    place-items: center;
    color: var(--sahara-400);
    border: var(--border-width) solid color-mix(in sRGB, var(--sahara-400) 40%, transparent);
    transition:
      color var(--hover-duration) var(--hover-ease),
      border-color var(--hover-duration) var(--hover-ease),
      background-color var(--hover-duration) var(--hover-ease);

    @media (width < 48rem) {
      margin-inline-start: auto;
    }
  }

  @media (hover: hover) {
    .travel-hero_pause-btn:hover {
      color: var(--light-100);
      border-color: var(--light-100);
      background-color: color-mix(in sRGB, var(--light-100) 10%, transparent);
    }
  }

  .travel-hero_pause-btn svg {
    width: 0.9375rem;
    height: 0.9375rem;
  }

  .travel-hero_counter {
    font-size: clamp(1rem, calc(0.9rem + 0.5vw), 1.5rem);
    font-weight: var(--primary-semibold);
    letter-spacing: 0.02em;
    font-variant-numeric: tabular-nums;
    color: var(--sahara-400);
  }

  /* Main Hero Stage */
  .travel-hero_stage {
    grid-column: 2;
    grid-row: 1;
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: 100svh;
    isolation: isolate;
    overflow: clip;

    @media (width < 48rem) {
      grid-column: 1;
      grid-row: 2;
      min-height: clamp(18rem, 48svh, 29rem);
    }
  }

  .travel-hero_picture {
    display: contents;
  }

  .travel-hero_bg {
    position: absolute;
    inset: 0;
    z-index: -2;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    opacity: 0;
    visibility: hidden;
    transform: scale(1.04);
    pointer-events: none;
    transition:
      opacity 900ms var(--ease-out-expo),
      transform 4.2s ease-out,
      visibility 0s linear 900ms;
  }

  .travel-hero_bg.is-active {
    opacity: 1;
    visibility: visible;
    transform: scale(1);
    transition:
      opacity 900ms var(--ease-out-expo),
      transform 4.2s ease-out,
      visibility 0s linear 0s;
  }

  @media (prefers-reduced-motion: reduce) {
    .travel-hero_bg {
      transform: none;
      transition:
        opacity 250ms ease,
        visibility 0s linear 250ms;
    }

    .travel-hero_bg.is-active {
      transform: none;
      transition:
        opacity 250ms ease,
        visibility 0s linear 0s;
    }
  }

  /* Full-bleed translucent frosted glass over hero photography */
  .travel-hero_blur-pane {
    position: absolute;
    inset: 0;
    z-index: -1;
    backdrop-filter: blur(0.375rem) saturate(1.12);
    background: linear-gradient(
      180deg,
      color-mix(in oklch, var(--shadow-color) 8%, transparent) 0%,
      color-mix(in oklch, var(--shadow-color) 20%, transparent) 54%,
      color-mix(in oklch, var(--shadow-color) 36%, transparent) 100%
    );
    pointer-events: none;

    @media (width < 48rem) {
      backdrop-filter: blur(0.3125rem) saturate(1.1);
    }
  }

  /* Top floating header pill: visuals come from the shared .nav_pill rules in Nav.astro */
  .nav_pill.travel-hero_header {
    grid-column: 2;
    grid-row: 1;
    position: relative;
    z-index: 40;
    place-self: start center;
    margin-block-start: clamp(0.75rem, calc(0.5rem + 0.8vw), 1.25rem);

    @media (width < 48rem) {
      grid-column: 1;
      grid-row: 1;
      place-self: center stretch;
      inline-size: auto;
      max-inline-size: calc(100% - var(--site-margin) * 2);
      justify-content: space-between;
      margin-block: var(--space-2);
      margin-inline: var(--site-margin);
    }
  }

  /* Hero Typography & Content */
  .travel-hero_content {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    width: 100%;
    max-width: var(--max-width-main);
    margin-inline: auto;
    padding-inline: var(--site-margin);
    padding-block: clamp(1.25rem, calc(0.85rem + 2.2svh), 3.75rem);
    gap: clamp(1rem, calc(0.75rem + 1svh), 1.375rem);
    text-shadow: 0 0.125rem 1.25rem color-mix(in oklch, var(--dark-950) 42%, transparent);

    @media (width >= 48rem) {
      padding-inline: clamp(1.5rem, calc(0.75rem + 4.5vw), 5.5rem);
      padding-block-start: clamp(5.5rem, calc(4.5rem + 2.8svh), 7.5rem);
    }
  }

  .travel-hero_headline-group {
    display: flex;
    flex-direction: column;
    gap: 0.875rem;
  }

  .travel-hero_title {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.08em 0.28em;
    inline-size: 100%;
    font-size: clamp(2rem, calc(1rem + 5vw), 6rem);
    font-weight: var(--primary-bold);
    line-height: 1;
    letter-spacing: 0.02em;
    text-transform: uppercase;
    overflow-wrap: break-word;
    text-box: normal;
  }

  .travel-hero_texture-defs {
    position: absolute;
    inline-size: 0;
    block-size: 0;
    pointer-events: none;
  }

  .travel-hero_title-word {
    display: inline-block;
    color: var(--light-100);
  }

  .travel-hero_title-textured {
    display: inline-block;
    color: var(--light-100);
    filter: url("#world-chalk-texture");
  }

  .travel-hero_lead {
    margin-block-start: calc(clamp(1.75rem, calc(1rem + 2.6svh), 3.5rem) - 0.875rem);
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
    border-inline-start: 0.125rem solid var(--gold);
    padding-inline-start: var(--space-4);
    padding-block: 0.25rem;
  }

  .travel-hero_subtitle {
    max-width: 34rem;
    font-size: clamp(1.0625rem, calc(0.85rem + 0.9vw), 1.75rem);
    font-weight: var(--primary-medium);
    letter-spacing: var(--letter-spacing-normal);
    color: var(--light-100);
    line-height: 1.2;
  }

  .travel-hero_desc {
    font-size: clamp(0.875rem, calc(0.825rem + 0.15vw), 0.9375rem);
    line-height: 1.65;
    color: color-mix(in sRGB, var(--light-100) 92%, transparent);
    max-width: 46ch;
  }

  .travel-hero_cta {
    margin-block-start: 0;
    align-self: flex-start;
    text-shadow: none;
  }
}
</style>
