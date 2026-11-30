type Falloff = "linear" | "sharp" | "smooth";

const FALLOFF_CURVES: Record<Falloff, (progress: number) => number> = {
  linear: (progress) => progress,
  sharp: (progress) => progress * progress * progress,
  smooth: (progress) => progress * progress * (3 - 2 * progress),
};

function parsePositiveNumber(raw: string | undefined): number {
  if (!raw) {
    return 100;
  }
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? Math.max(parsed, 1) : 100;
}

function parseFalloff(raw: string | undefined): Falloff {
  if (raw === "linear" || raw === "sharp" || raw === "smooth") {
    return raw;
  }
  return "smooth";
}

function parseLineIndex(raw: string | undefined): number | null {
  if (!raw) {
    return null;
  }
  const parsed = Math.trunc(Number(raw));
  return Number.isSafeInteger(parsed) ? parsed : null;
}

function parseDefaultActive(raw: string | undefined, length: number): number | null {
  const parsed = parseLineIndex(raw);
  if (parsed === null || parsed < 0 || parsed >= length) {
    return null;
  }
  return parsed;
}

export class LineSidebarNavElement extends HTMLElement {
  private controller: AbortController | null = null;
  private observer: IntersectionObserver | null = null;
  private rafId: number | null = null;

  public connectedCallback(): void {
    this.controller?.abort();
    this.observer?.disconnect();
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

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
      const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;
      const tau = smoothingMs / 1000;
      const k = 1 - Math.exp(-dt / tau);

      let moving = false;
      for (const [index, item] of items.entries()) {
        const target = Math.max(targets[index] ?? 0, activeIndex === index ? 1 : 0);
        const cur = current[index] ?? 0;
        const next = cur + (target - cur) * k;
        const settled = Math.abs(target - next) < 0.0015;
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
        cancelAnimationFrame(this.rafId);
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
        const focusedLink =
          event.target instanceof Element ?
            event.target.closest<HTMLAnchorElement>("a.line-sidebar_link")
          : null;
        if (!focusedLink) {
          return;
        }
        const idx = parseLineIndex(focusedLink.dataset["lineIndex"]);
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
        const related = event.relatedTarget;
        if (related instanceof Node && listEl.contains(related)) {
          return;
        }
        clearProximityTargets();
      },
      { signal },
    );

    listEl.addEventListener(
      "click",
      (event) => {
        const clickedLink =
          event.target instanceof Element ?
            event.target.closest<HTMLAnchorElement>("a.line-sidebar_link")
          : null;
        if (!clickedLink) {
          return;
        }
        const idx = parseLineIndex(clickedLink.dataset["lineIndex"]);
        if (idx === null) {
          return;
        }
        suppressSpyUntil = performance.now() + 600;
        setActiveIndex(idx);
      },
      { signal },
    );

    const sectionMap = new Map<Element, number>();
    const visibleRatios = new Map<number, number>();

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

    if (sectionMap.size > 0 && "IntersectionObserver" in globalThis) {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const index = sectionMap.get(entry.target);
            if (index === undefined) {
              continue;
            }
            if (entry.isIntersecting) {
              visibleRatios.set(index, entry.intersectionRatio);
            } else {
              visibleRatios.delete(index);
            }
          }

          if (performance.now() < suppressSpyUntil || visibleRatios.size === 0) {
            return;
          }

          let bestIndex: number | null = null;
          let bestTop = Infinity;
          for (const [el, index] of sectionMap) {
            if (!visibleRatios.has(index)) {
              continue;
            }
            const topDist = Math.abs(el.getBoundingClientRect().top);
            if (topDist >= bestTop) {
              continue;
            }
            bestTop = topDist;
            bestIndex = index;
          }
          if (bestIndex !== null) {
            setActiveIndex(bestIndex);
          }
        },
        { rootMargin: "-18% 0px -62% 0px", threshold: [0, 0.25, 0.5] },
      );

      for (const el of sectionMap.keys()) {
        observer.observe(el);
      }
      this.observer = observer;
    }

    syncAriaCurrent();
    applyEffectsImmediately();
  }

  public disconnectedCallback(): void {
    this.controller?.abort();
    this.controller = null;
    this.observer?.disconnect();
    this.observer = null;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}

if (!customElements.get("line-sidebar-nav")) {
  customElements.define("line-sidebar-nav", LineSidebarNavElement);
}
