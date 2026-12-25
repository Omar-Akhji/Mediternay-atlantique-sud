export const MAX_DT_SECONDS = 0.05;
export const MS_PER_SECOND = 1000;
const LERP_DECAY = 12;
const DESKTOP_MIN_WIDTH = 1024;

export function isDesktopStickyEligible(minHeight: number): boolean {
  return globalThis.innerWidth >= DESKTOP_MIN_WIDTH && globalThis.innerHeight >= minHeight;
}

export interface ScrollLoopHooks {
  readonly collect: (
    observe: (el: HTMLElement, onVisible: (visible: boolean) => void) => void,
    signal: AbortSignal,
    schedule: () => void,
  ) => number;
  readonly onScroll?: (scrollY: number, now: number) => void;
  readonly reset: () => void;
  readonly step: (alpha: number, dt: number) => boolean;
}

export function isReducedMotionPreferred(): boolean {
  return (
    typeof globalThis.matchMedia === "function" &&
    globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export interface PageLifecycleOptions {
  readonly guard?: () => boolean;
  readonly init: () => void;
  readonly teardown?: () => void;
}

function isDocumentPrerendering(): boolean {
  return "prerendering" in document && Reflect.get(document, "prerendering") === true;
}

/**
 * Shared client script bootstrap handling Speculation Rules prerendering,
 * `DOMContentLoaded`, and bfcache `pagehide`/`pageshow` teardown & re-init.
 * Returns a disposer that removes all registered lifecycle listeners.
 */
export function bindPageLifecycle(options: PageLifecycleOptions): () => void {
  if (typeof document === "undefined") {
    return () => {
      // No-op in non-DOM runtimes.
    };
  }
  if (options.guard && !options.guard()) {
    return () => {
      // Skipped by feature guard.
    };
  }

  const controller = new AbortController();
  const { signal } = controller;

  if (isDocumentPrerendering()) {
    document.addEventListener("prerenderingchange", options.init, { once: true, signal });
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", options.init, { once: true, signal });
  } else {
    options.init();
  }

  if (options.teardown) {
    globalThis.addEventListener("pagehide", options.teardown, { signal });
  }
  globalThis.addEventListener(
    "pageshow",
    (event: PageTransitionEvent) => {
      if (event.persisted) {
        options.init();
      }
    },
    { signal },
  );

  return () => {
    controller.abort();
    options.teardown?.();
  };
}

function processIntersectionEntries(
  entries: readonly IntersectionObserverEntry[],
  visibilityHandlers: ReadonlyMap<HTMLElement, (visible: boolean) => void>,
): boolean {
  let anyVisible = false;
  for (const entry of entries) {
    if (!(entry.target instanceof HTMLElement)) {
      continue;
    }
    const handler = visibilityHandlers.get(entry.target);
    if (!handler) {
      continue;
    }
    handler(entry.isIntersecting);
    if (entry.isIntersecting) {
      anyVisible = true;
    }
  }
  return anyVisible;
}

export interface ScrollLoopController {
  readonly init: () => void;
  readonly schedule: () => void;
  readonly teardown: () => void;
}

/**
 * Shared scroll-driven animation lifecycle (IntersectionObserver, rAF lerp, prefers-reduced-motion,
 * and bfcache pagehide/pageshow recovery). Returns `{ init, teardown }` without registering global
 * listeners so callers bind lifecycle explicitly via `bindPageLifecycle(loop)`.
 */
export function createScrollLoop(hooks: ScrollLoopHooks): ScrollLoopController {
  let lifecycleController: AbortController | null = null;
  let motionController: AbortController | null = null;
  let observer: IntersectionObserver | null = null;
  let rafId = 0;
  let lastFrameTime = 0;
  const visibilityHandlers = new Map<HTMLElement, (visible: boolean) => void>();

  function stepFrame(now: number): void {
    rafId = 0;
    const dt = lastFrameTime
      ? Math.min(MAX_DT_SECONDS, Math.max(0, (now - lastFrameTime) / MS_PER_SECOND))
      : 0.016;
    lastFrameTime = now;
    const alpha = 1 - Math.exp(-LERP_DECAY * dt);

    if (hooks.step(alpha, dt)) {
      rafId = globalThis.requestAnimationFrame(stepFrame);
    } else {
      lastFrameTime = 0;
    }
  }

  function schedule(): void {
    if (rafId !== 0 || isReducedMotionPreferred()) {
      return;
    }
    rafId = globalThis.requestAnimationFrame(stepFrame);
  }

  function cleanup(): void {
    if (rafId !== 0) {
      globalThis.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastFrameTime = 0;
    observer?.disconnect();
    observer = null;
    visibilityHandlers.clear();
    lifecycleController?.abort();
    lifecycleController = null;
    hooks.reset();
  }

  function teardown(): void {
    if (typeof document === "undefined") {
      return;
    }
    motionController?.abort();
    motionController = null;
    cleanup();
  }

  function handleScroll(): void {
    if (hooks.onScroll) {
      const scrollY = globalThis.scrollY || document.documentElement.scrollTop || 0;
      hooks.onScroll(scrollY, performance.now());
    }
    schedule();
  }

  function bindMotionWatcher(onRestore: () => void): void {
    if (typeof globalThis.matchMedia !== "function") {
      return;
    }
    motionController?.abort();
    motionController = new AbortController();
    globalThis.matchMedia("(prefers-reduced-motion: reduce)").addEventListener(
      "change",
      (event: MediaQueryListEvent) => {
        if (event.matches) {
          cleanup();
        } else {
          onRestore();
        }
      },
      { signal: motionController.signal },
    );
  }

  function init(): void {
    if (typeof document === "undefined") {
      return;
    }
    cleanup();
    bindMotionWatcher(init);

    if (isReducedMotionPreferred()) {
      return;
    }

    lifecycleController = new AbortController();
    const { signal } = lifecycleController;

    observer = new IntersectionObserver(
      (entries) => {
        if (processIntersectionEntries(entries, visibilityHandlers)) {
          schedule();
        }
      },
      { root: null, rootMargin: "200px 0px", threshold: 0 },
    );

    const observe = (el: HTMLElement, onVisible: (visible: boolean) => void): void => {
      visibilityHandlers.set(el, onVisible);
      observer?.observe(el);
    };

    const count = hooks.collect(observe, signal, schedule);
    if (count === 0) {
      cleanup();
      return;
    }

    globalThis.addEventListener("scroll", handleScroll, { passive: true, signal });
    globalThis.addEventListener("resize", schedule, { passive: true, signal });
    schedule();
  }

  return { init, schedule, teardown };
}
