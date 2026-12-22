import { clamp } from "@/utils/math.ts";

import { createScrollLoop } from "./scroll-loop.ts";

const MARQUEE_MAX_BOOST = 3.4;
const MARQUEE_VELOCITY_FACTOR = 0.85;
const MARQUEE_DIRECTION_THRESHOLD = 0.25;

interface MarqueeState {
  boost: number;
  dirSign: number;
  root: HTMLElement;
  tracks: HTMLElement[];
  visible: boolean;
}

const states: MarqueeState[] = [];
let lastScrollY = 0;
let lastScrollTime = 0;
let currentScrollVelocity = 0;

function setTracksPlaybackRate(tracks: readonly HTMLElement[], rate: number): void {
  for (const track of tracks) {
    for (const anim of track.getAnimations()) {
      if (anim.playState === "running") {
        anim.playbackRate = rate;
      }
    }
  }
}

function stepSingleMarquee(
  marquee: MarqueeState,
  params: {
    readonly absVel: number;
    readonly decay: number;
    readonly targetBoost: number;
    readonly targetDirSign: number;
  },
): boolean {
  if (!marquee.visible || marquee.root.dataset["paused"] === "true") {
    return false;
  }

  const isInteracting =
    marquee.root.querySelector(
      ".testimonials-marquee_row:hover, .testimonials-marquee_row:focus-within",
    ) !== null;
  if (isInteracting) {
    return false;
  }

  if (params.absVel > MARQUEE_DIRECTION_THRESHOLD) {
    marquee.dirSign = params.targetDirSign;
  } else if (marquee.dirSign !== 1) {
    marquee.dirSign += (1 - marquee.dirSign) * params.decay;
    if (Math.abs(1 - marquee.dirSign) <= 0.02) {
      marquee.dirSign = 1;
    }
  }

  let needsMore = false;
  const boostDiff = params.targetBoost - marquee.boost;
  if (Math.abs(boostDiff) > 0.01 || Math.abs(1 - marquee.dirSign) > 0.01) {
    marquee.boost += boostDiff * params.decay;
    needsMore = true;
  } else {
    marquee.boost = params.targetBoost;
  }

  setTracksPlaybackRate(marquee.tracks, marquee.dirSign * marquee.boost);
  return needsMore;
}

function bindMarqueePauseToggle(
  root: HTMLElement,
  signal: AbortSignal,
  schedule?: () => void,
): void {
  const toggle = root.querySelector<HTMLButtonElement>("[data-marquee-toggle]");
  const label = root.querySelector<HTMLElement>("[data-marquee-toggle-label]");
  if (!toggle || !label) {
    return;
  }

  toggle.addEventListener(
    "click",
    () => {
      const nextPaused = root.dataset["paused"] !== "true";
      root.dataset["paused"] = String(nextPaused);
      toggle.setAttribute("aria-pressed", String(nextPaused));
      toggle.setAttribute(
        "aria-label",
        nextPaused
          ? (toggle.dataset["resumeAria"] ?? "Resume guest reviews marquee")
          : (toggle.dataset["pauseAria"] ?? "Pause guest reviews marquee"),
      );
      label.textContent = nextPaused
        ? (toggle.dataset["resumeLabel"] ?? "Resume")
        : (toggle.dataset["pauseLabel"] ?? "Pause");
      if (!nextPaused) {
        schedule?.();
      }
    },
    { signal },
  );
}

let toggleController: AbortController | null = null;

/** Bind `[data-marquee-toggle]` buttons independently of the reduced-motion scroll gate. */
export function initMarqueeToggles(schedule?: () => void): void {
  if (typeof document === "undefined") {
    return;
  }
  toggleController?.abort();
  toggleController = new AbortController();
  const { signal } = toggleController;

  for (const root of document.querySelectorAll<HTMLElement>("[data-testimonials-marquee]")) {
    bindMarqueePauseToggle(root, signal, schedule);
  }
}

export function teardownMarqueeToggles(): void {
  toggleController?.abort();
  toggleController = null;
}

/** Scroll-velocity playback boost and pause toggle controller on `[data-testimonials-marquee]`. */
export const marqueeVelocityLoop = createScrollLoop({
  collect(observe, signal, schedule) {
    states.length = 0;
    lastScrollY = globalThis.scrollY || document.documentElement.scrollTop || 0;
    lastScrollTime = performance.now();

    for (const root of document.querySelectorAll<HTMLElement>("[data-testimonials-marquee]")) {
      const tracks = [...root.querySelectorAll<HTMLElement>(".testimonials-marquee_track")];
      if (tracks.length === 0) {
        continue;
      }
      const state: MarqueeState = { root, tracks, boost: 1, dirSign: 1, visible: false };
      states.push(state);
      observe(root, (visible) => {
        state.visible = visible;
      });
      for (const row of root.querySelectorAll<HTMLElement>(".testimonials-marquee_row")) {
        row.addEventListener("pointerleave", schedule, { signal });
      }
      root.addEventListener("pointerleave", schedule, { signal });
      root.addEventListener("focusout", schedule, { signal });
    }
    return states.length;
  },
  onScroll(scrollY, now) {
    const dtMs = Math.max(8, now - lastScrollTime);
    currentScrollVelocity = clamp((scrollY - lastScrollY) / dtMs, -3.5, 3.5);
    lastScrollY = scrollY;
    lastScrollTime = now;
  },
  reset() {
    currentScrollVelocity = 0;
    lastScrollY = 0;
    lastScrollTime = 0;
    for (const marquee of states) {
      marquee.boost = 1;
      marquee.dirSign = 1;
      setTracksPlaybackRate(marquee.tracks, 1);
    }
    states.length = 0;
  },
  step(_alpha, dt) {
    let needsMore = false;
    const decay = 1 - Math.exp(-5.5 * dt);
    const absVel = Math.abs(currentScrollVelocity);
    const targetBoost = clamp(1 + absVel * MARQUEE_VELOCITY_FACTOR, 1, MARQUEE_MAX_BOOST);
    const targetDirSign = currentScrollVelocity < -MARQUEE_DIRECTION_THRESHOLD ? -1 : 1;

    for (const marquee of states) {
      if (stepSingleMarquee(marquee, { absVel, decay, targetBoost, targetDirSign })) {
        needsMore = true;
      }
    }

    currentScrollVelocity *= Math.max(0, 1 - decay);
    if (Math.abs(currentScrollVelocity) < 0.01) {
      currentScrollVelocity = 0;
    } else {
      needsMore = true;
    }

    return needsMore;
  },
});

export const initMarqueeVelocity = marqueeVelocityLoop.init;
