const SUPPORTS_NATIVE_ANCHOR =
  typeof CSS !== "undefined"
  && CSS.supports("left", "anchor(left)")
  && CSS.supports("selector(:has(*))");

function bindMenuIndicator(menu: HTMLElement): void {
  const indicator = menu.querySelector<HTMLElement>("[data-nav-indicator]");
  if (!indicator || menu.dataset["navBound"] === "true") {
    return;
  }
  menu.dataset["navBound"] = "true";

  const links = [...menu.querySelectorAll<HTMLAnchorElement>("a.nav_link")];
  const getActive = () =>
    menu.querySelector<HTMLAnchorElement>(
      'a.nav_link[aria-current="page"], a.nav_link[aria-current="true"], a.nav_link[data-active="section"]',
    );

  let activeLink = getActive();
  let hoveredLink: HTMLAnchorElement | null = null;
  let leaveTimer: ReturnType<typeof globalThis.setTimeout> | null = null;
  let isVisible = false;

  const moveTo = (target: HTMLAnchorElement | null, immediate = false) => {
    const next = target ?? activeLink;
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
      isVisible = false;
      return;
    }

    const rect = next.getBoundingClientRect();
    const x = rect.left - menuRect.left;
    const y = rect.top - menuRect.top;
    const prefersReduced = globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;

    indicator.toggleAttribute("data-immediate", immediate || !isVisible || prefersReduced);
    indicator.style.setProperty("--indicator-x", `${x / 16}rem`);
    indicator.style.setProperty("--indicator-y", `${y / 16}rem`);
    indicator.style.setProperty("--indicator-w", `${rect.width / 16}rem`);
    indicator.style.setProperty("--indicator-h", `${rect.height / 16}rem`);
    indicator.dataset["visible"] = "true";
    isVisible = true;
  };

  moveTo(activeLink, true);

  menu.addEventListener("pointerover", (event) => {
    if (event.pointerType === "touch") {
      return;
    }
    if (leaveTimer !== null) {
      globalThis.clearTimeout(leaveTimer);
      leaveTimer = null;
    }
    if (!(event.target instanceof Element)) {
      return;
    }
    const link = event.target.closest<HTMLAnchorElement>("a.nav_link");
    if (!link || link === hoveredLink) {
      return;
    }
    hoveredLink = link;
    moveTo(link, false);
  });

  menu.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "touch") {
      return;
    }
    if (leaveTimer !== null) {
      globalThis.clearTimeout(leaveTimer);
    }
    leaveTimer = globalThis.setTimeout(() => {
      hoveredLink = null;
      moveTo(activeLink, false);
    }, 120);
  });

  menu.addEventListener("focusin", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }
    const link = event.target.closest<HTMLAnchorElement>("a.nav_link");
    if (link) {
      moveTo(link, false);
    }
  });

  menu.addEventListener("focusout", () => {
    if (!menu.matches(":focus-within")) {
      moveTo(hoveredLink ?? activeLink, false);
    }
  });

  const onLinkClick = (event: Event) => {
    if (!(event.currentTarget instanceof HTMLAnchorElement)) {
      return;
    }
    const link = event.currentTarget;
    activeLink = link;
    hoveredLink = link;
    moveTo(link, false);
  };

  for (const link of links) {
    link.addEventListener("click", onLinkClick);
  }

  let resizeRaf = 0;
  globalThis.addEventListener(
    "resize",
    () => {
      if (resizeRaf) {
        globalThis.cancelAnimationFrame(resizeRaf);
      }
      resizeRaf = globalThis.requestAnimationFrame(() => {
        moveTo(hoveredLink ?? activeLink, true);
      });
    },
    { passive: true },
  );
}

/** Initialize the sliding pill indicator fallback for all `[data-nav-menu]` instances. */
export function initNavIndicators(): void {
  if (typeof globalThis === "undefined" || SUPPORTS_NATIVE_ANCHOR) {
    return;
  }
  for (const menu of document.querySelectorAll<HTMLElement>("[data-nav-menu]")) {
    bindMenuIndicator(menu);
  }
}

if (typeof document !== "undefined" && !SUPPORTS_NATIVE_ANCHOR) {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initNavIndicators, { once: true });
  } else {
    initNavIndicators();
  }
}
