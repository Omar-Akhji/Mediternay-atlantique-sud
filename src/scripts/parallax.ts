import { clamp } from "@/utils/math.ts";

import { createScrollLoop } from "./scroll-loop.ts";

const SETTLE_EPSILON = 0.0005;

interface ParallaxState {
  el: HTMLElement;
  value: number;
  visible: boolean;
}

const states: ParallaxState[] = [];

/** Scroll parallax `--_parallax` controller on `[data-parallax]` elements. */
export const parallaxLoop = createScrollLoop({
  collect(observe) {
    states.length = 0;
    for (const el of document.querySelectorAll<HTMLElement>("[data-parallax]")) {
      const state: ParallaxState = { el, value: 0, visible: false };
      states.push(state);
      observe(el, (visible) => {
        state.visible = visible;
        el.style.willChange = visible ? "transform" : "auto";
      });
    }
    return states.length;
  },
  reset() {
    for (const item of states) {
      item.value = 0;
      item.el.style.setProperty("--_parallax", "0");
      item.el.style.willChange = "auto";
    }
    states.length = 0;
  },
  step(alpha) {
    let needsMore = false;
    const vh = Math.max(1, globalThis.innerHeight);

    for (const item of states) {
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
  },
});

export const initParallax = parallaxLoop.init;
