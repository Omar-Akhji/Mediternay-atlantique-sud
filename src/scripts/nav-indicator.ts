const DEFAULT_ROOT_FONT_SIZE = 16;
const LEAVE_DELAY_MS = 120;

interface MenuIndicatorState {
  activeLink: HTMLAnchorElement | null;
  hoveredLink: HTMLAnchorElement | null;
  isVisible: boolean;
  leaveTimer: ReturnType<typeof globalThis.setTimeout> | null;
  resizeRaf: number;
}

function supportsNativeAnchor(): boolean {
  return (
    typeof CSS !== "undefined"
    && CSS.supports("left", "anchor(left)")
    && CSS.supports("selector(:has(*))")
  );
}

interface MenuIndicatorContext {
  readonly indicator: HTMLElement;
  readonly links: readonly HTMLAnchorElement[];
  readonly menu: HTMLElement;
  readonly state: MenuIndicatorState;
}

function getRootFontSize(): number {
  const raw = globalThis.getComputedStyle(document.documentElement).fontSize;
  const parsed = Number(raw.endsWith("px") ? raw.slice(0, -2) : raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_ROOT_FONT_SIZE;
}

function findActiveLink(menu: HTMLElement): HTMLAnchorElement | null {
  return menu.querySelector<HTMLAnchorElement>(
    'a.nav_link[aria-current="page"], a.nav_link[aria-current="true"], a.nav_link[data-active="section"]',
  );
}

function moveIndicatorTo(
  ctx: MenuIndicatorContext,
  target: HTMLAnchorElement | null,
  immediate = false,
): void {
  const { menu, indicator, links, state } = ctx;
  const next = target ?? state.activeLink;
  const menuRect = menu.getBoundingClientRect();

  for (const link of links) {
    if (next && link === next) {
      link.dataset["indicator"] = "true";
    } else {
      delete link.dataset["indicator"];
    }
  }

  if (!next || next.offsetWidth === 0) {
    delete indicator.dataset["visible"];
    state.isVisible = false;
    return;
  }

  const rect = next.getBoundingClientRect();
  const rootFontSize = getRootFontSize();
  const x = rect.left - menuRect.left;
  const y = rect.top - menuRect.top;
  const prefersReduced = globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;

  indicator.toggleAttribute("data-immediate", immediate || !state.isVisible || prefersReduced);
  indicator.style.setProperty("--indicator-x", `${x / rootFontSize}rem`);
  indicator.style.setProperty("--indicator-y", `${y / rootFontSize}rem`);
  indicator.style.setProperty("--indicator-w", `${rect.width / rootFontSize}rem`);
  indicator.style.setProperty("--indicator-h", `${rect.height / rootFontSize}rem`);
  indicator.dataset["visible"] = "true";
  state.isVisible = true;
}

function findClosestNavLink(target: EventTarget | null): HTMLAnchorElement | null {
  return target instanceof Element ? target.closest<HTMLAnchorElement>("a.nav_link") : null;
}

function bindMenuIndicator(menu: HTMLElement, signal: AbortSignal): void {
  const indicator = menu.querySelector<HTMLElement>("[data-nav-indicator]");
  if (!indicator || menu.dataset["navBound"] === "true") {
    return;
  }
  menu.dataset["navBound"] = "true";

  const links = [...menu.querySelectorAll<HTMLAnchorElement>("a.nav_link")];
  const state: MenuIndicatorState = {
    activeLink: findActiveLink(menu),
    hoveredLink: null,
    isVisible: false,
    leaveTimer: null,
    resizeRaf: 0,
  };

  const ctx: MenuIndicatorContext = { menu, indicator, links, state };
  const move = (target: HTMLAnchorElement | null, immediate = false): void => {
    moveIndicatorTo(ctx, target, immediate);
  };

  move(state.activeLink, true);

  menu.addEventListener(
    "pointerover",
    (event) => {
      if (event.pointerType === "touch") {
        return;
      }
      if (state.leaveTimer !== null) {
        globalThis.clearTimeout(state.leaveTimer);
        state.leaveTimer = null;
      }
      const link = findClosestNavLink(event.target);
      if (!link || link === state.hoveredLink) {
        return;
      }
      state.hoveredLink = link;
      move(link, false);
    },
    { signal },
  );

  menu.addEventListener(
    "pointerleave",
    (event) => {
      if (event.pointerType === "touch") {
        return;
      }
      if (state.leaveTimer !== null) {
        globalThis.clearTimeout(state.leaveTimer);
      }
      state.leaveTimer = globalThis.setTimeout(() => {
        state.hoveredLink = null;
        move(state.activeLink, false);
      }, LEAVE_DELAY_MS);
    },
    { signal },
  );

  menu.addEventListener(
    "focusin",
    (event) => {
      const link = findClosestNavLink(event.target);
      if (link) {
        move(link, false);
      }
    },
    { signal },
  );

  menu.addEventListener(
    "focusout",
    () => {
      if (!menu.matches(":focus-within")) {
        move(state.hoveredLink ?? state.activeLink, false);
      }
    },
    { signal },
  );

  for (const link of links) {
    link.addEventListener(
      "click",
      () => {
        state.activeLink = link;
        state.hoveredLink = link;
        move(link, false);
      },
      { signal },
    );
  }

  globalThis.addEventListener(
    "resize",
    () => {
      if (state.resizeRaf) {
        globalThis.cancelAnimationFrame(state.resizeRaf);
      }
      state.resizeRaf = globalThis.requestAnimationFrame(() => {
        move(state.hoveredLink ?? state.activeLink, true);
      });
    },
    { passive: true, signal },
  );

  signal.addEventListener(
    "abort",
    () => {
      if (state.leaveTimer !== null) {
        globalThis.clearTimeout(state.leaveTimer);
        state.leaveTimer = null;
      }
      if (state.resizeRaf) {
        globalThis.cancelAnimationFrame(state.resizeRaf);
        state.resizeRaf = 0;
      }
      delete menu.dataset["navBound"];
    },
    { once: true },
  );
}

let navController: AbortController | null = null;

/** Initialize the sliding pill indicator fallback for all `[data-nav-menu]` instances. */
export function initNavIndicators(): void {
  if (typeof document === "undefined" || supportsNativeAnchor()) {
    return;
  }
  navController?.abort();
  navController = new AbortController();
  const { signal } = navController;

  for (const menu of document.querySelectorAll<HTMLElement>("[data-nav-menu]")) {
    bindMenuIndicator(menu, signal);
  }

  globalThis.addEventListener(
    "pagehide",
    () => {
      navController?.abort();
      navController = null;
    },
    { once: true, signal },
  );
}

if (typeof document !== "undefined" && !supportsNativeAnchor()) {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initNavIndicators, { once: true });
  } else {
    initNavIndicators();
  }
}
