import { isReducedMotionPreferred, MAX_DT_SECONDS, MS_PER_SECOND } from "./scroll-loop.ts";

const SETTLE_EPSILON = 0.0015;
const CLICK_SPY_SUPPRESS_MS = 600;
const PROXIMITY_RADIUS_PX = 100;
const SMOOTHING_TAU_SECONDS = 0.1;
const NON_NEGATIVE_INT_PATTERN = /^\d+$/u;

function smoothstep(progress: number): number {
  return progress * progress * (3 - 2 * progress);
}

export function parseLineIndex(raw: string | undefined): number | null {
  const trimmed = raw?.trim() ?? "";
  if (!NON_NEGATIVE_INT_PATTERN.test(trimmed)) {
    return null;
  }
  const parsed = Number(trimmed);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

function findClosestSidebarLink(target: EventTarget | null): HTMLAnchorElement | null {
  return target instanceof Element
    ? target.closest<HTMLAnchorElement>("a.line-sidebar_link")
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

export function registerLineSidebar(): void {
  if (
    typeof HTMLElement === "undefined" ||
    typeof customElements === "undefined" ||
    customElements.get("line-sidebar-nav")
  ) {
    return;
  }

  class LineSidebarNavElement extends HTMLElement {
    private activeIndex = 0;
    private controller: AbortController | null = null;
    private currentEffects: number[] = [];
    private items: HTMLLIElement[] = [];
    private lastFrameTime = 0;
    private links: HTMLAnchorElement[] = [];
    private observer: IntersectionObserver | null = null;
    private rafId: number | null = null;
    private suppressSpyUntil = 0;
    private targets: number[] = [];

    private teardown(): void {
      this.controller?.abort();
      this.controller = null;
      this.observer?.disconnect();
      this.observer = null;
      if (this.rafId !== null) {
        globalThis.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    private syncAriaCurrent(): void {
      for (const [index, link] of this.links.entries()) {
        link.removeAttribute("aria-current");
        if (this.activeIndex === index) {
          link.setAttribute("aria-current", "location");
        }
      }
    }

    private applyEffectsImmediately(): void {
      for (const [index, item] of this.items.entries()) {
        const target = Math.max(this.targets[index] ?? 0, this.activeIndex === index ? 1 : 0);
        this.currentEffects[index] = target;
        item.style.setProperty("--effect", target.toFixed(4));
      }
    }

    private readonly runFrame = (now: number): void => {
      const dt = Math.min(Math.max(0, (now - this.lastFrameTime) / MS_PER_SECOND), MAX_DT_SECONDS);
      this.lastFrameTime = now;
      const k = 1 - Math.exp(-dt / SMOOTHING_TAU_SECONDS);

      let moving = false;
      for (const [index, item] of this.items.entries()) {
        const target = Math.max(this.targets[index] ?? 0, this.activeIndex === index ? 1 : 0);
        const cur = this.currentEffects[index] ?? 0;
        const next = cur + (target - cur) * k;
        const settled = Math.abs(target - next) < SETTLE_EPSILON;
        const value = settled ? target : next;
        this.currentEffects[index] = value;
        item.style.setProperty("--effect", value.toFixed(4));
        if (!settled) {
          moving = true;
        }
      }

      this.rafId = moving ? globalThis.requestAnimationFrame(this.runFrame) : null;
    };

    private startLoop(): void {
      if (isReducedMotionPreferred()) {
        if (this.rafId !== null) {
          globalThis.cancelAnimationFrame(this.rafId);
          this.rafId = null;
        }
        this.applyEffectsImmediately();
        return;
      }
      if (this.rafId !== null) {
        return;
      }
      this.lastFrameTime = performance.now();
      this.rafId = globalThis.requestAnimationFrame(this.runFrame);
    }

    private setActiveIndex(nextIndex: number): void {
      if (this.activeIndex === nextIndex) {
        return;
      }
      this.activeIndex = nextIndex;
      this.syncAriaCurrent();
      this.startLoop();
    }

    private readonly clearProximityTargets = (): void => {
      this.targets.fill(0);
      this.startLoop();
    };

    private bindListEvents(listEl: HTMLUListElement, signal: AbortSignal): void {
      listEl.addEventListener(
        "pointermove",
        (event) => {
          const listRect = listEl.getBoundingClientRect();
          const pointerY = event.clientY - listRect.top;
          for (const [index, item] of this.items.entries()) {
            const center = item.offsetTop + item.offsetHeight / 2;
            const distance = Math.abs(pointerY - center);
            this.targets[index] = smoothstep(Math.max(0, 1 - distance / PROXIMITY_RADIUS_PX));
          }
          this.startLoop();
        },
        { signal },
      );

      listEl.addEventListener("pointerleave", this.clearProximityTargets, { signal });

      listEl.addEventListener(
        "focusin",
        (event) => {
          const index = parseLineIndex(findClosestSidebarLink(event.target)?.dataset["lineIndex"]);
          if (index === null || index >= this.items.length) {
            return;
          }
          this.targets.fill(0);
          this.targets[index] = 1;
          this.startLoop();
        },
        { signal },
      );

      listEl.addEventListener(
        "focusout",
        (event) => {
          if (event.relatedTarget instanceof Node && listEl.contains(event.relatedTarget)) {
            return;
          }
          this.clearProximityTargets();
        },
        { signal },
      );

      listEl.addEventListener(
        "click",
        (event) => {
          const index = parseLineIndex(findClosestSidebarLink(event.target)?.dataset["lineIndex"]);
          if (index === null || index >= this.links.length) {
            return;
          }
          this.suppressSpyUntil = performance.now() + CLICK_SPY_SUPPRESS_MS;
          this.setActiveIndex(index);
        },
        { signal },
      );
    }

    private setupScrollSpy(): void {
      const sectionMap = collectSectionMap(this.links);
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

          if (performance.now() < this.suppressSpyUntil || visibleIndices.size === 0) {
            return;
          }
          const bestIndex = pickTopmostVisibleSection(sectionMap, visibleIndices);
          if (bestIndex !== null) {
            this.setActiveIndex(bestIndex);
          }
        },
        { rootMargin: "-18% 0px -62% 0px", threshold: [0, 0.25, 0.5] },
      );

      for (const el of sectionMap.keys()) {
        observer.observe(el);
      }
      this.observer = observer;
    }

    public connectedCallback(): void {
      this.teardown();

      const listEl = this.querySelector<HTMLUListElement>("ul.line-sidebar_list");
      this.items = [...this.querySelectorAll<HTMLLIElement>("li.line-sidebar_item")];
      this.links = [...this.querySelectorAll<HTMLAnchorElement>("a.line-sidebar_link")];

      if (!listEl || this.items.length === 0 || this.links.length === 0) {
        return;
      }

      const controller = new AbortController();
      this.controller = controller;
      if (typeof globalThis.matchMedia === "function") {
        globalThis.matchMedia("(prefers-reduced-motion: reduce)").addEventListener(
          "change",
          () => {
            this.startLoop();
          },
          { signal: controller.signal },
        );
      }
      this.targets = Array.from({ length: this.items.length }, () => 0);
      this.currentEffects = Array.from({ length: this.items.length }, () => 0);
      this.activeIndex = 0;

      this.bindListEvents(listEl, controller.signal);
      this.setupScrollSpy();
      this.syncAriaCurrent();
      this.applyEffectsImmediately();
    }

    public disconnectedCallback(): void {
      this.teardown();
    }
  }

  customElements.define("line-sidebar-nav", LineSidebarNavElement);
}

registerLineSidebar();
