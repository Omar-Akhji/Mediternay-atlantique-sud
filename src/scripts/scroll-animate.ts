import { bindPageLifecycle, isReducedMotionPreferred } from "./scroll-loop.ts";

const REVEAL_CLEANUP_TIMEOUT_MS = 2500;
const MAX_STAGGER_IDX = 5;

let revealObserver: IntersectionObserver | undefined;
let revealController: AbortController | undefined;
const activeRevealTimers = new Map<ReturnType<typeof globalThis.setTimeout>, HTMLElement>();

function markVisible(el: HTMLElement, signal: AbortSignal, batchIndex?: number): void {
  if (el.classList.contains("is-visible")) {
    return;
  }
  if (batchIndex !== undefined && batchIndex > 0) {
    el.dataset["staggerIdx"] = String(Math.min(batchIndex, MAX_STAGGER_IDX));
  }
  el.classList.add("is-visible");

  const cleanupTimer = globalThis.setTimeout(() => {
    activeRevealTimers.delete(cleanupTimer);
    el.classList.add("is-done");
  }, REVEAL_CLEANUP_TIMEOUT_MS);
  activeRevealTimers.set(cleanupTimer, el);

  el.addEventListener(
    "animationend",
    () => {
      globalThis.clearTimeout(cleanupTimer);
      activeRevealTimers.delete(cleanupTimer);
      el.classList.add("is-done");
    },
    { once: true, signal },
  );
}

function createRevealObserver(signal: AbortSignal): IntersectionObserver {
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
          const index = parentCounts.get(parent) ?? 0;
          parentCounts.set(parent, index + 1);
          markVisible(el, signal, index);
        } else {
          markVisible(el, signal);
        }
        revealObserver?.unobserve(el);
      }
    },
    { root: null, rootMargin: "0px 0px -2% 0px", threshold: 0.01 },
  );
}

function startObserving(): void {
  if (isReducedMotionPreferred()) {
    return;
  }

  revealController = new AbortController();
  revealObserver = createRevealObserver(revealController.signal);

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
  revealController?.abort();
  revealController = undefined;
  revealObserver?.disconnect();
  revealObserver = undefined;
  for (const [timer, el] of activeRevealTimers) {
    globalThis.clearTimeout(timer);
    el.classList.add("is-done");
  }
  activeRevealTimers.clear();
  document.documentElement.classList.remove("scroll-init");
}

export function initScrollAnimations(): void {
  if (typeof document === "undefined") {
    return;
  }
  cleanup();
  if (!isReducedMotionPreferred()) {
    document.documentElement.classList.add("scroll-init");
  }
  startObserving();
}

bindPageLifecycle({ init: initScrollAnimations, teardown: cleanup });
