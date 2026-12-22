import { clamp } from "@/utils/math.ts";

import { isReducedMotionPreferred } from "./scroll-loop.ts";

let progressRafId = 0;
let progressController: AbortController | null = null;

function supportsScrollTimeline(): boolean {
  return typeof CSS !== "undefined" && CSS.supports("animation-timeline", "scroll()");
}

function updateProgress(): void {
  progressRafId = 0;
  const bar = document.querySelector<HTMLElement>("#scroll-progress-bar");
  if (!bar) {
    return;
  }

  const doc = document.documentElement;
  const totalHeight = doc.scrollHeight - globalThis.innerHeight;

  if (totalHeight <= 0) {
    bar.style.transformOrigin = "top center";
    bar.style.transform = "scaleY(0)";
    bar.style.opacity = "0";
    return;
  }

  const scrollY = globalThis.scrollY || doc.scrollTop || 0;
  const progress = clamp(scrollY / totalHeight, 0, 1);

  bar.style.transformOrigin = "top center";
  bar.style.transform = `scaleY(${progress})`;
  bar.style.opacity = progress > 0.001 ? "1" : "0";
}

function onScroll(): void {
  if (progressRafId !== 0) {
    return;
  }
  progressRafId = globalThis.requestAnimationFrame(updateProgress);
}

function scrollToPointer(track: HTMLElement, clientY: number, smooth: boolean): void {
  const rect = track.getBoundingClientRect();
  const ratio = clamp((clientY - rect.top) / Math.max(1, rect.height), 0, 1);
  const doc = document.documentElement;
  const targetScroll = ratio * Math.max(0, doc.scrollHeight - globalThis.innerHeight);
  const prefersReduced = isReducedMotionPreferred();
  globalThis.scrollTo({
    top: targetScroll,
    behavior: smooth && !prefersReduced ? "smooth" : "auto",
  });
}

function releaseScrubbing(
  track: HTMLElement,
  state: { dragging: boolean },
  event?: PointerEvent,
): void {
  if (!state.dragging) {
    return;
  }
  state.dragging = false;
  if (event && track.hasPointerCapture(event.pointerId)) {
    track.releasePointerCapture(event.pointerId);
  }
}

function bindTrackScrubbing(track: HTMLElement, signal: AbortSignal): void {
  const state = { dragging: false };
  const onStop = (event?: PointerEvent): void => {
    releaseScrubbing(track, state, event);
  };

  track.addEventListener(
    "pointerdown",
    (event: PointerEvent) => {
      state.dragging = true;
      track.setPointerCapture(event.pointerId);
      scrollToPointer(track, event.clientY, true);
    },
    { signal },
  );

  track.addEventListener(
    "pointermove",
    (event: PointerEvent) => {
      if (state.dragging) {
        scrollToPointer(track, event.clientY, false);
      }
    },
    { signal },
  );

  track.addEventListener("pointerup", onStop, { signal });
  track.addEventListener("pointercancel", onStop, { signal });
  track.addEventListener("lostpointercapture", onStop, { signal });
  globalThis.addEventListener(
    "blur",
    () => {
      onStop();
    },
    { signal },
  );
}

function teardownScrollProgress(): void {
  if (progressRafId !== 0) {
    globalThis.cancelAnimationFrame(progressRafId);
    progressRafId = 0;
  }
  progressController?.abort();
  progressController = null;
}

function initScrollProgress(): void {
  if (typeof document === "undefined") {
    return;
  }
  teardownScrollProgress();
  progressController = new AbortController();
  const { signal } = progressController;

  const track = document.querySelector<HTMLElement>("#scroll-progress-track");
  if (track) {
    bindTrackScrubbing(track, signal);
  }

  if (supportsScrollTimeline()) {
    return;
  }

  updateProgress();
  globalThis.addEventListener("scroll", onScroll, { passive: true, signal });
  globalThis.addEventListener("resize", onScroll, { passive: true, signal });
}

function handleScrollProgressPageshow(event: PageTransitionEvent): void {
  if (event.persisted) {
    initScrollProgress();
  }
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initScrollProgress, { once: true });
  } else {
    initScrollProgress();
  }

  globalThis.addEventListener("pagehide", teardownScrollProgress);
  globalThis.addEventListener("pageshow", handleScrollProgressPageshow);
}

export { initScrollProgress };
