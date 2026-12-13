export function initLegalPrint(): void {
  if (typeof document === "undefined") {
    return;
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

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLegalPrint, { once: true });
  } else {
    initLegalPrint();
  }
}
