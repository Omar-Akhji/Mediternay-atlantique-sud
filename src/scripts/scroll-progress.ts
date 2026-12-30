import { clamp } from "@/utils/math.ts";

import { isReducedMotionPreferred } from "./scroll-loop.ts";

let progressRafId = 0;
let progressController: AbortController | null = null;
let cachedBar: HTMLElement | null = null;

function supportsScrollTimeline(): boolean {
  return typeof CSS !== "undefined" && CSS.supports("animation-timeline", "scroll()");
}

function updateProgress(): void {
  progressRafId = 0;
  const bar = cachedBar;
  if (!bar) {
    return;
  }

  const doc = document.documentElement;
  const totalHeight = doc.scrollHeight - globalThis.innerHeight;

  if (totalHeight <= 0) {
    bar.style.transform = "scaleY(0)";
    bar.style.opacity = "0";
    return;
  }

  const scrollY = globalThis.scrollY || doc.scrollTop || 0;
  const progress = clamp(scrollY / totalHeight, 0, 1);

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

  function onStop(event?: PointerEvent): void {
    releaseScrubbing(track, state, event);
  }

  function onPointerDown(event: PointerEvent): void {
    state.dragging = true;
    track.setPointerCapture(event.pointerId);
    scrollToPointer(track, event.clientY, true);
  }

  function onPointerMove(event: PointerEvent): void {
    if (state.dragging) {
      scrollToPointer(track, event.clientY, false);
    }
  }

  function onBlur(): void {
    onStop();
  }

  track.addEventListener("pointerdown", onPointerDown, { signal });
  track.addEventListener("pointermove", onPointerMove, { signal });
  track.addEventListener("pointerup", onStop, { signal });
  track.addEventListener("pointercancel", onStop, { signal });
  track.addEventListener("lostpointercapture", onStop, { signal });
  globalThis.addEventListener("blur", onBlur, { signal });
}

export function teardownScrollProgress(): void {
  if (progressRafId !== 0) {
    globalThis.cancelAnimationFrame(progressRafId);
    progressRafId = 0;
  }
  progressController?.abort();
  progressController = null;
  cachedBar = null;
}

export function initScrollProgress(): void {
  if (typeof document === "undefined") {
    return;
  }
  teardownScrollProgress();

  const track = document.querySelector<HTMLElement>("#scroll-progress-track");
  const bar = document.querySelector<HTMLElement>("#scroll-progress-bar");
  const needsJsProgress = bar !== null && !supportsScrollTimeline();
  if (!track && !needsJsProgress) {
    return;
  }

  progressController = new AbortController();
  const { signal } = progressController;

  if (track) {
    bindTrackScrubbing(track, signal);
  }

  if (!needsJsProgress) {
    return;
  }

  cachedBar = bar;
  bar.style.transformOrigin = "top center";
  updateProgress();
  globalThis.addEventListener("scroll", onScroll, { passive: true, signal });
  globalThis.addEventListener("resize", onScroll, { passive: true, signal });
}
