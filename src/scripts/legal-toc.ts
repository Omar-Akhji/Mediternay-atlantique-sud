export function initLegalToc(): void {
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
