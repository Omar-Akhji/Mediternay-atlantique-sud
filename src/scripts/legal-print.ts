import { bindPageLifecycle } from "./scroll-loop.ts";

let legalPrintController: AbortController | null = null;

function teardownLegalPrint(): void {
  legalPrintController?.abort();
  legalPrintController = null;
}

export function initLegalPrint(): void {
  if (typeof document === "undefined") {
    return;
  }
  teardownLegalPrint();
  legalPrintController = new AbortController();
  const { signal } = legalPrintController;

  for (const printBtn of document.querySelectorAll<HTMLButtonElement>("[data-legal-print]")) {
    printBtn.addEventListener(
      "click",
      () => {
        globalThis.print();
      },
      { signal },
    );
  }
}

bindPageLifecycle({ init: initLegalPrint, teardown: teardownLegalPrint });
