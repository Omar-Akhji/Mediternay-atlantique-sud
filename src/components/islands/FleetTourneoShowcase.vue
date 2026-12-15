<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { localizePath, type Locale } from "@/i18n/config.ts";
import type { TranslationDictionary } from "@/i18n/schema.ts";

interface Props {
  copy: TranslationDictionary["fleetShowcase"];
  frontSrc: string;
  interiorSrc: string;
  locale?: Locale;
  reserveHref?: string;
  sideSrc: string;
}

const props = withDefaults(defineProps<Props>(), { locale: "en", reserveHref: "" });

const resolvedReserveHref = computed(
  () => props.reserveHref || localizePath("/transfers#transfer-form", props.locale),
);

const trackRef = ref<HTMLElement | null>(null);
const scrollProgress = ref(0);
const smoothProgress = ref(0);
const reducedMotion = ref(false);
const manualStage = ref(0);

const stages = computed(() => [
  { id: 0, code: "01", label: props.copy.stageFront },
  { id: 1, code: "02", label: props.copy.stageSide },
  { id: 2, code: "03", label: props.copy.stageCabin },
]);

/* Perlin C2 smootherstep for zero acceleration snaps during scroll transitions */
function smootherstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

const activeStage = computed(() => {
  if (reducedMotion.value) {
    return manualStage.value;
  }
  if (smoothProgress.value < 0.28) {
    return 0;
  }
  if (smoothProgress.value < 0.68) {
    return 1;
  }
  return 2;
});

const currentViewLabel = computed(() => {
  if (activeStage.value === 0) {
    return props.copy.viewFront;
  }
  if (activeStage.value === 1) {
    return props.copy.viewSide;
  }
  return props.copy.viewCabin;
});

/* Continuous choreographed curves across scroll progress [0..1] */
const introPush = computed(() => smootherstep(0, 0.2, smoothProgress.value));
const hudFade = computed(() => 1 - smootherstep(0.1, 0.22, smoothProgress.value));
const splitBlend = computed(() => {
  if (reducedMotion.value) {
    return manualStage.value >= 1 ? 1 : 0;
  }
  return smootherstep(0.16, 0.44, smoothProgress.value);
});
const turnBlend = computed(() => {
  if (reducedMotion.value) {
    return manualStage.value >= 1 ? 1 : 0;
  }
  return smootherstep(0.18, 0.46, smoothProgress.value);
});
const cabinBlend = computed(() => {
  if (reducedMotion.value) {
    return manualStage.value === 2 ? 1 : 0;
  }
  return smootherstep(0.58, 0.86, smoothProgress.value);
});
const cardSwap = computed(() => {
  if (reducedMotion.value) {
    return manualStage.value === 2 ? 1 : 0;
  }
  return smootherstep(0.6, 0.82, smoothProgress.value);
});

/* Pass continuous --split into CSS so desktop stage narrows smoothly with zero text reflow or height jump */
const stageStyle = computed(() => ({ "--split": splitBlend.value.toFixed(4) }));

/* Layer 1: Front 3/4 Studio Image (base layer) */
const frontLayerStyle = computed(() => {
  if (reducedMotion.value) {
    return { opacity: manualStage.value === 0 ? 1 : 0, transform: "none" };
  }
  const scale = 1.035 - introPush.value * 0.035 + turnBlend.value * 0.04;
  const tx = -turnBlend.value * 4;
  return {
    opacity: 1,
    transform: `translate3d(${tx.toFixed(3)}%, 0, 0) scale(${scale.toFixed(4)})`,
  };
});

/* Layer 2: Turned Opposite Side Image (glides in on turn, dollies toward rear glass into cabin) */
const sideLayerStyle = computed(() => {
  if (reducedMotion.value) {
    return { opacity: manualStage.value === 1 ? 1 : 0, transform: "none" };
  }
  const tx = (1 - turnBlend.value) * 4;
  const scale = 1.05 - turnBlend.value * 0.05 + cabinBlend.value * 0.24;
  return {
    opacity: turnBlend.value,
    transform: `translate3d(${tx.toFixed(3)}%, 0, 0) scale(${scale.toFixed(4)})`,
  };
});

/* Subtle Studio Softbox Sheen passing during Layer 1 -> Layer 2 turn */
const sheenLayerStyle = computed(() => {
  if (reducedMotion.value) {
    return { opacity: 0 };
  }
  const peak = Math.sin(turnBlend.value * Math.PI);
  const tx = -55 + turnBlend.value * 110;
  return { opacity: (peak * 0.2).toFixed(4), transform: `translate3d(${tx.toFixed(2)}%, 0, 0)` };
});

/* Layer 3: Cabin Interior Image (emerges smoothly out of rear glass) */
const interiorLayerStyle = computed(() => {
  if (reducedMotion.value) {
    return { opacity: manualStage.value === 2 ? 1 : 0, transform: "none" };
  }
  const scale = 1.14 - cabinBlend.value * 0.14;
  return { opacity: cabinBlend.value, transform: `scale(${scale.toFixed(4)})` };
});

const hudStyle = computed(() => {
  if (reducedMotion.value) {
    return { opacity: manualStage.value === 0 ? 1 : 0 };
  }
  const ty = (1 - hudFade.value) * 0.5;
  return { opacity: hudFade.value, transform: `translate3d(0, ${ty.toFixed(3)}rem, 0)` };
});

/* Stacked Right-Side Cards (always rendered at final width, continuous scroll glide) */
const specsCardStyle = computed(() => {
  if (reducedMotion.value) {
    return {
      opacity: manualStage.value === 2 ? 0 : 1,
      pointerEvents: manualStage.value === 2 ? "none" : "auto",
    } as const;
  }
  const op = 1 - cardSwap.value;
  const ty = -cardSwap.value * 1.25;
  const sc = 1 - cardSwap.value * 0.06;
  return {
    opacity: op,
    transform: `translate3d(0, ${ty.toFixed(3)}rem, 0) scale(${sc.toFixed(4)})`,
    pointerEvents: op > 0.5 ? "auto" : "none",
  } as const;
});

const cabinCardStyle = computed(() => {
  if (reducedMotion.value) {
    return {
      opacity: manualStage.value === 2 ? 1 : 0,
      pointerEvents: manualStage.value === 2 ? "auto" : "none",
    } as const;
  }
  const op = cardSwap.value;
  const ty = (1 - cardSwap.value) * 1.5;
  const sc = 1 + (1 - cardSwap.value) * 0.04;
  return {
    opacity: op,
    transform: `translate3d(0, ${ty.toFixed(3)}rem, 0) scale(${sc.toFixed(4)})`,
    pointerEvents: op > 0.5 ? "auto" : "none",
  } as const;
});

let animRaf = 0;
let scrollRaf = 0;
let lastFrameTime = 0;
let motionQuery: MediaQueryList | null = null;

function stepLerp(now: number) {
  animRaf = 0;
  const target =
    reducedMotion.value ?
      manualStage.value === 0 ? 0
      : manualStage.value === 1 ? 0.52
      : 1
    : scrollProgress.value;

  if (reducedMotion.value) {
    smoothProgress.value = target;
    return;
  }

  const dt = lastFrameTime ? Math.min(0.05, (now - lastFrameTime) / 1000) : 0.016;
  lastFrameTime = now;

  // Frame-rate-independent exponential smoothing (identical buttery feel at 60Hz and 144Hz)
  const alpha = 1 - Math.exp(-8.5 * dt);
  const diff = target - smoothProgress.value;

  if (Math.abs(diff) < 0.0003) {
    smoothProgress.value = target;
    lastFrameTime = 0;
    return;
  }

  smoothProgress.value += diff * alpha;
  animRaf = requestAnimationFrame(stepLerp);
}

function ensureLerp() {
  if (animRaf) {
    return;
  }
  lastFrameTime = 0;
  animRaf = requestAnimationFrame(stepLerp);
}

function updateScroll() {
  scrollRaf = 0;
  if (window.innerWidth < 1024) {
    return;
  }
  const el = trackRef.value;
  if (!el) {
    return;
  }
  const rect = el.getBoundingClientRect();
  const scrollable = el.offsetHeight - window.innerHeight;
  if (scrollable <= 0) {
    return;
  }
  const next = Math.max(0, Math.min(1, -rect.top / scrollable));
  if (Math.abs(next - scrollProgress.value) > 0.0001) {
    scrollProgress.value = next;
    ensureLerp();
  }
}

function onWindowScroll() {
  if (scrollRaf) {
    return;
  }
  scrollRaf = requestAnimationFrame(updateScroll);
}

function selectStage(stageId: number) {
  manualStage.value = stageId;
  const targetRatio =
    stageId === 0 ? 0
    : stageId === 1 ? 0.52
    : 1;

  if (reducedMotion.value) {
    scrollProgress.value = targetRatio;
    smoothProgress.value = targetRatio;
    return;
  }

  if (window.innerWidth < 1024) {
    scrollProgress.value = targetRatio;
    ensureLerp();
    return;
  }

  const el = trackRef.value;
  if (!el) {
    return;
  }
  const scrollable = el.offsetHeight - window.innerHeight;
  const top = window.scrollY + el.getBoundingClientRect().top + scrollable * targetRatio;
  window.scrollTo({ top, behavior: "smooth" });
}

function handleMotionChange(event: MediaQueryListEvent) {
  reducedMotion.value = event.matches;
}

onMounted(() => {
  motionQuery = globalThis.matchMedia("(prefers-reduced-motion: reduce)");
  reducedMotion.value = motionQuery.matches;
  motionQuery.addEventListener("change", handleMotionChange);

  updateScroll();
  smoothProgress.value = scrollProgress.value;
  window.addEventListener("scroll", onWindowScroll, { passive: true });
  window.addEventListener("resize", onWindowScroll, { passive: true });
});

onBeforeUnmount(() => {
  if (animRaf) {
    cancelAnimationFrame(animRaf);
  }
  if (scrollRaf) {
    cancelAnimationFrame(scrollRaf);
  }
  motionQuery?.removeEventListener("change", handleMotionChange);
  window.removeEventListener("scroll", onWindowScroll);
  window.removeEventListener("resize", onWindowScroll);
});
</script>

<template>
  <div
    ref="trackRef"
    class="tourneo-stack_track"
    :class="{ 'is-static': reducedMotion }"
  >
    <div class="tourneo-stack_sticky">
      <div class="tourneo-stack_inner">
        <div class="tourneo-stack_header">
          <div class="tourneo-stack_title-group">
            <div class="eyebrow_wrap">
              <p class="eyebrow_text text-style-small">
                {{ copy.eyebrow }}
              </p>
            </div>
            <h2 class="text-style-h2 tourneo-stack_heading">Ford Tourneo Custom 2025</h2>
          </div>

          <div
            class="tourneo-stack_tabs"
            role="group"
            :aria-label="copy.tabsAria"
          >
            <button
              v-for="st in stages"
              :key="st.id"
              type="button"
              :aria-pressed="activeStage === st.id"
              class="tourneo-stack_tab"
              :class="{ 'is-active': activeStage === st.id }"
              @click="selectStage(st.id)"
            >
              <span class="tourneo-stack_tab-code">{{ st.code }}</span>
              <span>{{ st.label }}</span>
            </button>
          </div>
        </div>

        <div
          class="tourneo-stack_stage"
          :style="stageStyle"
        >
          <!-- Stacked Studio Image Frame -->
          <div class="tourneo-stack_shell">
            <header class="tourneo-stack_bar-head">
              <div class="tourneo-stack_bar-title">
                <span class="tourneo-stack_bar-name">Tourneo Custom LWB</span>
                <span
                  class="tourneo-stack_bar-slash"
                  aria-hidden="true"
                  >/</span
                >
                <span class="tourneo-stack_bar-view">{{ currentViewLabel }}</span>
              </div>
              <span class="tourneo-stack_bar-badge">2025 Edition</span>
            </header>

            <figure class="tourneo-stack_viewport">
              <!-- Layer 1: Front 3/4 Studio -->
              <img
                :src="props.frontSrc"
                alt="2025 Ford Tourneo Custom Magnetic Grey front three-quarter studio view"
                class="tourneo-stack_img is-front"
                :style="frontLayerStyle"
                width="1376"
                height="768"
                loading="lazy"
                decoding="async"
              />

              <!-- Layer 2: Turned Rear-Side 3/4 Studio -->
              <img
                :src="props.sideSrc"
                alt="2025 Ford Tourneo Custom turned rear side profile with vertical LED tail lamps"
                class="tourneo-stack_img is-side"
                :style="sideLayerStyle"
                width="1376"
                height="768"
                loading="lazy"
                decoding="async"
              />

              <!-- Subtle Studio Softbox Light Pass During Turn -->
              <span
                class="tourneo-stack_sheen"
                :style="sheenLayerStyle"
                aria-hidden="true"
              />

              <!-- Layer 3: 6-Seat Perforated Leather Cabin Interior -->
              <img
                :src="props.interiorSrc"
                alt="2025 Ford Tourneo Custom 6-seat perforated leather lounge interior and SYNC 4 cockpit"
                class="tourneo-stack_img is-interior"
                :style="interiorLayerStyle"
                width="1376"
                height="768"
                loading="lazy"
                decoding="async"
              />

              <!-- Stage 01 Bottom HUD -->
              <figcaption
                class="tourneo-stack_hud"
                :style="hudStyle"
              >
                <span class="tourneo-stack_chip">7 to 8 Leather Seats</span>
                <span class="tourneo-stack_chip">Magnetic Grey Metallic</span>
                <span class="tourneo-stack_hint">Scroll to turn &amp; step inside</span>
              </figcaption>
            </figure>
          </div>

          <!-- Stacked Right-Side Details (always keeps final width on desktop -> zero height jump or text reflow) -->
          <aside
            class="tourneo-stack_aside"
            :class="{ 'is-interactive': splitBlend > 0.5 }"
            aria-label="Vehicle specifications and cabin details"
            aria-live="polite"
          >
            <div class="tourneo-stack_cards">
              <!-- Stage 02 Card: Exterior & Specs -->
              <article
                class="tourneo-stack_card"
                :style="specsCardStyle"
                :inert="activeStage === 2"
              >
                <div class="tourneo-stack_card-panel">
                  <hgroup class="tourneo-stack_card-body">
                    <h3 class="text-style-h4 tourneo-stack_card-title">
                      Built for long Moroccan corridors
                    </h3>
                    <p class="text-style-small tourneo-stack_card-desc">
                      Long-wheelbase stability across High Atlas mountain passes, quiet highway
                      cruising from Tangier to Marrakech, and dual sliding side doors at medina
                      gates.
                    </p>
                  </hgroup>

                  <footer class="tourneo-stack_card-head">
                    <span class="tourneo-stack_card-step">02 / Exterior &amp; Specs</span>
                    <span class="tourneo-stack_card-tag">Ministry Licensed</span>
                  </footer>

                  <dl class="tourneo-stack_metrics">
                    <div class="tourneo-stack_metric">
                      <dt class="tourneo-stack_metric-label">guests</dt>
                      <dd class="tourneo-stack_metric-val">7 to 8</dd>
                    </div>
                    <div class="tourneo-stack_metric is-accent">
                      <dt class="tourneo-stack_metric-label">luggage bay</dt>
                      <dd class="tourneo-stack_metric-val">8 Bags</dd>
                    </div>
                    <div class="tourneo-stack_metric">
                      <dt class="tourneo-stack_metric-label">EcoBlue</dt>
                      <dd class="tourneo-stack_metric-val">2.0L</dd>
                    </div>
                  </dl>

                  <ul
                    class="tourneo-stack_list"
                    role="list"
                  >
                    <li>Independent rear suspension tuned for Atlas switchbacks</li>
                    <li>Tinted privacy glazing with full-length rear sun blinds</li>
                    <li>On-board 4G Wi-Fi router and USB-C ports at every row</li>
                    <li>Full Moroccan tourism passenger insurance and bilingual driver</li>
                  </ul>
                </div>
              </article>

              <!-- Stage 03 Card: Cabin Lounge -->
              <article
                class="tourneo-stack_card"
                :style="cabinCardStyle"
                :inert="activeStage !== 2"
              >
                <div class="tourneo-stack_card-panel">
                  <hgroup class="tourneo-stack_card-body">
                    <h3 class="text-style-h4 tourneo-stack_card-title">
                      Step inside the passenger lounge
                    </h3>
                    <p class="text-style-small tourneo-stack_card-desc">
                      Track-mounted perforated leather captain’s chairs that can face forward or
                      conference-style, paired with a panoramic glass roof and tri-zone cabin
                      climate control.
                    </p>
                  </hgroup>

                  <footer class="tourneo-stack_card-head">
                    <span class="tourneo-stack_card-step">03 / Cabin Lounge</span>
                    <span class="tourneo-stack_card-tag">Executive Interior</span>
                  </footer>

                  <dl class="tourneo-stack_metrics">
                    <div class="tourneo-stack_metric">
                      <dt class="tourneo-stack_metric-label">climate A/C</dt>
                      <dd class="tourneo-stack_metric-val">3 Zones</dd>
                    </div>
                    <div class="tourneo-stack_metric is-accent">
                      <dt class="tourneo-stack_metric-label">rail seating</dt>
                      <dd class="tourneo-stack_metric-val">Leather</dd>
                    </div>
                    <div class="tourneo-stack_metric">
                      <dt class="tourneo-stack_metric-label">CarPlay screen</dt>
                      <dd class="tourneo-stack_metric-val">SYNC 4</dd>
                    </div>
                  </dl>

                  <ul
                    class="tourneo-stack_list"
                    role="list"
                  >
                    <li>Individual reclining backrests, dual armrests, and ISOFIX mounts</li>
                    <li>Panoramic roof glass with warm perimeter ambient lighting</li>
                    <li>Chilled bottled water cooler and acoustic laminated glass</li>
                  </ul>

                  <footer class="tourneo-stack_card-footer">
                    <a
                      :href="resolvedReserveHref"
                      class="button_wrap is-compact"
                    >
                      <span class="button_text text-style-trim">Reserve This Vehicle</span>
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
          </aside>
        </div>

        <div
          class="tourneo-stack_progress"
          aria-hidden="true"
        >
          <span
            class="tourneo-stack_progress-fill"
            :style="{ transform: `scaleX(${Math.max(0.06, smoothProgress)})` }"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style>
@layer components {
  .tourneo-stack_track {
    position: relative;
    width: 100%;

    @media (width >= 64rem) {
      height: 320svh;
    }

    &.is-static {
      height: auto;
    }
  }

  .tourneo-stack_sticky {
    width: 100%;

    @media (width >= 64rem) {
      position: sticky;
      top: 0;
      min-height: 100svh;
      display: flex;
      align-items: center;
      padding-block: 1.5rem;
    }

    .tourneo-stack_track.is-static & {
      position: relative;
      min-height: auto;
      padding-block: 0;
    }
  }

  .tourneo-stack_inner {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }

  .tourneo-stack_header {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1rem;
    padding-bottom: 1.25rem;
    border-bottom: var(--border-width) solid var(--border);
  }

  .tourneo-stack_title-group {
    display: flex;
    flex-direction: column;
    gap: 0.875rem;
  }

  .tourneo-stack_heading {
    margin: 0;
  }

  .tourneo-stack_tabs {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem;
    padding: 0.25rem;
    border-radius: var(--radius-main);
    background-color: var(--background-2);
    border: var(--card-border);

    @media (width >= 48rem) {
      border-radius: var(--radius-round);
    }
  }

  .tourneo-stack_tab {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    min-height: 2.25rem;
    padding: 0.375rem 0.875rem;
    border-radius: var(--radius-round);
    font-family: var(--mono-family);
    font-size: 0.75rem;
    font-weight: var(--primary-semibold);
    color: var(--text-2);
    transition:
      background-color var(--hover-duration) var(--ease-snappy),
      color var(--hover-duration) var(--ease-snappy);

    @media (pointer: coarse) {
      min-height: 2.75rem;
    }

    &.is-active {
      background: linear-gradient(135deg, var(--sahara-350) 0%, var(--sahara-400) 100%);
      color: var(--dark-950);
    }

    @media (hover: hover) {
      &:not(.is-active):hover {
        color: var(--text);
      }
    }
  }

  .tourneo-stack_tab-code {
    font-variant-numeric: tabular-nums;
  }

  /* Locked-Height Desktop Stage:
       Mobile (< 48rem) & Tablet (48rem–64rem): clean stacked stage with interactive tabs;
       Laptop (64rem–80rem): 56% / 44% sticky split sized for 13" screens;
       Desktop (80rem+): 58% / 42% spacious sticky split. */
  .tourneo-stack_stage {
    --split: 0;
    --aside-col: 44%;

    display: flex;
    flex-direction: column;
    gap: 1.25rem;

    @media (width >= 64rem) {
      position: relative;
      display: block;
      height: clamp(28.5rem, 60svh, 32rem);
      overflow-x: clip;
    }

    @media (width >= 80rem) {
      --aside-col: 42%;

      height: clamp(30.5rem, 62svh, 35rem);
    }
  }

  .tourneo-stack_shell {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: var(--card-shell-padding);
    border-radius: var(--card-radius);
    border: var(--card-border);
    background-color: var(--background);
    min-width: 0;

    @media (width >= 64rem) {
      position: absolute;
      inset-block: 0;
      inset-inline-start: 0;
      height: 100%;
      width: calc(100% - var(--aside-col) * var(--split) - 0.75rem * var(--split));
      z-index: 2;
    }
  }

  .tourneo-stack_bar-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.5rem 0.75rem 0.75rem;
  }

  .tourneo-stack_bar-title {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    min-width: 0;
    font-size: 0.8125rem;
  }

  .tourneo-stack_bar-name {
    font-weight: var(--primary-semibold);
    color: var(--text);
    white-space: nowrap;
  }

  .tourneo-stack_bar-slash {
    color: var(--border);
  }

  .tourneo-stack_bar-view {
    color: var(--text-2);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .tourneo-stack_bar-badge {
    font-family: var(--primary-family);
    font-size: 0.75rem;
    font-weight: var(--primary-semibold);
    color: var(--gold);
    white-space: nowrap;
  }

  .tourneo-stack_viewport {
    position: relative;
    margin: 0;
    width: 100%;
    aspect-ratio: 16 / 9;
    border-radius: var(--card-inner-radius);
    border: var(--card-border);
    background-color: var(--dark-950);
    overflow: clip;
    user-select: none;

    @media (width >= 64rem) {
      aspect-ratio: auto;
      flex: 1;
      min-height: 0;
    }
  }

  .tourneo-stack_img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    backface-visibility: hidden;
  }

  .tourneo-stack_img.is-front {
    z-index: 1;
    transform-origin: 50% 54%;
  }

  .tourneo-stack_img.is-side {
    z-index: 2;
    transform-origin: 64% 40%;
  }

  .tourneo-stack_sheen {
    position: absolute;
    inset: -15%;
    z-index: 3;
    pointer-events: none;
    background: linear-gradient(105deg, transparent 28%, var(--sahara-sheen) 50%, transparent 72%);
  }

  .tourneo-stack_img.is-interior {
    z-index: 4;
    transform-origin: 50% 48%;
  }

  .tourneo-stack_hud {
    position: absolute;
    inset-block-end: 0.75rem;
    inset-inline: 0.75rem;
    z-index: 5;
    display: none;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    pointer-events: none;

    @media (width >= 48rem) {
      display: flex;
      inset-block-end: 1rem;
      inset-inline: 1rem;
    }
  }

  .tourneo-stack_chip {
    display: inline-flex;
    align-items: center;
    padding: 0.375rem 0.75rem;
    border-radius: var(--radius-round);
    background-color: color-mix(in oklch, var(--dark-950) 84%, transparent);
    border: var(--border-width) solid color-mix(in sRGB, var(--light-100) 20%, transparent);
    color: var(--light-100);
    font-family: var(--primary-family);
    font-size: 0.75rem;
    font-weight: var(--primary-medium);
  }

  .tourneo-stack_hint {
    margin-inline-start: auto;
    padding: 0.375rem 0.75rem;
    border-radius: var(--radius-round);
    background-color: color-mix(in oklch, var(--dark-950) 84%, transparent);
    color: var(--sahara-400);
    font-family: var(--primary-family);
    font-size: 0.75rem;
    font-weight: var(--primary-semibold);
  }

  /* Right-Side Stacked Cards Container */
  .tourneo-stack_aside {
    min-width: 0;
    display: flex;

    @media (width >= 64rem) {
      position: absolute;
      inset-block: 0;
      inset-inline-end: 0;
      width: calc(var(--aside-col) - 0.75rem);
      height: 100%;
      z-index: 1;
      opacity: var(--split);
      transform: translate3d(calc((1 - var(--split)) * 2.5rem), 0, 0);
      pointer-events: none;

      &.is-interactive {
        pointer-events: auto;
      }
    }
  }

  .tourneo-stack_cards {
    display: grid;
    width: 100%;
    height: 100%;
    min-width: 0;
  }

  .tourneo-stack_card {
    container-type: inline-size;
    container-name: fleet-card;
    grid-area: 1 / 1;
    width: 100%;
    height: 100%;
    min-width: 0;
    display: flex;
    flex-direction: column;
    padding: var(--card-shell-padding);
    border-radius: var(--card-radius);
    border: var(--card-border);
    background-color: var(--background);
  }

  .tourneo-stack_card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.5rem 0.75rem 0.75rem;
    font-family: var(--mono-family);
    font-size: 0.75rem;
  }

  .tourneo-stack_card-step {
    font-weight: var(--primary-semibold);
    color: var(--text);
  }

  .tourneo-stack_card-tag {
    color: var(--gold);
    font-weight: var(--primary-semibold);
  }

  .tourneo-stack_card-panel {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    border-radius: var(--card-inner-radius);
    border: var(--card-border);
    background-color: var(--background-2);
    overflow: clip;
  }

  .tourneo-stack_card-body {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 1rem 1.25rem;
  }

  .tourneo-stack_card-title {
    margin: 0;
    color: var(--text);
  }

  .tourneo-stack_card-desc {
    margin: 0;
    color: var(--text-2);
  }

  .tourneo-stack_metrics {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    border-top: var(--card-border);
    border-bottom: var(--card-border);
    margin: 0;
  }

  .tourneo-stack_metric {
    display: flex;
    flex-direction: column-reverse;
    gap: 0.25rem;
    padding: 0.625rem;
    min-width: 0;

    @container fleet-card (width >= 22rem) {
      padding: 0.75rem 1rem;
    }

    & + .tourneo-stack_metric {
      border-inline-start: var(--card-border);
    }
  }

  .tourneo-stack_metric-val {
    margin: 0;
    font-family: var(--mono-family);
    font-size: 0.8125rem;
    font-weight: var(--primary-semibold);
    font-variant-numeric: tabular-nums;
    color: var(--text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;

    @container fleet-card (width >= 22rem) {
      font-size: 0.9375rem;
    }

    .tourneo-stack_metric.is-accent & {
      color: var(--gold);
    }
  }

  .tourneo-stack_metric-label {
    margin: 0;
    font-size: 0.6875rem;
    color: var(--text-2);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;

    @container fleet-card (width >= 22rem) {
      font-size: 0.75rem;
    }
  }

  .tourneo-stack_list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 1rem 1.25rem;
    margin: 0;
    flex: 1;

    & li {
      position: relative;
      padding-inline-start: 1rem;
      font-size: 0.875rem;
      line-height: 1.45;
      color: var(--text-2);

      &::before {
        content: "";
        position: absolute;
        inset-inline-start: 0;
        top: 0.55em;
        width: 0.375rem;
        height: 0.375rem;
        border-radius: var(--radius-round);
        background-color: var(--gold);
      }
    }
  }

  .tourneo-stack_card-footer {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    padding: 0.75rem 1.25rem;
    border-top: var(--card-border);
  }

  .tourneo-stack_progress {
    width: 100%;
    height: 0.25rem;
    border-radius: var(--radius-round);
    background-color: color-mix(in sRGB, var(--text) 12%, transparent);
    overflow: hidden;
  }

  .tourneo-stack_progress-fill {
    display: block;
    width: 100%;
    height: 100%;
    transform-origin: left center;
    background: linear-gradient(90deg, var(--sahara-350) 0%, var(--sahara-400) 100%);
  }

  @media (prefers-reduced-motion: reduce) {
    .tourneo-stack_shell,
    .tourneo-stack_aside,
    .tourneo-stack_img,
    .tourneo-stack_card {
      transition: none;
      transform: none;
    }
  }
}
</style>
