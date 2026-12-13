type Falloff = "linear" | "sharp" | "smooth";

const MS_PER_SECOND = 1000;
const MAX_DT_SECONDS = 0.05;
const SETTLE_EPSILON = 0.0015;
const CLICK_SPY_SUPPRESS_MS = 600;

const FALLOFF_CURVES: Record<Falloff, (progress: number) => number> = {
  linear: (progress) => progress,
  sharp: (progress) => progress * progress * progress,
  smooth: (progress) => progress * progress * (3 - 2 * progress),
};

export function parsePositiveNumber(raw: string | undefined): number {
  if (!raw) {
    return 100;
  }
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? Math.max(parsed, 1) : 100;
}

export function parseFalloff(raw: string | undefined): Falloff {
  if (raw === "linear" || raw === "sharp" || raw === "smooth") {
    return raw;
  }
  return "smooth";
}

export function parseLineIndex(raw: string | undefined): number | null {
  if (!raw) {
    return null;
  }
  const parsed = Math.trunc(Number(raw));
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export function parseDefaultActive(raw: string | undefined, length: number): number | null {
  const parsed = parseLineIndex(raw);
  if (parsed === null || parsed < 0 || parsed >= length) {
    return null;
  }
  return parsed;
}

function closestSidebarLink(target: EventTarget | null): HTMLAnchorElement | null {
  return target instanceof Element ?
      target.closest<HTMLAnchorElement>("a.line-sidebar_link")
    : null;
}

function collectSectionMap(links: readonly HTMLAnchorElement[]): Map<Element, number> {
  const sectionMap = new Map<Element, number>();
  for (const [index, link] of links.entries()) {
    const sectionId = link.dataset["sectionId"];
    if (!sectionId) {
      continue;
    }
    const targetEl = document.querySelector(`#${CSS.escape(sectionId)}`);
    if (targetEl) {
      sectionMap.set(targetEl, index);
    }
  }
  return sectionMap;
}

function pickTopmostVisibleSection(
  sectionMap: ReadonlyMap<Element, number>,
  visibleIndices: ReadonlySet<number>,
): number | null {
  let bestIndex: number | null = null;
  let bestTop = Infinity;
  for (const [el, index] of sectionMap) {
    if (!visibleIndices.has(index)) {
      continue;
    }
    const topDist = Math.abs(el.getBoundingClientRect().top);
    if (topDist >= bestTop) {
      continue;
    }
    bestTop = topDist;
    bestIndex = index;
  }
  return bestIndex;
}

export class LineSidebarNavElement extends HTMLElement {
  private controller: AbortController | null = null;
  private observer: IntersectionObserver | null = null;
  private rafId: number | null = null;

  private teardown(): void {
    this.controller?.abort();
    this.controller = null;
    this.observer?.disconnect();
    this.observer = null;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public connectedCallback(): void {
    this.teardown();

    const controller = new AbortController();
    this.controller = controller;
    const { signal } = controller;

    const listEl = this.querySelector<HTMLUListElement>("ul.line-sidebar_list");
    const items = [...this.querySelectorAll<HTMLLIElement>("li.line-sidebar_item")];
    const links = [...this.querySelectorAll<HTMLAnchorElement>("a.line-sidebar_link")];

    if (!listEl || items.length === 0 || links.length === 0) {
      return;
    }

    const proximityRadius = parsePositiveNumber(this.dataset["proximityRadius"]);
    const smoothingMs = parsePositiveNumber(this.dataset["smoothing"]);
    const ease = FALLOFF_CURVES[parseFalloff(this.dataset["falloff"])];
    const reducedMotionQuery = globalThis.matchMedia("(prefers-reduced-motion: reduce)");

    const targets = Array.from({ length: items.length }, () => 0);
    const current = Array.from({ length: items.length }, () => 0);
    let activeIndex = parseDefaultActive(this.dataset["defaultActive"], items.length);
    let lastFrameTime = 0;
    let suppressSpyUntil = 0;

    const syncAriaCurrent = (): void => {
      for (const [index, link] of links.entries()) {
        link.removeAttribute("aria-current");
        if (activeIndex === index) {
          link.setAttribute("aria-current", "location");
        }
      }
    };

    const applyEffectsImmediately = (): void => {
      for (const [index, item] of items.entries()) {
        const target = Math.max(targets[index] ?? 0, activeIndex === index ? 1 : 0);
        current[index] = target;
        item.style.setProperty("--effect", target.toFixed(4));
      }
    };

    const runFrame = (now: number): void => {
      const dt = Math.min(Math.max(0, (now - lastFrameTime) / MS_PER_SECOND), MAX_DT_SECONDS);
      lastFrameTime = now;
      const tau = smoothingMs / MS_PER_SECOND;
      const k = 1 - Math.exp(-dt / tau);

      let moving = false;
      for (const [index, item] of items.entries()) {
        const target = Math.max(targets[index] ?? 0, activeIndex === index ? 1 : 0);
        const cur = current[index] ?? 0;
        const next = cur + (target - cur) * k;
        const settled = Math.abs(target - next) < SETTLE_EPSILON;
        const value = settled ? target : next;
        current[index] = value;
        item.style.setProperty("--effect", value.toFixed(4));
        if (!settled) {
          moving = true;
        }
      }

      this.rafId = moving ? requestAnimationFrame(runFrame) : null;
    };

    const startLoop = (): void => {
      if (reducedMotionQuery.matches) {
        if (this.rafId !== null) {
          cancelAnimationFrame(this.rafId);
          this.rafId = null;
        }
        applyEffectsImmediately();
        return;
      }
      if (this.rafId !== null) {
        return;
      }
      lastFrameTime = performance.now();
      this.rafId = requestAnimationFrame(runFrame);
    };

    const setActiveIndex = (nextIndex: number | null): void => {
      if (activeIndex === nextIndex) {
        return;
      }
      activeIndex = nextIndex;
      syncAriaCurrent();
      startLoop();
    };

    const clearProximityTargets = (): void => {
      targets.fill(0);
      startLoop();
    };

    listEl.addEventListener(
      "pointermove",
      (event) => {
        const listRect = listEl.getBoundingClientRect();
        const pointerY = event.clientY - listRect.top;
        for (const [index, item] of items.entries()) {
          const center = item.offsetTop + item.offsetHeight / 2;
          const distance = Math.abs(pointerY - center);
          targets[index] = ease(Math.max(0, 1 - distance / proximityRadius));
        }
        startLoop();
      },
      { signal },
    );

    listEl.addEventListener("pointerleave", clearProximityTargets, { signal });

    listEl.addEventListener(
      "focusin",
      (event) => {
        const idx = parseLineIndex(closestSidebarLink(event.target)?.dataset["lineIndex"]);
        if (idx === null) {
          return;
        }
        targets.fill(0);
        targets[idx] = 1;
        startLoop();
      },
      { signal },
    );

    listEl.addEventListener(
      "focusout",
      (event) => {
        if (event.relatedTarget instanceof Node && listEl.contains(event.relatedTarget)) {
          return;
        }
        clearProximityTargets();
      },
      { signal },
    );

    listEl.addEventListener(
      "click",
      (event) => {
        const idx = parseLineIndex(closestSidebarLink(event.target)?.dataset["lineIndex"]);
        if (idx === null) {
          return;
        }
        suppressSpyUntil = performance.now() + CLICK_SPY_SUPPRESS_MS;
        setActiveIndex(idx);
      },
      { signal },
    );

    this.setupScrollSpy(links, () => performance.now() < suppressSpyUntil, setActiveIndex);
    syncAriaCurrent();
    applyEffectsImmediately();
  }

  private setupScrollSpy(
    links: readonly HTMLAnchorElement[],
    isSuppressed: () => boolean,
    onActiveChange: (index: number) => void,
  ): void {
    const sectionMap = collectSectionMap(links);
    if (sectionMap.size === 0 || !("IntersectionObserver" in globalThis)) {
      return;
    }

    const visibleIndices = new Set<number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const index = sectionMap.get(entry.target);
          if (index === undefined) {
            continue;
          }
          if (entry.isIntersecting) {
            visibleIndices.add(index);
          } else {
            visibleIndices.delete(index);
          }
        }

        if (isSuppressed() || visibleIndices.size === 0) {
          return;
        }
        const bestIndex = pickTopmostVisibleSection(sectionMap, visibleIndices);
        if (bestIndex !== null) {
          onActiveChange(bestIndex);
        }
      },
      { rootMargin: "-18% 0px -62% 0px", threshold: [0, 0.25, 0.5] },
    );

    for (const el of sectionMap.keys()) {
      observer.observe(el);
    }
    this.observer = observer;
  }

  public disconnectedCallback(): void {
    this.teardown();
  }
}

if (typeof customElements !== "undefined" && !customElements.get("line-sidebar-nav")) {
  customElements.define("line-sidebar-nav", LineSidebarNavElement);
}
