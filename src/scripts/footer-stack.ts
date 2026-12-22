import { clamp } from "@/utils/math.ts";

import { createScrollLoop, isDesktopStickyEligible } from "./scroll-loop.ts";

const DESKTOP_MIN_HEIGHT = 576;
const SETTLE_EPSILON = 0.0005;

interface FooterStackState {
  cardEnter: number;
  el: HTMLElement;
  preEnter: number;
  stack: number;
  visible: boolean;
}

const states: FooterStackState[] = [];

function setFooterVars(
  el: HTMLElement,
  vars: { readonly cardEnter: number; readonly preEnter: number; readonly stack: number },
): void {
  el.style.setProperty("--_pre-enter", vars.preEnter.toFixed(4));
  el.style.setProperty("--_stack", vars.stack.toFixed(4));
  el.style.setProperty("--_card-enter", vars.cardEnter.toFixed(4));
}

/** Sticky curtain stack controller on `[data-footer-stack]`. */
export const footerStackLoop = createScrollLoop({
  collect(observe) {
    states.length = 0;
    for (const el of document.querySelectorAll<HTMLElement>("[data-footer-stack]")) {
      const state: FooterStackState = { el, preEnter: 1, stack: 0, cardEnter: 1, visible: false };
      states.push(state);
      observe(el, (visible) => {
        state.visible = visible;
      });
    }
    return states.length;
  },
  reset() {
    for (const state of states) {
      state.preEnter = 1;
      state.stack = 0;
      state.cardEnter = 1;
      setFooterVars(state.el, state);
    }
    states.length = 0;
  },
  step(alpha) {
    let needsMore = false;
    const desktop = isDesktopStickyEligible(DESKTOP_MIN_HEIGHT);
    const vh = Math.max(1, globalThis.innerHeight);

    for (const state of states) {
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
        Math.abs(dPre) > SETTLE_EPSILON ||
        Math.abs(dStack) > SETTLE_EPSILON ||
        Math.abs(dCard) > SETTLE_EPSILON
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
  },
});

export const initFooterStack = footerStackLoop.init;
