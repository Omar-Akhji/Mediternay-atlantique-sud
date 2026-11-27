<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { buildWhatsAppUrl, BUSINESS_INFO, SITE_NAME } from "@/consts.ts";
import { HERO_SLIDES } from "@/data/morocco.ts";
import BookingModal from "./BookingModal.vue";

interface Props {
  images: { sahara: string; mediterranean: string; marrakech: string; atlantic: string };
  logoSrc: string;
}

const props = defineProps<Props>();

const AUTOPLAY_INTERVAL_MS = 4000;

const activeIndex = ref(0);
const bookingOpen = ref(false);
const userPaused = ref(false);
const reducedMotion = ref(false);
const documentHidden = ref(false);

let autoplayTimer: ReturnType<typeof setInterval> | null = null;
let motionQuery: MediaQueryList | null = null;

const activeSlide = computed(() => HERO_SLIDES[activeIndex.value] ?? HERO_SLIDES[0]!);

const whatsappHref = computed(() =>
  buildWhatsAppUrl(
    `Hello Mediterany Atlantic Sud, I would like to plan a route in ${activeSlide.value.destination}.`,
  ),
);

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

const topNavLinks = [
  { label: "Tours", href: "/tours" },
  { label: "Destinations", href: "/destinations" },
  { label: "Excursions", href: "/excursions" },
  { label: "Custom Trip", href: "/custom-trip" },
] as const;
</script>

<template>
  <section
    id="home"
    class="travel-hero_wrap theme-dark"
    aria-label="Featured Morocco destinations"
  >
    <!-- Left dark teal rail -->
    <aside
      class="travel-hero_rail"
      aria-label="Slide controls"
    >
      <div class="travel-hero_pager">
        <div
          class="travel-hero_dots"
          role="tablist"
          aria-label="Hero slides"
        >
          <button
            v-for="(slide, idx) in HERO_SLIDES"
            :key="slide.id"
            type="button"
            role="tab"
            :aria-selected="idx === activeIndex"
            :aria-label="`Slide ${slide.number}: ${slide.destination}`"
            class="travel-hero_dot"
            :class="{ 'is-active': idx === activeIndex }"
            @click="selectSlide(idx)"
          />
        </div>

        <button
          type="button"
          class="travel-hero_arrow-btn"
          aria-label="Next destination slide"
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
          :aria-label="userPaused ? 'Resume slide rotation' : 'Pause slide rotation'"
          @click="toggleAutoplay"
        >
          <svg
            v-if="userPaused"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <polygon
              points="8,5 19,12 8,19"
              fill="currentColor"
            />
          </svg>
          <svg
            v-else
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <rect
              x="6"
              y="5"
              width="4"
              height="14"
              rx="1"
              fill="currentColor"
            />
            <rect
              x="14"
              y="5"
              width="4"
              height="14"
              rx="1"
              fill="currentColor"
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

    <!-- Main hero canvas -->
    <div class="travel-hero_stage">
      <img
        v-for="(slide, idx) in HERO_SLIDES"
        :key="slide.id"
        :src="props.images[slide.imageKey]"
        :alt="slide.alt"
        :aria-hidden="idx !== activeIndex"
        class="travel-hero_bg"
        :class="{ 'is-active': idx === activeIndex }"
        width="1600"
        height="900"
        :loading="idx === 0 ? 'eager' : 'lazy'"
        :fetchpriority="idx === 0 ? 'high' : undefined"
        decoding="async"
      />
      <!-- Signature 6388967.psd 50% frosted-blur left canvas over photo -->
      <div
        class="travel-hero_blur-pane"
        aria-hidden="true"
      />

      <!-- Top floating white header pill -->
      <header class="nav_pill travel-hero_header hero-anim_pill">
        <a
          href="/"
          class="nav_logo"
          :aria-label="`${SITE_NAME} Home`"
        >
          <img
            :src="logoSrc"
            :alt="SITE_NAME"
            class="travel-hero_logo"
            width="260"
            height="44"
          />
        </a>
        <span
          class="nav_divider"
          aria-hidden="true"
        />
        <nav
          class="nav_menu"
          aria-label="Main"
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
      </header>

      <!-- Staggered Hero Typography & Content -->
      <div
        :key="activeSlide.id"
        class="travel-hero_content"
      >
        <div class="travel-hero_headline-group">
          <h1 class="travel-hero_title">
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
          </h1>
        </div>

        <div class="travel-hero_copy">
          <p class="travel-hero_subtitle hero-anim_subtitle">{{ activeSlide.subtitle }}</p>
          <p class="travel-hero_desc hero-anim_desc">{{ activeSlide.description }}</p>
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
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              fill="currentColor"
              d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.87 9.87 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0 0 19.05 4.9 9.82 9.82 0 0 0 12.04 2Zm5.8 14.07c-.24.69-1.42 1.32-1.97 1.4-.51.08-1.15.11-1.85-.12-.43-.14-.98-.32-1.69-.63-2.98-1.29-4.92-4.3-5.07-4.5-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.84 2.05.91 2.2.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.44.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.06 1.14 1.02 2.1 1.34 2.4 1.49.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.02.97.3.15.49.22.57.34.07.12.07.72-.17 1.41Z"
            />
          </svg>
        </a>
        <a
          :href="`mailto:${BUSINESS_INFO.email}`"
          aria-label="Email Marrakech desk"
          class="travel-hero_social-link"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect
              x="3"
              y="5"
              width="18"
              height="14"
              rx="2"
            />
            <path d="M3 7l9 6 9-6" />
          </svg>
        </a>
        <a
          :href="BUSINESS_INFO.phoneHref"
          aria-label="Call Marrakech desk"
          class="travel-hero_social-link"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path
              d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"
            />
          </svg>
        </a>
        <a
          href="/custom-trip"
          aria-label="Build a custom route"
          class="travel-hero_social-link"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <circle
              cx="12"
              cy="12"
              r="9"
            />
            <polygon
              points="15.5,8.5 13.5,13.5 8.5,15.5 10.5,10.5"
              fill="currentColor"
              stroke="none"
            />
          </svg>
        </a>
      </div>
    </div>

    <BookingModal
      :open="bookingOpen"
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
    min-height: 100svh;
    background-color: var(--dark-900);
    color: var(--light-100);
    overflow: clip;

    @media (width < 48rem) {
      grid-template-columns: 1fr;
      min-height: auto;
    }
  }

  /* Left teal rail */
  .travel-hero_rail {
    position: relative;
    z-index: 30;
    background-color: var(--dark-900);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding-block: clamp(1.5rem, 3.5vh, 2.5rem);
    border-inline-end: var(--border-width) solid
      color-mix(in sRGB, var(--light-100) 8%, transparent);

    @media (width < 48rem) {
      flex-direction: row;
      justify-content: center;
      padding: var(--space-3) var(--space-4);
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
      gap: var(--space-3);
    }
  }

  .travel-hero_dots {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.125rem;

    @media (width < 48rem) {
      flex-direction: row;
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

  .travel-hero_dot:hover::after {
    border-color: var(--light-100);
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

  .travel-hero_arrow-btn:hover {
    color: var(--light-100);
    transform: translateY(0.25rem);
  }

  .travel-hero_arrow-btn svg {
    width: 1.25rem;
    height: clamp(4.5rem, 11vh, 7.25rem);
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
  }

  .travel-hero_pause-btn:hover {
    color: var(--light-100);
    border-color: var(--light-100);
    background-color: color-mix(in sRGB, var(--light-100) 10%, transparent);
  }

  .travel-hero_pause-btn svg {
    width: 0.9375rem;
    height: 0.9375rem;
  }

  .travel-hero_counter {
    font-size: clamp(1.125rem, 1.5vw, 1.5rem);
    font-weight: var(--primary-semibold);
    letter-spacing: 0.02em;
    font-variant-numeric: tabular-nums;
    color: var(--sahara-400);
  }

  /* Main Hero Stage */
  .travel-hero_stage {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: 100svh;
    isolation: isolate;

    @media (width < 48rem) {
      min-height: min(44rem, 86svh);
    }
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

  /* Signature split frosted-blur left half: Full scrim on Mobile, 62% on Tablet, 45% on Laptop & Desktop */
  .travel-hero_blur-pane {
    position: absolute;
    inset: 0 55% 0 0;
    z-index: -1;
    backdrop-filter: blur(2.25rem) saturate(1.08);
    background: linear-gradient(
      180deg,
      rgb(6 63 77 / 0.16) 0%,
      rgb(6 63 77 / 0.56) 54%,
      rgb(3 24 30 / 0.86) 100%
    );
    pointer-events: none;

    @media (48rem <= width < 64rem) {
      inset: 0 38% 0 0;
    }

    @media (width < 48rem) {
      inset: 0;
      backdrop-filter: blur(1.25rem);
      background: linear-gradient(180deg, rgb(6 63 77 / 0.36) 0%, rgb(3 24 30 / 0.78) 100%);
    }
  }

  /* Top floating header pill: visuals come from the shared .nav_pill rules in Nav.astro */
  .travel-hero_header {
    align-self: center;
    width: min(92%, 42rem);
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
    padding-inline: clamp(1.5rem, 6vw, 5.5rem);
    padding-block: clamp(2rem, 5vh, 3.75rem);
    gap: clamp(1.75rem, 4.5vh, 3.5rem);
    text-shadow: 0 0.125rem 1rem rgb(5 46 56 / 0.28);
  }

  .travel-hero_headline-group {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .travel-hero_title {
    display: flex;
    flex-direction: column;
    font-size: clamp(2.125rem, 7.6vw, 7.5rem);
    font-weight: var(--primary-bold);
    line-height: 0.96;
    letter-spacing: 0.02em;
    text-transform: uppercase;
    overflow-wrap: break-word;
    text-box: normal;
  }

  .travel-hero_texture-defs {
    position: absolute;
    width: 0;
    height: 0;
    pointer-events: none;
  }

  .travel-hero_title-left {
    display: block;
    color: var(--light-100);
  }

  .travel-hero_title-right {
    display: block;
    margin-inline-start: clamp(0rem, calc(var(--phi-minor) * 100%), 42%);
    margin-top: clamp(0.25rem, 0.9vw, 0.75rem);

    @media (width < 48rem) {
      margin-inline-start: 0;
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

  .travel-hero_copy {
    max-width: 34rem;
    display: flex;
    flex-direction: column;
    gap: 0.875rem;
  }

  .travel-hero_subtitle {
    font-size: clamp(1.0625rem, 1.75vw, 1.75rem);
    font-weight: var(--primary-medium);
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--light-100);
    line-height: 1.2;
  }

  .travel-hero_desc {
    font-size: clamp(0.8125rem, 0.95vw, 0.9375rem);
    line-height: 1.65;
    color: color-mix(in sRGB, var(--light-100) 84%, transparent);
    max-width: 46ch;
  }

  .travel-hero_cta {
    margin-top: 0.5rem;
    align-self: flex-start;
    text-shadow: none;
  }

  .travel-hero_social {
    align-self: center;
    width: min(86%, 22.5rem);
    background-color: color-mix(in sRGB, var(--light-100) 92%, transparent);
    border-radius: 0.75rem 0.75rem 0 0;
    padding: 0.375rem clamp(1rem, 2.8vw, 2rem);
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

  .travel-hero_social-link:hover {
    color: var(--dark-900);
    transform: translateY(-0.125rem);
  }

  .travel-hero_social-link svg {
    width: 1.1875rem;
    height: 1.1875rem;
  }
}
</style>
