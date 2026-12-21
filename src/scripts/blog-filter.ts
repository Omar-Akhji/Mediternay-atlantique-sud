function updateFilterButtons(buttons: readonly HTMLButtonElement[], activeCategory: string): void {
  for (const button of buttons) {
    const isActive = (button.dataset["blogFilter"] ?? "all") === activeCategory;
    button.setAttribute("aria-pressed", isActive ? "true" : "false");
  }
}

export function resolveBlogCardSlot(
  visibleIndex: number,
  visibleCount: number,
): "big" | "small" | "full" {
  if (visibleIndex === visibleCount - 1 && visibleCount % 2 === 1) {
    return "full";
  }
  const cyclePos = visibleIndex % 4;
  return cyclePos === 0 || cyclePos === 3 ? "big" : "small";
}

function updateCardVisibility(cards: readonly HTMLElement[], activeCategory: string): number {
  const visibleCards: HTMLElement[] = [];
  for (const card of cards) {
    const cardCategory = card.dataset["category"] ?? "";
    const matches = activeCategory === "all" || cardCategory === activeCategory;
    card.hidden = !matches;
    if (matches) {
      visibleCards.push(card);
    }
  }
  for (const [idx, card] of visibleCards.entries()) {
    card.dataset["slot"] = resolveBlogCardSlot(idx, visibleCards.length);
  }
  return visibleCards.length;
}

function updateFilterStatus(status: HTMLElement | null, visibleCount: number): void {
  if (!status) {
    return;
  }
  const template =
    visibleCount === 1
      ? (status.dataset["countOne"] ?? "Showing {count} city guide")
      : (status.dataset["countOther"] ?? "Showing {count} city guides");
  status.textContent = template.replace("{count}", () => String(visibleCount));
}

interface BlogFilterElements {
  readonly buttons: readonly HTMLButtonElement[];
  readonly cards: readonly HTMLElement[];
  readonly empty: HTMLElement | null;
  readonly grid: HTMLElement;
  readonly status: HTMLElement | null;
}

function createBlogFilterHandler(elements: BlogFilterElements): (category: string) => void {
  return (category: string): void => {
    updateFilterButtons(elements.buttons, category);
    const visibleCount = updateCardVisibility(elements.cards, category);
    elements.grid.dataset["filtered"] = category === "all" ? "false" : "true";
    elements.grid.dataset["matchCount"] = String(visibleCount);
    if (elements.empty) {
      elements.empty.hidden = visibleCount > 0;
    }
    updateFilterStatus(elements.status, visibleCount);
  };
}

export function registerBlogAtlasFilter(): void {
  if (
    typeof HTMLElement === "undefined" ||
    typeof customElements === "undefined" ||
    customElements.get("blog-atlas-filter")
  ) {
    return;
  }

  class BlogAtlasFilter extends HTMLElement {
    private abortController: AbortController | null = null;

    public connectedCallback(): void {
      this.abortController?.abort();
      const controller = new AbortController();
      this.abortController = controller;

      const buttons = [...this.querySelectorAll<HTMLButtonElement>("[data-blog-filter]")];
      const cards = [...this.querySelectorAll<HTMLElement>("[data-blog-card]")];
      const grid = this.querySelector<HTMLElement>("[data-blog-grid]");
      const status = this.querySelector<HTMLElement>("[data-blog-status]");
      const empty = this.querySelector<HTMLElement>("[data-blog-empty]");
      const resetButton = this.querySelector<HTMLButtonElement>("[data-blog-reset]");

      if (!grid || buttons.length === 0 || cards.length === 0) {
        return;
      }

      const applyFilter = createBlogFilterHandler({ buttons, cards, empty, grid, status });

      for (const button of buttons) {
        button.addEventListener(
          "click",
          () => {
            applyFilter(button.dataset["blogFilter"] ?? "all");
          },
          { signal: controller.signal },
        );
      }

      resetButton?.addEventListener(
        "click",
        () => {
          applyFilter("all");
          buttons[0]?.focus();
        },
        { signal: controller.signal },
      );
    }

    public disconnectedCallback(): void {
      this.abortController?.abort();
      this.abortController = null;
    }
  }

  customElements.define("blog-atlas-filter", BlogAtlasFilter);
}

registerBlogAtlasFilter();
