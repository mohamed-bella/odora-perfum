"use client";

import type jquery from "jquery";

let jqueryUiPromise: Promise<typeof jquery> | null = null;

export function loadJqueryUi() {
  if (jqueryUiPromise) return jqueryUiPromise;

  jqueryUiPromise = import("jquery").then(async ({ default: jqueryInstance }) => {
    const browserWindow = window as Window & {
      jQuery?: typeof jqueryInstance;
      $?: typeof jqueryInstance;
    };
    browserWindow.jQuery = jqueryInstance;
    browserWindow.$ = jqueryInstance;

    if (typeof jqueryInstance.fn.autocomplete === "function") return jqueryInstance;

    await new Promise<void>((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>("script[data-admin-jquery-ui]");
      if (existing?.dataset.loaded === "true") {
        resolve();
        return;
      }

      const script = existing ?? document.createElement("script");
      script.addEventListener("load", () => {
        script.dataset.loaded = "true";
        resolve();
      }, { once: true });
      script.addEventListener("error", () => reject(new Error("Unable to load jQuery UI.")), { once: true });

      if (!existing) {
        script.src = "/vendor/jquery-ui.min.js";
        script.dataset.adminJqueryUi = "true";
        document.head.appendChild(script);
      }
    });

    return jqueryInstance;
  }).catch((error) => {
    jqueryUiPromise = null;
    throw error;
  });

  return jqueryUiPromise;
}
