const REVEAL_CLEANUP_TIMEOUT_MS = 2500;
const MAX_STAGGER_IDX = 5;

let revealObserver: IntersectionObserver | undefined;
const activeRevealTimers = new Set<ReturnType<typeof globalThis.setTimeout>>();

function isReducedMotionPreferred(): boolean {
  return (
    typeof globalThis.matchMedia === "function"
    && globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function markVisible(el: HTMLElement, batchIdx?: number): void {
  if (el.classList.contains("is-visible")) {
    return;
  }
  if (batchIdx !== undefined && batchIdx > 0) {
    el.dataset["staggerIdx"] = String(Math.min(batchIdx, MAX_STAGGER_IDX));
  }
  el.classList.add("is-visible");

  const cleanupTimer = globalThis.setTimeout(() => {
    activeRevealTimers.delete(cleanupTimer);
    el.classList.add("is-done");
  }, REVEAL_CLEANUP_TIMEOUT_MS);
  activeRevealTimers.add(cleanupTimer);

  el.addEventListener(
    "animationend",
    () => {
      globalThis.clearTimeout(cleanupTimer);
      activeRevealTimers.delete(cleanupTimer);
      el.classList.add("is-done");
    },
    { once: true },
  );
}

function createRevealObserver(): IntersectionObserver {
  return new IntersectionObserver(
    (entries) => {
      // Group simultaneously entering stagger siblings by parent so each scrolled row starts at 0ms
      const parentCounts = new Map<Element, number>();

      for (const entry of entries) {
        if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) {
          continue;
        }
        const el = entry.target;
        const parent = el.parentElement;
        if (parent !== null && "stagger" in parent.dataset) {
          const idx = parentCounts.get(parent) ?? 0;
          parentCounts.set(parent, idx + 1);
          markVisible(el, idx);
        } else {
          markVisible(el);
        }
        revealObserver?.unobserve(el);
      }
    },
    { root: null, rootMargin: "0px 0px -6% 0px", threshold: 0.08 },
  );
}

function startObserving(): void {
  if (isReducedMotionPreferred()) {
    return;
  }

  revealObserver = createRevealObserver();

  const staggerGroups = document.querySelectorAll<HTMLElement>("[data-stagger]");
  for (const group of staggerGroups) {
    const children = [...group.children].filter(
      (child): child is HTMLElement => child instanceof HTMLElement,
    );
    for (const child of children) {
      if (!child.closest("astro-island")) {
        revealObserver.observe(child);
      }
    }
  }

  const revealElements = document.querySelectorAll<HTMLElement>("[data-animate]");
  for (const el of revealElements) {
    if (el.closest("astro-island")) {
      continue;
    }
    const parent = el.parentElement;
    if (parent !== null && "stagger" in parent.dataset) {
      continue;
    }
    revealObserver.observe(el);
  }
}

function cleanup(): void {
  revealObserver?.disconnect();
  revealObserver = undefined;
  for (const timer of activeRevealTimers) {
    globalThis.clearTimeout(timer);
  }
  activeRevealTimers.clear();
  document.documentElement.classList.remove("scroll-init");
}

function init(): void {
  if (typeof document === "undefined") {
    return;
  }
  cleanup();
  if (!isReducedMotionPreferred()) {
    document.documentElement.classList.add("scroll-init");
  }
  startObserving();
}

function isDocumentPrerendering(): boolean {
  return "prerendering" in document && Reflect.get(document, "prerendering") === true;
}

if (typeof document !== "undefined") {
  if (isDocumentPrerendering()) {
    document.addEventListener("prerenderingchange", init, { once: true });
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }

  globalThis.addEventListener("pagehide", cleanup);
  globalThis.addEventListener("pageshow", (event: PageTransitionEvent) => {
    if (event.persisted) {
      init();
    }
  });
}

export { init as initScrollAnimations };
