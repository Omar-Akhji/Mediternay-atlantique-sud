import { clamp, lerp, parsePx, smootherstep } from "@/utils/math.ts";

import {
  createScrollLoop,
  isDesktopStickyEligible,
  isReducedMotionPreferred,
} from "./scroll-loop.ts";

const SNAKE_MIN_HEIGHT = 672;
const SNAKE_BEATS = 2;
const SNAKE_LAG = 0.11;
const SNAKE_SPAN = 0.67;
const PHI_WIDE_RATIO = 1.618 / 2.618;
const PHI_NARROW_RATIO = 1 - PHI_WIDE_RATIO;
const SETTLE_EPSILON = 0.0005;

export interface SnakeGridState {
  cards: HTMLElement[];
  columnGap: number;
  dirFactor: -1 | 1;
  el: HTMLElement;
  progress: number;
  stage: HTMLElement;
  sticky: HTMLElement;
  stickyTop: number;
  visible: boolean;
}

export interface SnakePose {
  readonly opacity: number;
  readonly scale: number;
  readonly veil: number;
  readonly w: number;
  readonly x: number;
  readonly y: number;
}

export interface SnakeSlotMetrics {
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

export function getSlotPose(slot: number, metrics: SnakeSlotMetrics): SnakePose {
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

export function getSnakeLag(fromSlot: number): number {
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

export function resolveCardStateName(fromSlot: number, u: number): string {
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

export function resetSnakeState(state: SnakeGridState): void {
  state.progress = 0;
  delete state.el.dataset["snakeActive"];
  for (const card of state.cards) {
    clearSnakeCardStyles(card);
  }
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

function syncSnakeLayoutMetrics(state: SnakeGridState): void {
  const stageStyle = globalThis.getComputedStyle(state.stage);
  state.columnGap = parsePx(stageStyle.columnGap, 24);
  state.dirFactor = stageStyle.direction === "rtl" ? -1 : 1;
  state.stickyTop = parsePx(globalThis.getComputedStyle(state.sticky).top, 0);
}

function renderSnakeCards(state: SnakeGridState): void {
  const gap = state.columnGap;
  const { dirFactor } = state;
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

  for (const [index, card] of state.cards.entries()) {
    const fromSlot = index - beat;
    const toSlot = fromSlot - 1;
    const lag = getSnakeLag(fromSlot);
    const u = fromSlot > 4 ? 0 : smootherstep(lag, lag + SNAKE_SPAN, localT);

    const fromPose = getSlotPose(fromSlot, metrics);
    const toPose = getSlotPose(toSlot, metrics);
    const peak = Math.sin(u * Math.PI);
    const flightLift =
      fromSlot === 1 ? 0.015 * peak : fromSlot === 2 || fromSlot === 3 ? 0.01 * peak : 0;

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

export function collectSnakeStates(): SnakeGridState[] {
  const collected: SnakeGridState[] = [];
  for (const el of document.querySelectorAll<HTMLElement>("[data-snake-grid]")) {
    const sticky = el.querySelector<HTMLElement>(".golden-spiral_sticky");
    const stage = el.querySelector<HTMLElement>("[data-snake-stage]");
    const cards = [...el.querySelectorAll<HTMLElement>("[data-snake-card]")];
    if (!sticky || !stage || cards.length < 5) {
      continue;
    }
    const state: SnakeGridState = {
      cards,
      columnGap: 24,
      dirFactor: 1,
      el,
      progress: 0,
      stage,
      sticky,
      stickyTop: 0,
      visible: false,
    };
    syncSnakeLayoutMetrics(state);
    collected.push(state);
  }
  return collected;
}

export function updateSnakeStates(
  states: readonly SnakeGridState[],
  alpha: number,
  forceAll = false,
): boolean {
  let needsMore = false;
  const desktop = isDesktopStickyEligible(SNAKE_MIN_HEIGHT);

  for (const state of states) {
    if (!desktop) {
      if (state.el.dataset["snakeActive"] === "true") {
        resetSnakeState(state);
      }
      continue;
    }

    const becameActive = state.el.dataset["snakeActive"] !== "true";
    if (becameActive) {
      state.el.dataset["snakeActive"] = "true";
      // Read column-gap after [data-snake-active="true"] switches from the 0px inactive grid column-gap.
      syncSnakeLayoutMetrics(state);
    }

    if (!forceAll && !becameActive && !state.visible) {
      continue;
    }

    const rect = state.el.getBoundingClientRect();
    const travel = Math.max(1, state.el.offsetHeight - state.sticky.offsetHeight);
    const target = clamp((state.stickyTop - rect.top) / travel, 0, 1) * SNAKE_BEATS;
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

function scrollToSnakeBeat(state: SnakeGridState, beat: number): void {
  const rect = state.el.getBoundingClientRect();
  const travel = Math.max(1, state.el.offsetHeight - state.sticky.offsetHeight);
  const targetY = globalThis.scrollY + rect.top - state.stickyTop + travel * (beat / SNAKE_BEATS);
  globalThis.scrollTo({ top: targetY, behavior: isReducedMotionPreferred() ? "auto" : "smooth" });
}

export function bindSnakeInteractions(
  states: readonly SnakeGridState[],
  signal: AbortSignal,
): void {
  for (const state of states) {
    for (const [index, card] of state.cards.entries()) {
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
          const targetBeat = index <= 1 ? 0 : index >= 4 ? 2 : 1;
          scrollToSnakeBeat(state, targetBeat);
        },
        { signal },
      );
    }
  }
}

const activeSnakeStates: SnakeGridState[] = [];

/** Sticky Golden Ratio serpentine 2x2 grid stack controller on `[data-snake-grid]`. */
export const snakeGridLoop = createScrollLoop({
  collect(observe, signal) {
    activeSnakeStates.length = 0;
    activeSnakeStates.push(...collectSnakeStates());
    for (const state of activeSnakeStates) {
      observe(state.el, (visible) => {
        state.visible = visible;
      });
    }
    bindSnakeInteractions(activeSnakeStates, signal);
    if (activeSnakeStates.length > 0) {
      globalThis.addEventListener(
        "resize",
        () => {
          for (const state of activeSnakeStates) {
            syncSnakeLayoutMetrics(state);
          }
        },
        { passive: true, signal },
      );
    }
    return activeSnakeStates.length;
  },
  reset() {
    for (const state of activeSnakeStates) {
      resetSnakeState(state);
    }
    activeSnakeStates.length = 0;
  },
  step(alpha) {
    return updateSnakeStates(activeSnakeStates, alpha);
  },
});

export const initSnakeGrid = snakeGridLoop.init;
