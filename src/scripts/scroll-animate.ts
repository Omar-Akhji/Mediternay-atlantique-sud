const REVEAL_CLEANUP_TIMEOUT_MS = 2500;
const MAX_STAGGER_IDX = 5;

let revealObserver: IntersectionObserver | undefined;
let counterObserver: IntersectionObserver | undefined;

function getReducedMotionPreference(): boolean {
  return (
    typeof window !== "undefined"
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
    el.classList.add("is-done");
  }, REVEAL_CLEANUP_TIMEOUT_MS);

  el.addEventListener(
    "animationend",
    () => {
      clearTimeout(cleanupTimer);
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

function animateCounter(el: HTMLElement): void {
  const countToAttr = el.dataset["countTo"];
  const text = el.textContent;
  const match = /\d+/u.exec(text);
  const hasMultipleNumbers =
    match !== null && /\d+/u.test(text.slice(match.index + match[0].length));
  if (!countToAttr && (match === null || hasMultipleNumbers)) {
    return;
  }

  const targetVal = Number(countToAttr ?? match?.[0]);
  if (Number.isNaN(targetVal)) {
    return;
  }

  const prefix = countToAttr || !match ? "" : text.slice(0, match.index);
  const suffix = countToAttr || !match ? "" : text.slice(match.index + match[0].length);

  const durationAttr = el.dataset["countDuration"];
  const duration = durationAttr === undefined ? 1500 : Number(durationAttr);
  const startTime = performance.now();
  const docLang = document.documentElement.lang || "en";

  function tick(now: number): void {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - (1 - progress) ** 3;
    const current = Math.round(eased * targetVal);

    el.textContent = `${prefix}${current.toLocaleString(docLang)}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(tick);
    }
  }

  requestAnimationFrame(tick);
}

function startObserving(): void {
  if (getReducedMotionPreference()) {
    return;
  }

  revealObserver = createRevealObserver();

  // Observe children of [data-stagger] containers (outside hydrated islands)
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

  // Observe standalone [data-animate] elements (outside hydrated islands and stagger parents)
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

  // Optional animated numeric counters
  counterObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) {
          continue;
        }
        if (entry.target instanceof HTMLElement) {
          animateCounter(entry.target);
        }
        counterObserver?.unobserve(entry.target);
      }
    },
    { root: null, rootMargin: "0px 0px -5% 0px", threshold: 0.1 },
  );

  const counterElements = document.querySelectorAll<HTMLElement>(
    "[data-scroll-counter], [data-count-to]",
  );
  for (const el of counterElements) {
    counterObserver.observe(el);
  }
}

function cleanup(): void {
  revealObserver?.disconnect();
  revealObserver = undefined;
  counterObserver?.disconnect();
  counterObserver = undefined;
  document.documentElement.classList.remove("scroll-init");
}

function init(): void {
  cleanup();
  if (!getReducedMotionPreference()) {
    document.documentElement.classList.add("scroll-init");
  }
  startObserving();
}

function isDocumentPrerendering(): boolean {
  return "prerendering" in document && Reflect.get(document, "prerendering") === true;
}

if (isDocumentPrerendering()) {
  document.addEventListener("prerenderingchange", init, { once: true });
} else if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}

globalThis.addEventListener("pagehide", cleanup, { once: true });

export { init as initScrollAnimations };
