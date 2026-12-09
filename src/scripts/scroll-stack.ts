const DESKTOP_MIN_WIDTH = 1024;
const DESKTOP_MIN_HEIGHT = 576;
const SNAKE_MIN_HEIGHT = 672;
const SNAKE_BEATS = 2;
const SNAKE_LAG = 0.11;
const SNAKE_SPAN = 0.67;
const PHI_WIDE_RATIO = 1.618 / 2.618;
const PHI_NARROW_RATIO = 1 - PHI_WIDE_RATIO;
const LERP_DECAY = 12;
const SETTLE_EPSILON = 0.0005;
const MARQUEE_MAX_BOOST = 3.4;
const MARQUEE_VELOCITY_FACTOR = 0.85;
const MARQUEE_DIRECTION_THRESHOLD = 0.25;
const MAX_DT_SECONDS = 0.05;

interface FooterStackState {
  cardEnter: number;
  el: HTMLElement;
  preEnter: number;
  stack: number;
  visible: boolean;
}

interface SnakeGridState {
  cards: HTMLElement[];
  el: HTMLElement;
  progress: number;
  stage: HTMLElement;
  sticky: HTMLElement;
  visible: boolean;
}

interface SnakePose {
  opacity: number;
  scale: number;
  veil: number;
  w: number;
  x: number;
  y: number;
}

interface SnakeSlotMetrics {
  readonly gap: number;
  readonly narrowW: number;
  readonly rowH: number;
  readonly wideW: number;
}

interface SnakeRenderVars {
  imgX: number;
  imgY: number;
  pose: SnakePose;
  stateName: string;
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
let visibilityObserver: IntersectionObserver | null = null;
let motionQuery: MediaQueryList | null = null;
let rafId = 0;
let lastFrameTime = 0;
let lastScrollY = 0;
let lastScrollTime = 0;
let currentScrollVelocity = 0;

const footerStates: FooterStackState[] = [];
const snakeStates: SnakeGridState[] = [];
const parallaxStates: ParallaxState[] = [];
const marqueeStates: MarqueeState[] = [];

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

function smootherstep(edge0: number, edge1: number, value: number): number {
  const t = clamp((value - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function parsePx(raw: string, fallback: number): number {
  const num = Number(raw.endsWith("px") ? raw.slice(0, -2) : raw);
  return Number.isFinite(num) ? num : fallback;
}

function getReducedMotionPreference(): boolean {
  return (
    typeof globalThis.matchMedia === "function"
    && globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function isDesktopStickyEligible(minHeight: number): boolean {
  return globalThis.innerWidth >= DESKTOP_MIN_WIDTH && globalThis.innerHeight >= minHeight;
}

function setFooterVars(
  el: HTMLElement,
  vars: { readonly cardEnter: number; readonly preEnter: number; readonly stack: number },
): void {
  el.style.setProperty("--_pre-enter", vars.preEnter.toFixed(4));
  el.style.setProperty("--_stack", vars.stack.toFixed(4));
  el.style.setProperty("--_card-enter", vars.cardEnter.toFixed(4));
}

function clearSnakeCardStyles(card: HTMLElement): void {
  card.style.removeProperty("--_snake-x");
  card.style.removeProperty("--_snake-y");
  card.style.removeProperty("--_snake-w");
  card.style.removeProperty("--_snake-scale");
  card.style.removeProperty("--_snake-opacity");
  card.style.removeProperty("--_snake-veil");
  card.style.removeProperty("--_snake-img-x");
  card.style.removeProperty("--_snake-img-y");
  card.style.willChange = "auto";
  delete card.dataset["snakeState"];
}

function resetSnakeState(state: SnakeGridState): void {
  state.progress = 0;
  delete state.el.dataset["snakeActive"];
  for (const card of state.cards) {
    clearSnakeCardStyles(card);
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
    for (const track of marquee.tracks) {
      for (const anim of track.getAnimations()) {
        if (anim.playState === "running") {
          anim.playbackRate = 1;
        }
      }
    }
  }
}

function getSlotPose(slot: number, metrics: SnakeSlotMetrics): SnakePose {
  if (slot <= -2) {
    return { x: 0, y: -26, w: metrics.wideW, scale: 0.89, opacity: 0.55, veil: 0.72 };
  }
  if (slot === -1) {
    return { x: 0, y: -13, w: metrics.wideW, scale: 0.945, opacity: 0.92, veil: 0.42 };
  }
  if (slot === 0) {
    return { x: 0, y: 0, w: metrics.wideW, scale: 1, opacity: 1, veil: 0 };
  }
  if (slot === 1) {
    return {
      x: metrics.wideW + metrics.gap,
      y: 0,
      w: metrics.narrowW,
      scale: 1,
      opacity: 1,
      veil: 0,
    };
  }
  if (slot === 2) {
    return {
      x: metrics.narrowW + metrics.gap,
      y: metrics.rowH + metrics.gap,
      w: metrics.wideW,
      scale: 1,
      opacity: 1,
      veil: 0,
    };
  }
  if (slot === 3) {
    return {
      x: 0,
      y: metrics.rowH + metrics.gap,
      w: metrics.narrowW,
      scale: 1,
      opacity: 1,
      veil: 0,
    };
  }
  return {
    x: 0,
    y: (metrics.rowH + metrics.gap) * 1.48,
    w: metrics.narrowW,
    scale: 0.93,
    opacity: 0,
    veil: 0.2,
  };
}

function getSnakeLag(fromSlot: number): number {
  if (fromSlot <= 1) {
    return 0;
  }
  if (fromSlot === 2) {
    return SNAKE_LAG;
  }
  if (fromSlot === 3) {
    return SNAKE_LAG * 2;
  }
  return SNAKE_LAG * 3;
}

function resolveCardStateName(fromSlot: number, u: number): string {
  if (fromSlot < 0 || (fromSlot === 0 && u > 0.55)) {
    return "stacked";
  }
  if (fromSlot > 4 || (fromSlot === 4 && u < 0.35)) {
    return "queued";
  }
  if ((fromSlot === 0 && u <= 0.55) || (fromSlot === 1 && u > 0.55)) {
    return "head";
  }
  return "active";
}

function applySnakeCardStyles(card: HTMLElement, vars: SnakeRenderVars): void {
  card.style.setProperty("--_snake-x", `${vars.pose.x.toFixed(2)}px`);
  card.style.setProperty("--_snake-y", `${vars.pose.y.toFixed(2)}px`);
  card.style.setProperty("--_snake-w", `${vars.pose.w.toFixed(2)}px`);
  card.style.setProperty("--_snake-scale", vars.pose.scale.toFixed(4));
  card.style.setProperty("--_snake-opacity", vars.pose.opacity.toFixed(4));
  card.style.setProperty("--_snake-veil", vars.pose.veil.toFixed(4));
  card.style.setProperty("--_snake-img-x", `${vars.imgX.toFixed(2)}px`);
  card.style.setProperty("--_snake-img-y", `${vars.imgY.toFixed(2)}px`);
  card.dataset["snakeState"] = vars.stateName;
}

function renderSnakeCards(state: SnakeGridState): void {
  const stageStyle = globalThis.getComputedStyle(state.stage);
  const gap = parsePx(stageStyle.columnGap, 24);
  const dirFactor = stageStyle.direction === "rtl" ? -1 : 1;
  const stageWidth = Math.max(1, state.stage.clientWidth);
  const stageHeight = Math.max(1, state.stage.clientHeight);
  const usableWidth = Math.max(1, stageWidth - gap);
  const metrics: SnakeSlotMetrics = {
    gap,
    wideW: usableWidth * PHI_WIDE_RATIO,
    narrowW: usableWidth * PHI_NARROW_RATIO,
    rowH: (stageHeight - gap) / 2,
  };

  const beat = state.progress < 1 ? 0 : 1;
  const localT = state.progress - beat;

  for (const [idx, card] of state.cards.entries()) {
    const fromSlot = idx - beat;
    const toSlot = fromSlot - 1;
    const lag = getSnakeLag(fromSlot);
    const u = fromSlot > 4 ? 0 : smootherstep(lag, lag + SNAKE_SPAN, localT);

    const fromPose = getSlotPose(fromSlot, metrics);
    const toPose = getSlotPose(toSlot, metrics);
    const peak = Math.sin(u * Math.PI);
    const flightLift =
      fromSlot === 1 ? 0.015 * peak
      : fromSlot === 2 || fromSlot === 3 ? 0.01 * peak
      : 0;

    const pose: SnakePose = {
      x: lerp(fromPose.x, toPose.x, u) * dirFactor,
      y: lerp(fromPose.y, toPose.y, u),
      w: lerp(fromPose.w, toPose.w, u),
      scale: lerp(fromPose.scale, toPose.scale, u) + flightLift,
      opacity: lerp(fromPose.opacity, toPose.opacity, u),
      veil: lerp(fromPose.veil, toPose.veil, u),
    };

    const dx = toPose.x - fromPose.x;
    const dy = toPose.y - fromPose.y;
    const imgX = -Math.sign(dx) * peak * 14 * dirFactor;
    const imgY = -Math.sign(dy) * peak * 12;

    applySnakeCardStyles(card, { pose, imgX, imgY, stateName: resolveCardStateName(fromSlot, u) });
    card.style.willChange = peak > 0.01 ? "transform, opacity" : "auto";
  }
}

function updateSnakeStates(alpha: number, forceAll = false): boolean {
  let needsMore = false;
  const desktop = isDesktopStickyEligible(SNAKE_MIN_HEIGHT);

  for (const state of snakeStates) {
    if (!desktop) {
      if (state.el.dataset["snakeActive"] === "true") {
        resetSnakeState(state);
      }
      continue;
    }

    const becameActive = state.el.dataset["snakeActive"] !== "true";
    if (becameActive) {
      state.el.dataset["snakeActive"] = "true";
    }

    if (!forceAll && !becameActive && !state.visible) {
      continue;
    }

    const rect = state.el.getBoundingClientRect();
    const stickyTop = parsePx(globalThis.getComputedStyle(state.sticky).top, 0);
    const travel = Math.max(1, state.el.offsetHeight - state.sticky.offsetHeight);
    const target = clamp((stickyTop - rect.top) / travel, 0, 1) * SNAKE_BEATS;
    const diff = target - state.progress;

    if (forceAll || becameActive || Math.abs(diff) <= SETTLE_EPSILON) {
      state.progress = target;
    } else {
      state.progress += diff * alpha;
      needsMore = true;
    }

    renderSnakeCards(state);
  }

  return needsMore;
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

function updateMarqueeStates(dt: number): boolean {
  let needsMore = false;
  const decay = 1 - Math.exp(-5.5 * dt);
  const absVel = Math.abs(currentScrollVelocity);
  const targetBoost = clamp(1 + absVel * MARQUEE_VELOCITY_FACTOR, 1, MARQUEE_MAX_BOOST);

  let targetDirSign = 1;
  if (currentScrollVelocity < -MARQUEE_DIRECTION_THRESHOLD) {
    targetDirSign = -1;
  } else if (currentScrollVelocity > MARQUEE_DIRECTION_THRESHOLD) {
    targetDirSign = 1;
  }

  for (const marquee of marqueeStates) {
    if (!marquee.visible || marquee.root.dataset["paused"] === "true") {
      continue;
    }

    const isInteracting =
      marquee.root.querySelector(
        ".testimonials-marquee_row:hover, .testimonials-marquee_row:focus-within",
      ) !== null;
    if (isInteracting) {
      continue;
    }

    if (absVel > MARQUEE_DIRECTION_THRESHOLD) {
      marquee.dirSign = targetDirSign;
    } else if (marquee.dirSign !== 1) {
      marquee.dirSign += (1 - marquee.dirSign) * decay;
      if (Math.abs(1 - marquee.dirSign) <= 0.02) {
        marquee.dirSign = 1;
      }
    }

    const boostDiff = targetBoost - marquee.boost;
    if (Math.abs(boostDiff) > 0.01 || Math.abs(1 - marquee.dirSign) > 0.01) {
      marquee.boost += boostDiff * decay;
      needsMore = true;
    } else {
      marquee.boost = targetBoost;
    }

    const rate = marquee.dirSign * marquee.boost;
    for (const track of marquee.tracks) {
      for (const anim of track.getAnimations()) {
        if (anim.playState === "running") {
          anim.playbackRate = rate;
        }
      }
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
  const dt = lastFrameTime ? Math.min(MAX_DT_SECONDS, (now - lastFrameTime) / 1000) : 0.016;
  lastFrameTime = now;
  const alpha = 1 - Math.exp(-LERP_DECAY * dt);

  const footerActive = updateFooterStates(alpha);
  const snakeActive = updateSnakeStates(alpha);
  const parallaxActive = updateParallaxStates(alpha);
  const marqueeActive = updateMarqueeStates(dt);

  if (footerActive || snakeActive || parallaxActive || marqueeActive) {
    rafId = globalThis.requestAnimationFrame(stepFrame);
  } else {
    lastFrameTime = 0;
  }
}

function scheduleFrame(): void {
  if (rafId !== 0 || getReducedMotionPreference()) {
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

function scrollToSnakeBeat(state: SnakeGridState, beat: number): void {
  const rect = state.el.getBoundingClientRect();
  const stickyTop = parsePx(globalThis.getComputedStyle(state.sticky).top, 0);
  const travel = Math.max(1, state.el.offsetHeight - state.sticky.offsetHeight);
  const targetY = globalThis.scrollY + rect.top - stickyTop + travel * (beat / SNAKE_BEATS);
  globalThis.scrollTo({ top: targetY, behavior: "smooth" });
}

function bindSnakeInteractions(signal: AbortSignal): void {
  for (const state of snakeStates) {
    for (const [idx, card] of state.cards.entries()) {
      card.addEventListener(
        "focusin",
        () => {
          if (state.el.dataset["snakeActive"] !== "true") {
            return;
          }
          const cardState = card.dataset["snakeState"];
          if (cardState !== "stacked" && cardState !== "queued") {
            return;
          }
          const targetBeat =
            idx <= 1 ? 0
            : idx >= 4 ? 2
            : 1;
          scrollToSnakeBeat(state, targetBeat);
        },
        { signal },
      );
    }
  }
}

function collectElements(): void {
  footerStates.length = 0;
  snakeStates.length = 0;
  parallaxStates.length = 0;
  marqueeStates.length = 0;

  for (const el of document.querySelectorAll<HTMLElement>("[data-footer-stack]")) {
    footerStates.push({ el, preEnter: 1, stack: 0, cardEnter: 1, visible: false });
  }

  for (const el of document.querySelectorAll<HTMLElement>("[data-snake-grid]")) {
    const sticky = el.querySelector<HTMLElement>(".golden-spiral_sticky");
    const stage = el.querySelector<HTMLElement>("[data-snake-stage]");
    const cards = [...el.querySelectorAll<HTMLElement>("[data-snake-card]")];
    if (sticky && stage && cards.length >= 5) {
      snakeStates.push({ el, sticky, stage, cards, progress: 0, visible: false });
    }
  }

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
    const target = entry.target;
    if (!(target instanceof HTMLElement)) {
      continue;
    }

    for (const footer of footerStates) {
      if (footer.el !== target) {
        continue;
      }
      footer.visible = entry.isIntersecting;
      if (entry.isIntersecting) {
        anyBecameVisible = true;
      }
    }

    for (const snake of snakeStates) {
      if (snake.el !== target) {
        continue;
      }
      snake.visible = entry.isIntersecting;
      if (entry.isIntersecting) {
        anyBecameVisible = true;
      }
    }

    for (const item of parallaxStates) {
      if (item.el !== target) {
        continue;
      }
      item.visible = entry.isIntersecting;
      item.el.style.willChange = entry.isIntersecting ? "transform" : "auto";
      if (entry.isIntersecting) {
        anyBecameVisible = true;
      }
    }

    for (const marquee of marqueeStates) {
      if (marquee.root !== target) {
        continue;
      }
      marquee.visible = entry.isIntersecting;
      if (entry.isIntersecting) {
        anyBecameVisible = true;
      }
    }
  }

  if (anyBecameVisible) {
    scheduleFrame();
  }
}

function setupObservers(): void {
  visibilityObserver?.disconnect();
  visibilityObserver = new IntersectionObserver(handleIntersections, {
    root: null,
    rootMargin: "200px 0px",
    threshold: 0,
  });

  for (const footer of footerStates) {
    visibilityObserver.observe(footer.el);
  }
  for (const snake of snakeStates) {
    visibilityObserver.observe(snake.el);
  }
  for (const item of parallaxStates) {
    visibilityObserver.observe(item.el);
  }
  for (const marquee of marqueeStates) {
    visibilityObserver.observe(marquee.root);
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
  lifecycleController?.abort();
  lifecycleController = null;
  resetAllProperties();
}

function bindMotionListener(onResume: () => void): void {
  if (typeof globalThis.matchMedia !== "function") {
    return;
  }
  motionQuery = globalThis.matchMedia("(prefers-reduced-motion: reduce)");
  const signal = lifecycleController?.signal;
  motionQuery.addEventListener(
    "change",
    (event: MediaQueryListEvent) => {
      if (event.matches) {
        cleanup();
        bindMotionListener(onResume);
      } else {
        onResume();
      }
    },
    signal ? { signal } : undefined,
  );
}

/**
 * Initialize Delta-inspired sticky curtain stack, Golden Ratio serpentine 2x2 grid stack, parallax,
 * and marquee velocity controllers.
 */
export function initScrollStack(): void {
  cleanup();
  lifecycleController = new AbortController();
  const { signal } = lifecycleController;

  collectElements();
  resetAllProperties();
  bindMotionListener(initScrollStack);

  if (getReducedMotionPreference()) {
    return;
  }

  lastScrollY = globalThis.scrollY || document.documentElement.scrollTop || 0;
  lastScrollTime = performance.now();

  updateSnakeStates(1, true);
  bindSnakeInteractions(signal);
  setupObservers();

  globalThis.addEventListener("scroll", onScroll, { passive: true, signal });
  globalThis.addEventListener("resize", scheduleFrame, { passive: true, signal });
  globalThis.addEventListener("pagehide", cleanup, { once: true, signal });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initScrollStack, { once: true });
} else {
  initScrollStack();
}
