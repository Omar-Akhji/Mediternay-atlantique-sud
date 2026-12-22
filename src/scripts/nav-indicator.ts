import { parsePx } from "@/utils/math.ts";

import { isReducedMotionPreferred } from "./scroll-loop.ts";

const DEFAULT_ROOT_FONT_SIZE = 16;
const LEAVE_DELAY_MS = 120;

interface MenuIndicatorState {
  activeLink: HTMLAnchorElement | null;
  hoveredLink: HTMLAnchorElement | null;
  isVisible: boolean;
  leaveTimer: ReturnType<typeof globalThis.setTimeout> | null;
}

interface MenuIndicatorContext {
  readonly indicator: HTMLElement;
  readonly links: readonly HTMLAnchorElement[];
  readonly menu: HTMLElement;
  readonly state: MenuIndicatorState;
}

function supportsNativeAnchor(): boolean {
  return (
    typeof CSS !== "undefined" &&
    CSS.supports("left", "anchor(left)") &&
    CSS.supports("selector(:has(*))")
  );
}

function getRootFontSize(): number {
  const raw = globalThis.getComputedStyle(document.documentElement).fontSize;
  const parsed = parsePx(raw, DEFAULT_ROOT_FONT_SIZE);
  return parsed > 0 ? parsed : DEFAULT_ROOT_FONT_SIZE;
}

function findActiveLink(menu: HTMLElement): HTMLAnchorElement | null {
  return menu.querySelector<HTMLAnchorElement>(
    'a.nav_link[aria-current="page"], a.nav_link[aria-current="true"], a.nav_link[data-active="section"]',
  );
}

function findClosestNavLink(target: EventTarget | null): HTMLAnchorElement | null {
  return target instanceof Element ? target.closest<HTMLAnchorElement>("a.nav_link") : null;
}

function clearLeaveTimer(state: MenuIndicatorState): void {
  if (state.leaveTimer !== null) {
    globalThis.clearTimeout(state.leaveTimer);
    state.leaveTimer = null;
  }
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
  const prefersReduced = isReducedMotionPreferred();

  indicator.toggleAttribute("data-immediate", immediate || !state.isVisible || prefersReduced);
  indicator.style.setProperty("--indicator-x", `${x / rootFontSize}rem`);
  indicator.style.setProperty("--indicator-y", `${y / rootFontSize}rem`);
  indicator.style.setProperty("--indicator-w", `${rect.width / rootFontSize}rem`);
  indicator.style.setProperty("--indicator-h", `${rect.height / rootFontSize}rem`);
  indicator.dataset["visible"] = "true";
  state.isVisible = true;
}

function handlePointerOver(ctx: MenuIndicatorContext, event: PointerEvent): void {
  if (event.pointerType === "touch") {
    return;
  }
  clearLeaveTimer(ctx.state);
  const link = findClosestNavLink(event.target);
  if (!link || link === ctx.state.hoveredLink) {
    return;
  }
  ctx.state.hoveredLink = link;
  moveIndicatorTo(ctx, link, false);
}

function handlePointerLeave(ctx: MenuIndicatorContext, event: PointerEvent): void {
  if (event.pointerType === "touch") {
    return;
  }
  clearLeaveTimer(ctx.state);
  ctx.state.leaveTimer = globalThis.setTimeout(() => {
    ctx.state.hoveredLink = null;
    moveIndicatorTo(ctx, ctx.state.activeLink, false);
  }, LEAVE_DELAY_MS);
}

function handleFocusIn(ctx: MenuIndicatorContext, event: FocusEvent): void {
  clearLeaveTimer(ctx.state);
  const link = findClosestNavLink(event.target);
  if (link) {
    moveIndicatorTo(ctx, link, false);
  }
}

function handleFocusOut(ctx: MenuIndicatorContext): void {
  if (!ctx.menu.matches(":focus-within")) {
    moveIndicatorTo(ctx, ctx.state.hoveredLink ?? ctx.state.activeLink, false);
  }
}

function handleMenuClick(ctx: MenuIndicatorContext, event: MouseEvent): void {
  clearLeaveTimer(ctx.state);
  const link = findClosestNavLink(event.target);
  if (!link) {
    return;
  }
  ctx.state.activeLink = link;
  ctx.state.hoveredLink = link;
  moveIndicatorTo(ctx, link, false);
}

function bindMenuIndicator(menu: HTMLElement, signal: AbortSignal): MenuIndicatorContext | null {
  const indicator = menu.querySelector<HTMLElement>("[data-nav-indicator]");
  if (!indicator || menu.dataset["navBound"] === "true") {
    return null;
  }
  menu.dataset["navBound"] = "true";

  const ctx: MenuIndicatorContext = {
    menu,
    indicator,
    links: [...menu.querySelectorAll<HTMLAnchorElement>("a.nav_link")],
    state: {
      activeLink: findActiveLink(menu),
      hoveredLink: null,
      isVisible: false,
      leaveTimer: null,
    },
  };

  moveIndicatorTo(ctx, ctx.state.activeLink, true);

  menu.addEventListener(
    "pointerover",
    (event) => {
      handlePointerOver(ctx, event);
    },
    { signal },
  );
  menu.addEventListener(
    "pointerleave",
    (event) => {
      handlePointerLeave(ctx, event);
    },
    { signal },
  );
  menu.addEventListener(
    "focusin",
    (event) => {
      handleFocusIn(ctx, event);
    },
    { signal },
  );
  menu.addEventListener(
    "focusout",
    () => {
      handleFocusOut(ctx);
    },
    { signal },
  );
  menu.addEventListener(
    "click",
    (event) => {
      handleMenuClick(ctx, event);
    },
    { signal },
  );

  signal.addEventListener(
    "abort",
    () => {
      clearLeaveTimer(ctx.state);
      delete menu.dataset["navBound"];
    },
    { once: true },
  );

  return ctx;
}

let navController: AbortController | null = null;
let sharedResizeRaf = 0;
let activeContexts: MenuIndicatorContext[] = [];

function cancelSharedResize(): void {
  if (sharedResizeRaf) {
    globalThis.cancelAnimationFrame(sharedResizeRaf);
    sharedResizeRaf = 0;
  }
}

function flushResizeReposition(): void {
  sharedResizeRaf = 0;
  for (const ctx of activeContexts) {
    moveIndicatorTo(ctx, ctx.state.hoveredLink ?? ctx.state.activeLink, true);
  }
}

function scheduleResizeReposition(): void {
  cancelSharedResize();
  sharedResizeRaf = globalThis.requestAnimationFrame(flushResizeReposition);
}

function teardownNavIndicators(): void {
  cancelSharedResize();
  navController?.abort();
  navController = null;
  activeContexts = [];
}

/** Initialize the sliding pill indicator fallback for all `[data-nav-menu]` instances. */
export function initNavIndicators(): void {
  if (typeof document === "undefined" || supportsNativeAnchor()) {
    return;
  }
  teardownNavIndicators();
  navController = new AbortController();
  const { signal } = navController;

  const contexts: MenuIndicatorContext[] = [];
  for (const menu of document.querySelectorAll<HTMLElement>("[data-nav-menu]")) {
    const ctx = bindMenuIndicator(menu, signal);
    if (ctx) {
      contexts.push(ctx);
    }
  }

  activeContexts = contexts;
  if (contexts.length > 0) {
    globalThis.addEventListener("resize", scheduleResizeReposition, { passive: true, signal });
  }
}

function handleNavPageshow(event: PageTransitionEvent): void {
  if (event.persisted) {
    initNavIndicators();
  }
}

if (typeof document !== "undefined" && !supportsNativeAnchor()) {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initNavIndicators, { once: true });
  } else {
    initNavIndicators();
  }

  globalThis.addEventListener("pagehide", teardownNavIndicators);
  globalThis.addEventListener("pageshow", handleNavPageshow);
}
