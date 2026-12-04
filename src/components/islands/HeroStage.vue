<script setup lang="ts">
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { buildWhatsAppUrl, BUSINESS_INFO, SITE_NAME } from "@/consts.ts";
import { HERO_SLIDES } from "@/data/morocco.ts";
import { getTranslations, localizePath, type Locale } from "@/i18n/index.ts";

interface ResponsiveHeroImage {
  readonly avifSrcset: string;
  readonly src: string;
  readonly webpSrcset: string;
}

interface Props {
  images: {
    atlantic: ResponsiveHeroImage;
    marrakech: ResponsiveHeroImage;
    mediterranean: ResponsiveHeroImage;
    sahara: ResponsiveHeroImage;
  };
  locale?: Locale;
  logoSrc?: string;
}

const props = withDefaults(defineProps<Props>(), { locale: "en", logoSrc: "" });

const BookingModal = defineAsyncComponent(async () => await import("./BookingModal.vue"));

const t = computed(() => getTranslations(props.locale));
const localizedSlides = computed(() =>
  HERO_SLIDES.map((slide, idx) => {
    const tr = t.value.hero.slides[idx];
    return {
      ...slide,
      alt: tr?.alt ?? slide.alt,
      ctaLabel: tr?.ctaLabel ?? slide.ctaLabel,
      description: tr?.description ?? slide.description,
      destination: tr?.destination ?? slide.destination,
      eyebrow: tr?.eyebrow ?? slide.eyebrow,
      href: localizePath(slide.href, props.locale),
      subtitle: tr?.subtitle ?? slide.subtitle,
      titleLeft: tr?.titleLeft ?? slide.titleLeft,
      titleRight: tr?.titleRight ?? slide.titleRight,
    };
  }),
);

const AUTOPLAY_INTERVAL_MS = 4000;

const activeIndex = ref(0);
const bookingOpen = ref(false);
const hasOpenedBooking = ref(false);
const userPaused = ref(false);
const reducedMotion = ref(false);
const documentHidden = ref(false);

let autoplayTimer: ReturnType<typeof setInterval> | null = null;
let motionQuery: MediaQueryList | null = null;

const activeSlide = computed(() => {
  const fallback = localizedSlides.value[0];
  if (!fallback) {
    throw new Error("HERO_SLIDES must contain at least one slide.");
  }
  return localizedSlides.value[activeIndex.value] ?? fallback;
});

const whatsappHref = computed(() => buildWhatsAppUrl(t.value.whatsapp.defaultMessage));

const shouldAutoplay = computed(
  () => !userPaused.value && !reducedMotion.value && !documentHidden.value && !bookingOpen.value,
);

function toggleAutoplay() {
  userPaused.value = !userPaused.value;
}

function stopAutoplay() {
  if (autoplayTimer !== null) {
    clearInterval(autoplayTimer);
    autoplayTimer = null;
  }
}

function advanceSlide() {
  activeIndex.value = (activeIndex.value + 1) % HERO_SLIDES.length;
}

function restartAutoplay() {
  stopAutoplay();
  if (!shouldAutoplay.value) {
    return;
  }
  autoplayTimer = setInterval(advanceSlide, AUTOPLAY_INTERVAL_MS);
}

function selectSlide(index: number) {
  activeIndex.value = index;
  restartAutoplay();
}

function nextSlide() {
  advanceSlide();
  restartAutoplay();
}

function openBooking() {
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

const homeHref = computed(() => localizePath("/", props.locale));

const topNavLinks = computed(() => [
  { label: t.value.nav.tours, href: localizePath("/tours", props.locale) },
  { label: t.value.nav.destinations, href: localizePath("/destinations", props.locale) },
  { label: t.value.nav.excursions, href: localizePath("/excursions", props.locale) },
  { label: t.value.nav.contact, href: localizePath("/contact", props.locale) },
]);
</script>

<template>
  <section
    id="home"
    class="travel-hero_wrap theme-dark"
    :aria-label="t.hero.ariaSection"
  >
    <!-- Left dark teal rail -->
    <aside
      class="travel-hero_rail"
      :aria-label="t.hero.ariaControls"
    >
      <div class="travel-hero_pager">
        <div
          class="travel-hero_dots"
          role="group"
          :aria-label="t.hero.ariaSlides"
        >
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
          :aria-label="t.hero.nextSlideAria"
          @click="nextSlide"
        >
          <svg
            viewBox="0 0 24 116"
            aria-hidden="true"
          >
            <line
              x1="12"
              y1="0"
              x2="12"
              y2="110"
            />
            <polyline points="4,101 12,111 20,101" />
          </svg>
        </button>

        <button
          type="button"
          class="travel-hero_pause-btn"
          :aria-pressed="userPaused"
          :aria-label="userPaused ? t.hero.playLabel : t.hero.pauseLabel"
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

        <span
          class="travel-hero_counter"
          aria-live="polite"
        >
          {{ activeSlide.number }}
        </span>
      </div>
    </aside>

    <!-- Top floating white header pill -->
    <header class="nav_pill travel-hero_header hero-anim_pill">
      <a
        :href="homeHref"
        class="nav_logo"
        :aria-label="SITE_NAME"
      >
        <slot name="logo">
          <img
            v-if="logoSrc"
            :src="logoSrc"
            :alt="SITE_NAME"
            class="travel-hero_logo"
            width="48"
            height="48"
          />
        </slot>
      </a>
      <span
        class="nav_divider"
        aria-hidden="true"
      />
      <nav
        class="nav_menu"
        :aria-label="t.nav.ariaMain"
        data-nav-menu
      >
        <span
          class="nav_indicator"
          aria-hidden="true"
          data-nav-indicator
        />
        <ul
          class="nav_links"
          role="list"
        >
          <li
            v-for="link in topNavLinks"
            :key="link.href"
          >
            <a
              :href="link.href"
              class="nav_link"
            >
              {{ link.label }}
            </a>
          </li>
        </ul>
      </nav>
      <slot name="lang-switcher" />
    </header>

    <!-- Main hero canvas -->
    <div class="travel-hero_stage">
      <picture
        v-for="(slide, idx) in localizedSlides"
        :key="slide.id"
        class="travel-hero_picture"
      >
        <source
          type="image/avif"
          :srcset="props.images[slide.imageKey].avifSrcset"
          sizes="100vw"
        />
        <source
          type="image/webp"
          :srcset="props.images[slide.imageKey].webpSrcset"
          sizes="100vw"
        />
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
      <!-- Signature 6388967.psd 50% frosted-blur left canvas over photo -->
      <div
        class="travel-hero_blur-pane"
        aria-hidden="true"
      />

      <!-- Staggered Hero Typography & Content -->
      <div
        :key="activeSlide.id"
        class="travel-hero_content"
      >
        <div class="travel-hero_headline-group">
          <p class="travel-hero_title">
            <span class="travel-hero_title-left hero-anim_title-left">
              <svg
                class="travel-hero_texture-defs"
                aria-hidden="true"
                focusable="false"
              >
                <defs>
                  <filter
                    id="world-chalk-texture"
                    x="-5%"
                    y="-5%"
                    width="110%"
                    height="110%"
                  >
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
                    <feComposite
                      in="SourceGraphic"
                      in2="grain"
                      operator="in"
                    />
                  </filter>
                </defs>
              </svg>
              <span class="travel-hero_title-textured">{{ activeSlide.titleLeft }}</span>
            </span>
            <span class="travel-hero_title-right hero-anim_title-right">
              <span class="travel-hero_title-solid">
                {{ activeSlide.titleRight }}
              </span>
            </span>
          </p>
          <p class="travel-hero_subtitle hero-anim_subtitle">{{ activeSlide.subtitle }}</p>
          <p class="travel-hero_desc hero-anim_desc">{{ activeSlide.description }}</p>
        </div>

        <button
          type="button"
          class="button_wrap travel-hero_cta hero-anim_cta"
          @click="openBooking"
        >
          <span class="button_text text-style-trim">{{ activeSlide.ctaLabel }}</span>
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
                focusable="false"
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
                focusable="false"
              >
                <path d="M14 18L20 12L14 6M20 12H9.5M4 12H6.5" />
              </svg>
            </span>
          </span>
        </button>
      </div>

      <div
        class="travel-hero_social"
        aria-label="Direct contact channels"
      >
        <a
          :href="whatsappHref"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          class="travel-hero_social-link"
        >
          <svg
            viewBox="0 0 640 640"
            aria-hidden="true"
          >
            <path
              fill="currentColor"
              d="M476.9 161.1C435 119.1 379.2 96 319.9 96C197.5 96 97.9 195.6 97.9 318C97.9 357.1 108.1 395.3 127.5 429L96 544L213.7 513.1C246.1 530.8 282.6 540.1 319.8 540.1L319.9 540.1C442.2 540.1 544 440.5 544 318.1C544 258.8 518.8 203.1 476.9 161.1zM319.9 502.7C286.7 502.7 254.2 493.8 225.9 477L219.2 473L149.4 491.3L168 423.2L163.6 416.2C145.1 386.8 135.4 352.9 135.4 318C135.4 216.3 218.2 133.5 320 133.5C369.3 133.5 415.6 152.7 450.4 187.6C485.2 222.5 506.6 268.8 506.5 318.1C506.5 419.9 421.6 502.7 319.9 502.7zM421.1 364.5C415.6 361.7 388.3 348.3 383.2 346.5C378.1 344.6 374.4 343.7 370.7 349.3C367 354.9 356.4 367.3 353.1 371.1C349.9 374.8 346.6 375.3 341.1 372.5C308.5 356.2 287.1 343.4 265.6 306.5C259.9 296.7 271.3 297.4 281.9 276.2C283.7 272.5 282.8 269.3 281.4 266.5C280 263.7 268.9 236.4 264.3 225.3C259.8 214.5 255.2 216 251.8 215.8C248.6 215.6 244.9 215.6 241.2 215.6C237.5 215.6 231.5 217 226.4 222.5C221.3 228.1 207 241.5 207 268.8C207 296.1 226.9 322.5 229.6 326.2C232.4 329.9 268.7 385.9 324.4 410C359.6 425.2 373.4 426.5 391 423.9C401.7 422.3 423.8 410.5 428.4 397.5C433 384.5 433 373.4 431.6 371.1C430.3 368.6 426.6 367.2 421.1 364.5z"
            />
          </svg>
        </a>
        <a
          :href="`mailto:${BUSINESS_INFO.email}`"
          aria-label="Email Marrakech desk"
          class="travel-hero_social-link"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke-width="1.5"
            aria-hidden="true"
            class="solar solar-letter-broken"
          >
            <path
              d="M22 12C22 15.7712 22 17.6569 20.8284 18.8284C19.6569 20 17.7712 20 14 20H10C6.22876 20 4.34315 20 3.17157 18.8284C2 17.6569 2 15.7712 2 12C2 8.22876 2 6.34315 3.17157 5.17157C4.34315 4 6.22876 4 10 4H14C17.7712 4 19.6569 4 20.8284 5.17157C21.4816 5.82475 21.7706 6.69989 21.8985 8"
              stroke-linecap="round"
              stroke="currentColor"
            />
            <path
              d="M18 8L15.8411 9.79908C14.0045 11.3296 13.0861 12.0949 12 12.0949C11.3507 12.0949 10.7614 11.8214 10 11.2744M7.8 9.5L6.9 8.75L6 8"
              stroke-linecap="round"
              stroke="currentColor"
            />
          </svg>
        </a>
        <a
          :href="BUSINESS_INFO.phoneHref"
          aria-label="Call Marrakech desk"
          class="travel-hero_social-link"
        >
          <svg
            aria-hidden="true"
            class="solar solar-smartphone-2-broken"
            fill="none"
            height="24"
            stroke-width="1.5"
            viewBox="0 0 24 24"
            width="24"
          >
            <path
              d="M20 14C20 17.7712 20 19.6569 18.8284 20.8284C17.6569 22 15.7712 22 12 22C8.22876 22 6.34315 22 5.17157 20.8284C4 19.6569 4 17.7712 4 14V10C4 6.22876 4 4.34315 5.17157 3.17157C6.34315 2 8.22876 2 12 2C15.7712 2 17.6569 2 18.8284 3.17157C20 4.34315 20 6.22876 20 10"
              stroke="currentColor"
              stroke-linecap="round"
            />
            <path
              d="M15 5H9"
              stroke="currentColor"
              stroke-linecap="round"
            />
            <circle
              cx="12"
              cy="17"
              r="2"
              stroke="currentColor"
              stroke-linecap="round"
            />
          </svg>
        </a>
        <a
          :href="`${localizePath('/contact', props.locale)}#custom-trip-planner`"
          :aria-label="t.footer.planCustomTrip"
          class="travel-hero_social-link"
        >
          <svg
            aria-hidden="true"
            class="solar solar-compass-broken"
            fill="none"
            height="24"
            stroke-width="1.5"
            viewBox="0 0 24 24"
            width="24"
          >
            <path
              d="M13.024 14.5601C13.5166 14.363 13.763 14.2645 13.9562 14.095C14.0055 14.0518 14.0518 14.0055 14.095 13.9562C14.2645 13.763 14.363 13.5166 14.5601 13.024C15.484 10.7142 15.946 9.5593 15.4977 8.89964C15.3914 8.74324 15.2565 8.60834 15.1001 8.50206C14.4405 8.0538 13.2856 8.51575 10.9758 9.43966C10.4831 9.63673 10.2368 9.73527 10.0435 9.90474C9.99429 9.94792 9.94792 9.99429 9.90474 10.0435C9.73527 10.2368 9.63673 10.4831 9.43967 10.9758C8.51575 13.2856 8.0538 14.4405 8.50206 15.1001C8.60834 15.2565 8.74324 15.3914 8.89964 15.4977C9.5593 15.946 10.7142 15.484 13.024 14.5601Z"
              stroke="currentColor"
              stroke-linecap="round"
            />
            <path
              d="M7 3.33782C8.47087 2.48697 10.1786 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 10.1786 2.48697 8.47087 3.33782 7"
              stroke="currentColor"
              stroke-linecap="round"
            />
          </svg>
        </a>
      </div>
    </div>

    <BookingModal
      v-if="hasOpenedBooking"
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
      grid-template-rows: auto 1fr;
      min-height: auto;
    }
  }

  /* Left teal rail */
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
      grid-row: 1;
      flex-direction: row;
      justify-content: flex-end;
      min-block-size: 4.25rem;
      padding: var(--space-3) var(--site-margin);
      border-inline-end: none;
      border-block-end: var(--border-width) solid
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
      margin-block: 0;
      gap: 0.375rem;
    }

    @media (24rem <= width < 48rem) {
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
      gap: 0;
    }
  }

  .travel-hero_dot {
    width: 2.75rem;
    height: 2.75rem;
    display: grid;
    place-items: center;
    border-radius: var(--radius-round);
    background-color: transparent;

    @media (width < 48rem) {
      inline-size: 1.5rem;
      block-size: 2.5rem;
    }

    @media (24rem <= width < 48rem) {
      inline-size: 1.75rem;
    }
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
      inline-size: 2rem;
      block-size: 2rem;
    }

    @media (24rem <= width < 48rem) {
      inline-size: 2.25rem;
      block-size: 2.25rem;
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

    @media (width < 48rem) {
      inline-size: 0.75rem;
      block-size: 0.75rem;
    }
  }

  .travel-hero_counter {
    font-size: clamp(1.125rem, calc(0.95rem + 0.5vw), 1.5rem);
    font-weight: var(--primary-semibold);
    letter-spacing: 0.02em;
    font-variant-numeric: tabular-nums;
    color: var(--sahara-400);

    @media (width < 24rem) {
      display: none;
    }

    @media (24rem <= width < 48rem) {
      font-size: 0.9375rem;
    }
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

    @media (width < 48rem) {
      grid-column: 1;
      grid-row: 2;
      min-height: min(44rem, 86svh);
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
    transform: scale(1.04);
    pointer-events: none;
    transition:
      opacity 900ms var(--ease-out-expo),
      transform 4.2s ease-out;
  }

  .travel-hero_bg.is-active {
    opacity: 1;
    transform: scale(1);
  }

  @media (prefers-reduced-motion: reduce) {
    .travel-hero_bg {
      transform: none;
      transition: opacity 250ms ease;
    }

    .travel-hero_bg.is-active {
      transform: none;
    }
  }

  /* Signature split frosted-blur left half: Full scrim on Mobile, 62% on Tablet, 50% on Laptop & Desktop */
  .travel-hero_blur-pane {
    position: absolute;
    inset: 0 50% 0 0;
    z-index: -1;
    backdrop-filter: blur(2.25rem) saturate(1.08);
    background: linear-gradient(
      180deg,
      color-mix(in oklch, var(--dark-900) 16%, transparent) 0%,
      color-mix(in oklch, var(--dark-900) 56%, transparent) 54%,
      color-mix(in oklch, var(--dark-950) 86%, transparent) 100%
    );
    pointer-events: none;

    @media (48rem <= width < 64rem) {
      inset: 0 38% 0 0;
    }

    @media (width < 48rem) {
      inset: 0;
      backdrop-filter: blur(1.25rem);
      background: linear-gradient(
        180deg,
        color-mix(in oklch, var(--dark-900) 36%, transparent) 0%,
        color-mix(in oklch, var(--dark-950) 78%, transparent) 100%
      );
    }
  }

  /* Top floating header pill: visuals come from the shared .nav_pill rules in Nav.astro */
  .travel-hero_header {
    grid-column: 2;
    grid-row: 1;
    position: relative;
    z-index: 40;
    place-self: start center;
    margin-block-start: clamp(0.75rem, calc(0.5rem + 0.8vw), 1.25rem);

    @media (width < 48rem) {
      grid-column: 1;
      grid-row: 1;
      place-self: center start;
      margin-block: 0;
      margin-inline-start: var(--site-margin);
    }
  }

  .travel-hero_logo {
    width: 100%;
    height: auto;
    object-fit: contain;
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
    padding-block: clamp(2rem, calc(1.25rem + 2.8svh), 3.75rem);
    gap: 1.375rem;
    text-shadow: 0 0.125rem 1rem color-mix(in oklch, var(--dark-950) 28%, transparent);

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
    display: grid;
    grid-template-columns: max-content minmax(0, 1fr);
    width: 100%;
    font-size: clamp(2.125rem, calc(1.25rem + 6.2vw), 7.5rem);
    font-weight: var(--primary-bold);
    line-height: 0.96;
    letter-spacing: 0.02em;
    text-transform: uppercase;
    overflow-wrap: break-word;
    text-box: normal;

    @media (width < 48rem) {
      grid-template-columns: 1fr;
    }
  }

  .travel-hero_texture-defs {
    position: absolute;
    width: 0;
    height: 0;
    pointer-events: none;
  }

  .travel-hero_title-left {
    grid-column: 1;
    grid-row: 1;
    display: block;
    color: var(--light-100);
  }

  .travel-hero_title-right {
    grid-column: 2;
    grid-row: 2;
    display: block;
    margin-block-start: clamp(0.25rem, calc(0.15rem + 0.6vw), 0.75rem);

    @media (width < 48rem) {
      grid-column: 1;
    }
  }

  .travel-hero_title-solid {
    display: inline-block;
    color: var(--light-100);
  }

  .travel-hero_title-textured {
    display: inline-block;
    color: var(--light-100);
    filter: url("#world-chalk-texture");
  }

  .travel-hero_subtitle {
    margin-block-start: calc(clamp(1.75rem, calc(1rem + 2.6svh), 3.5rem) - 0.875rem);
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
    color: color-mix(in sRGB, var(--light-100) 84%, transparent);
    max-width: 46ch;
  }

  .travel-hero_cta {
    margin-block-start: 0;
    align-self: flex-start;
    text-shadow: none;
  }

  .travel-hero_social {
    align-self: center;
    width: min(86%, 22.5rem);
    background-color: color-mix(in sRGB, var(--light-100) 92%, transparent);
    border-radius: 0.75rem 0.75rem 0 0;
    padding: 0.375rem clamp(1rem, calc(0.75rem + 1.4vw), 2rem);
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: var(--dark-900);
  }

  .travel-hero_social-link {
    width: 2.75rem;
    height: 2.75rem;
    display: grid;
    place-items: center;
    border-radius: var(--radius-round);
    color: var(--dark-900);
    transition:
      transform var(--hover-duration) var(--hover-ease),
      color var(--hover-duration) var(--hover-ease);
  }

  @media (hover: hover) {
    .travel-hero_social-link:hover {
      color: var(--dark-900);
      transform: translateY(-0.125rem);
    }
  }

  .travel-hero_social-link svg {
    width: 1.1875rem;
    height: 1.1875rem;
  }
}
</style>
