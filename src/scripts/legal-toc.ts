export function initLegalToc(): void {
  const tocLinks = document.querySelectorAll<HTMLAnchorElement>(
    "[data-legal-toc] a[data-section-id]",
  );
  const clauseSections = document.querySelectorAll<HTMLElement>(".legal-doc_article section[id]");

  if (tocLinks.length > 0 && clauseSections.length > 0 && "IntersectionObserver" in globalThis) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            continue;
          }
          const currentId = entry.target.getAttribute("id");
          for (const link of tocLinks) {
            if (link.dataset["sectionId"] === currentId) {
              link.dataset["active"] = "true";
            } else {
              delete link.dataset["active"];
            }
          }
        }
      },
      { rootMargin: "-20% 0px -70% 0px", threshold: 0 },
    );

    for (const section of clauseSections) {
      observer.observe(section);
    }

    globalThis.addEventListener(
      "pagehide",
      () => {
        observer.disconnect();
      },
      { once: true },
    );
  }

  for (const printBtn of document.querySelectorAll<HTMLButtonElement>("[data-legal-print]")) {
    if (printBtn.dataset["bound"] === "true") {
      continue;
    }
    printBtn.dataset["bound"] = "true";
    printBtn.addEventListener("click", () => {
      globalThis.print();
    });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initLegalToc, { once: true });
} else {
  initLegalToc();
}
