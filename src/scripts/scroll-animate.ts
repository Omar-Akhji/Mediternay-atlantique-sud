const REVEAL_CLEANUP_TIMEOUT_MS = 1600;
const DEFAULT_STAGGER_STEP_MS = 50;
const MAX_STAGGER_DELAY_MS = 300;

let revealObserver: IntersectionObserver | undefined;
let counterObserver: IntersectionObserver | undefined;

function getReducedMotionPreference(): boolean {
  return (
    typeof window !== "undefined"
    && globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function markVisible(el: HTMLElement): void {
  if (el.classList.contains("is-visible")) {
    return;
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
      for (const entry of entries) {
        if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) {
          continue;
        }
        markVisible(entry.target);
        revealObserver?.unobserve(entry.target);
      }
    },
    { root: null, rootMargin: "0px 0px -6% 0px", threshold: 0.06 },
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

  // Assign stagger delays to children of [data-stagger] containers
  const staggerGroups = document.querySelectorAll<HTMLElement>("[data-stagger]");
  for (const group of staggerGroups) {
    const stepMs = Number(group.dataset["staggerStep"] ?? DEFAULT_STAGGER_STEP_MS);
    const children = [...group.children].filter(
      (child): child is HTMLElement => child instanceof HTMLElement,
    );
    for (const [idx, child] of children.entries()) {
      if (!child.style.getPropertyValue("--animate-delay")) {
        const delay = Math.min(idx * stepMs, MAX_STAGGER_DELAY_MS);
        child.style.setProperty("--animate-delay", `${delay}ms`);
      }
      if (!child.closest("astro-island")) {
        revealObserver.observe(child);
      }
    }
  }

  // Observe standalone [data-animate] elements (outside hydrated islands)
  const revealElements = document.querySelectorAll<HTMLElement>("[data-animate]");
  for (const el of revealElements) {
    if (el.closest("astro-island")) {
      continue;
    }
    const explicitDelay = el.dataset["delay"];
    if (explicitDelay) {
      el.style.setProperty("--animate-delay", `${Number(explicitDelay)}ms`);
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
