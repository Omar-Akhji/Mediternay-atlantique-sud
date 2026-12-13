let ticking = false;
let progressController: AbortController | null = null;

function supportsScrollTimeline(): boolean {
  return typeof CSS !== "undefined" && CSS.supports("animation-timeline", "scroll()");
}

function updateProgress(): void {
  const bar = document.querySelector<HTMLElement>("#scroll-progress-bar");
  if (!bar) {
    ticking = false;
    return;
  }

  const doc = document.documentElement;
  const totalHeight = doc.scrollHeight - window.innerHeight;

  if (totalHeight <= 0) {
    bar.style.transformOrigin = "top center";
    bar.style.transform = "scaleY(0)";
    bar.style.opacity = "0";
    ticking = false;
    return;
  }

  const scrollY = window.scrollY || doc.scrollTop || 0;
  const progress = Math.min(Math.max(scrollY / totalHeight, 0), 1);

  bar.style.transformOrigin = "top center";
  bar.style.transform = `scaleY(${progress})`;
  bar.style.opacity = progress > 0.001 ? "1" : "0";
  ticking = false;
}

function onScroll(): void {
  if (ticking) {
    return;
  }
  globalThis.requestAnimationFrame(updateProgress);
  ticking = true;
}

function scrollToPointer(track: HTMLElement, clientY: number, smooth: boolean): void {
  const rect = track.getBoundingClientRect();
  const ratio = Math.min(Math.max((clientY - rect.top) / Math.max(1, rect.height), 0), 1);
  const doc = document.documentElement;
  const targetScroll = ratio * Math.max(0, doc.scrollHeight - window.innerHeight);
  const prefersReduced = globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: targetScroll, behavior: smooth && !prefersReduced ? "smooth" : "auto" });
}

function bindTrackScrubbing(track: HTMLElement, signal: AbortSignal): void {
  let dragging = false;

  const stopDragging = (event?: PointerEvent): void => {
    if (!dragging) {
      return;
    }
    dragging = false;
    if (event && track.hasPointerCapture(event.pointerId)) {
      track.releasePointerCapture(event.pointerId);
    }
  };

  track.addEventListener(
    "pointerdown",
    (event: PointerEvent) => {
      dragging = true;
      track.setPointerCapture(event.pointerId);
      scrollToPointer(track, event.clientY, true);
    },
    { signal },
  );

  track.addEventListener(
    "pointermove",
    (event: PointerEvent) => {
      if (dragging) {
        scrollToPointer(track, event.clientY, false);
      }
    },
    { signal },
  );

  track.addEventListener("pointerup", stopDragging, { signal });
  track.addEventListener("pointercancel", stopDragging, { signal });
  track.addEventListener("lostpointercapture", stopDragging, { signal });
  window.addEventListener(
    "blur",
    () => {
      stopDragging();
    },
    { signal },
  );
}

function initScrollProgress(): void {
  if (typeof document === "undefined") {
    return;
  }
  progressController?.abort();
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
  window.addEventListener("scroll", onScroll, { passive: true, signal });
  window.addEventListener("resize", onScroll, { passive: true, signal });
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initScrollProgress, { once: true });
  } else {
    initScrollProgress();
  }

  globalThis.addEventListener(
    "pagehide",
    () => {
      progressController?.abort();
      progressController = null;
      ticking = false;
    },
    { once: true },
  );
}

export { initScrollProgress };
