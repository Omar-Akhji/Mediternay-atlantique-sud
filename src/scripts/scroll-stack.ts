import {
  bindSnakeInteractions,
  clamp,
  collectSnakeStates,
  isDesktopStickyEligible,
  resetSnakeState,
  updateSnakeStates,
  type SnakeGridState,
} from "./snake-grid.ts";

const DESKTOP_MIN_HEIGHT = 576;
const LERP_DECAY = 12;
const SETTLE_EPSILON = 0.0005;
const MARQUEE_MAX_BOOST = 3.4;
const MARQUEE_VELOCITY_FACTOR = 0.85;
const MARQUEE_DIRECTION_THRESHOLD = 0.25;
const MAX_DT_SECONDS = 0.05;
const MS_PER_SECOND = 1000;

interface FooterStackState {
  cardEnter: number;
  el: HTMLElement;
  preEnter: number;
  stack: number;
  visible: boolean;
}

interface ParallaxState {
  el: HTMLElement;
  value: number;
  visible: boolean;
}

interface MarqueeState {
  boost: number;
  dirSign: number;
  root: HTMLElement;
  tracks: HTMLElement[];
  visible: boolean;
}

let lifecycleController: AbortController | null = null;
let motionListenerController: AbortController | null = null;
let visibilityObserver: IntersectionObserver | null = null;
let rafId = 0;
let lastFrameTime = 0;
let lastScrollY = 0;
let lastScrollTime = 0;
let currentScrollVelocity = 0;

const footerStates: FooterStackState[] = [];
const snakeStates: SnakeGridState[] = [];
const parallaxStates: ParallaxState[] = [];
const marqueeStates: MarqueeState[] = [];
const visibilityHandlers = new Map<HTMLElement, (isIntersecting: boolean) => void>();

function isReducedMotionPreferred(): boolean {
  return (
    typeof globalThis.matchMedia === "function"
    && globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function setFooterVars(
  el: HTMLElement,
  vars: { readonly cardEnter: number; readonly preEnter: number; readonly stack: number },
): void {
  el.style.setProperty("--_pre-enter", vars.preEnter.toFixed(4));
  el.style.setProperty("--_stack", vars.stack.toFixed(4));
  el.style.setProperty("--_card-enter", vars.cardEnter.toFixed(4));
}

function setTracksPlaybackRate(tracks: readonly HTMLElement[], rate: number): void {
  for (const track of tracks) {
    for (const anim of track.getAnimations()) {
      if (anim.playState === "running") {
        anim.playbackRate = rate;
      }
    }
  }
}

function resetAllProperties(): void {
  for (const state of footerStates) {
    setFooterVars(state.el, { preEnter: 1, stack: 0, cardEnter: 1 });
  }
  for (const state of snakeStates) {
    resetSnakeState(state);
  }
  for (const item of parallaxStates) {
    item.value = 0;
    item.el.style.setProperty("--_parallax", "0");
    item.el.style.willChange = "auto";
  }
  for (const marquee of marqueeStates) {
    marquee.boost = 1;
    marquee.dirSign = 1;
    setTracksPlaybackRate(marquee.tracks, 1);
  }
}

function updateFooterStates(alpha: number): boolean {
  let needsMore = false;
  const desktop = isDesktopStickyEligible(DESKTOP_MIN_HEIGHT);
  const vh = Math.max(1, globalThis.innerHeight);

  for (const state of footerStates) {
    if (!desktop) {
      if (state.preEnter !== 1 || state.stack !== 0 || state.cardEnter !== 1) {
        state.preEnter = 1;
        state.stack = 0;
        state.cardEnter = 1;
        setFooterVars(state.el, state);
      }
      continue;
    }

    if (!state.visible) {
      continue;
    }

    const rect = state.el.getBoundingClientRect();
    const preEnterTarget = clamp((vh - rect.top) / vh, 0, 1);
    const stackSpan = Math.max(1, rect.height - vh);
    const stackTarget = clamp(-rect.top / stackSpan, 0, 1);
    const cardEnterTarget = clamp((vh - rect.top) / Math.max(1, rect.height), 0, 1);

    const dPre = preEnterTarget - state.preEnter;
    const dStack = stackTarget - state.stack;
    const dCard = cardEnterTarget - state.cardEnter;

    if (
      Math.abs(dPre) > SETTLE_EPSILON
      || Math.abs(dStack) > SETTLE_EPSILON
      || Math.abs(dCard) > SETTLE_EPSILON
    ) {
      state.preEnter += dPre * alpha;
      state.stack += dStack * alpha;
      state.cardEnter += dCard * alpha;
      needsMore = true;
    } else {
      state.preEnter = preEnterTarget;
      state.stack = stackTarget;
      state.cardEnter = cardEnterTarget;
    }

    setFooterVars(state.el, state);
  }

  return needsMore;
}

function updateParallaxStates(alpha: number): boolean {
  let needsMore = false;
  const vh = Math.max(1, globalThis.innerHeight);

  for (const item of parallaxStates) {
    if (!item.visible) {
      continue;
    }

    const rect = item.el.getBoundingClientRect();
    const totalTravel = Math.max(1, vh + rect.height);
    const normalized = clamp((vh - rect.top) / totalTravel, 0, 1);
    const target = normalized * 2 - 1;
    const diff = target - item.value;

    if (Math.abs(diff) > SETTLE_EPSILON) {
      item.value += diff * alpha;
      needsMore = true;
    } else {
      item.value = target;
    }

    item.el.style.setProperty("--_parallax", item.value.toFixed(4));
  }

  return needsMore;
}

function stepSingleMarquee(
  marquee: MarqueeState,
  params: {
    readonly absVel: number;
    readonly decay: number;
    readonly targetBoost: number;
    readonly targetDirSign: number;
  },
): boolean {
  if (!marquee.visible || marquee.root.dataset["paused"] === "true") {
    return false;
  }

  const isInteracting =
    marquee.root.querySelector(
      ".testimonials-marquee_row:hover, .testimonials-marquee_row:focus-within",
    ) !== null;
  if (isInteracting) {
    return false;
  }

  if (params.absVel > MARQUEE_DIRECTION_THRESHOLD) {
    marquee.dirSign = params.targetDirSign;
  } else if (marquee.dirSign !== 1) {
    marquee.dirSign += (1 - marquee.dirSign) * params.decay;
    if (Math.abs(1 - marquee.dirSign) <= 0.02) {
      marquee.dirSign = 1;
    }
  }

  let needsMore = false;
  const boostDiff = params.targetBoost - marquee.boost;
  if (Math.abs(boostDiff) > 0.01 || Math.abs(1 - marquee.dirSign) > 0.01) {
    marquee.boost += boostDiff * params.decay;
    needsMore = true;
  } else {
    marquee.boost = params.targetBoost;
  }

  setTracksPlaybackRate(marquee.tracks, marquee.dirSign * marquee.boost);
  return needsMore;
}

function updateMarqueeStates(dt: number): boolean {
  let needsMore = false;
  const decay = 1 - Math.exp(-5.5 * dt);
  const absVel = Math.abs(currentScrollVelocity);
  const targetBoost = clamp(1 + absVel * MARQUEE_VELOCITY_FACTOR, 1, MARQUEE_MAX_BOOST);
  const targetDirSign = currentScrollVelocity < -MARQUEE_DIRECTION_THRESHOLD ? -1 : 1;

  for (const marquee of marqueeStates) {
    if (stepSingleMarquee(marquee, { absVel, decay, targetBoost, targetDirSign })) {
      needsMore = true;
    }
  }

  currentScrollVelocity *= Math.max(0, 1 - decay);
  if (Math.abs(currentScrollVelocity) < 0.01) {
    currentScrollVelocity = 0;
  } else {
    needsMore = true;
  }

  return needsMore;
}

function stepFrame(now: number): void {
  rafId = 0;
  const dt =
    lastFrameTime ?
      Math.min(MAX_DT_SECONDS, Math.max(0, (now - lastFrameTime) / MS_PER_SECOND))
    : 0.016;
  lastFrameTime = now;
  const alpha = 1 - Math.exp(-LERP_DECAY * dt);

  const footerActive = updateFooterStates(alpha);
  const snakeActive = updateSnakeStates(snakeStates, alpha);
  const parallaxActive = updateParallaxStates(alpha);
  const marqueeActive = updateMarqueeStates(dt);

  if (footerActive || snakeActive || parallaxActive || marqueeActive) {
    rafId = globalThis.requestAnimationFrame(stepFrame);
  } else {
    lastFrameTime = 0;
  }
}

function scheduleFrame(): void {
  if (rafId !== 0 || isReducedMotionPreferred()) {
    return;
  }
  rafId = globalThis.requestAnimationFrame(stepFrame);
}

function onScroll(): void {
  const now = performance.now();
  const scrollY = globalThis.scrollY || document.documentElement.scrollTop || 0;
  const dtMs = Math.max(8, now - lastScrollTime);
  const deltaY = scrollY - lastScrollY;

  currentScrollVelocity = clamp(deltaY / dtMs, -3.5, 3.5);
  lastScrollY = scrollY;
  lastScrollTime = now;

  scheduleFrame();
}

function collectElements(): void {
  footerStates.length = 0;
  snakeStates.length = 0;
  parallaxStates.length = 0;
  marqueeStates.length = 0;

  for (const el of document.querySelectorAll<HTMLElement>("[data-footer-stack]")) {
    footerStates.push({ el, preEnter: 1, stack: 0, cardEnter: 1, visible: false });
  }

  snakeStates.push(...collectSnakeStates());

  for (const el of document.querySelectorAll<HTMLElement>("[data-parallax]")) {
    parallaxStates.push({ el, value: 0, visible: false });
  }

  for (const root of document.querySelectorAll<HTMLElement>("[data-testimonials-marquee]")) {
    const tracks = [...root.querySelectorAll<HTMLElement>(".testimonials-marquee_track")];
    if (tracks.length > 0) {
      marqueeStates.push({ root, tracks, boost: 1, dirSign: 1, visible: false });
    }
  }
}

function handleIntersections(entries: IntersectionObserverEntry[]): void {
  let anyBecameVisible = false;

  for (const entry of entries) {
    if (!(entry.target instanceof HTMLElement)) {
      continue;
    }
    const updateVisibility = visibilityHandlers.get(entry.target);
    if (!updateVisibility) {
      continue;
    }
    updateVisibility(entry.isIntersecting);
    if (entry.isIntersecting) {
      anyBecameVisible = true;
    }
  }

  if (anyBecameVisible) {
    scheduleFrame();
  }
}

function observeTarget(el: HTMLElement, onChange: (isIntersecting: boolean) => void): void {
  visibilityHandlers.set(el, onChange);
  visibilityObserver?.observe(el);
}

function observeVisibilityFlag(el: HTMLElement, state: { visible: boolean }): void {
  observeTarget(el, (visible) => {
    state.visible = visible;
  });
}

function observeParallaxTarget(item: ParallaxState): void {
  observeTarget(item.el, (visible) => {
    item.visible = visible;
    item.el.style.willChange = visible ? "transform" : "auto";
  });
}

function setupObservers(): void {
  visibilityObserver?.disconnect();
  visibilityHandlers.clear();
  visibilityObserver = new IntersectionObserver(handleIntersections, {
    root: null,
    rootMargin: "200px 0px",
    threshold: 0,
  });

  for (const footer of footerStates) {
    observeVisibilityFlag(footer.el, footer);
  }
  for (const snake of snakeStates) {
    observeVisibilityFlag(snake.el, snake);
  }
  for (const item of parallaxStates) {
    observeParallaxTarget(item);
  }
  for (const marquee of marqueeStates) {
    observeVisibilityFlag(marquee.root, marquee);
  }
}

function cleanup(): void {
  if (rafId !== 0) {
    globalThis.cancelAnimationFrame(rafId);
    rafId = 0;
  }
  lastFrameTime = 0;
  currentScrollVelocity = 0;
  visibilityObserver?.disconnect();
  visibilityObserver = null;
  visibilityHandlers.clear();
  lifecycleController?.abort();
  lifecycleController = null;
  resetAllProperties();
}

function bindMotionListener(onResume: () => void): void {
  if (typeof globalThis.matchMedia !== "function") {
    return;
  }
  motionListenerController?.abort();
  motionListenerController = new AbortController();
  const motionQuery = globalThis.matchMedia("(prefers-reduced-motion: reduce)");
  motionQuery.addEventListener(
    "change",
    (event: MediaQueryListEvent) => {
      if (event.matches) {
        cleanup();
      } else {
        onResume();
      }
    },
    { signal: motionListenerController.signal },
  );
}

function teardownAll(): void {
  motionListenerController?.abort();
  motionListenerController = null;
  cleanup();
}

/**
 * Initialize sticky curtain stack, Golden Ratio serpentine 2x2 grid stack, parallax, and marquee
 * velocity controllers.
 */
export function initScrollStack(): void {
  if (typeof document === "undefined") {
    return;
  }
  cleanup();
  lifecycleController = new AbortController();
  const { signal } = lifecycleController;

  collectElements();
  resetAllProperties();
  bindMotionListener(initScrollStack);

  if (isReducedMotionPreferred()) {
    return;
  }

  lastScrollY = globalThis.scrollY || document.documentElement.scrollTop || 0;
  lastScrollTime = performance.now();

  updateSnakeStates(snakeStates, 1, true);
  bindSnakeInteractions(snakeStates, signal);
  setupObservers();

  globalThis.addEventListener("scroll", onScroll, { passive: true, signal });
  globalThis.addEventListener("resize", scheduleFrame, { passive: true, signal });
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initScrollStack, { once: true });
  } else {
    initScrollStack();
  }

  globalThis.addEventListener("pagehide", teardownAll);
  globalThis.addEventListener("pageshow", (event: PageTransitionEvent) => {
    if (event.persisted) {
      initScrollStack();
    }
  });
}
