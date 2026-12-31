"use client";

import { useEffect } from "react";

/** Starts public/sw.js, which shows the offline page. After the page has loaded, so it never slows that down. */
export function OfflineSupport() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const start = () => {
      // Without it the site works as before
      navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => {});
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, []);
  return null;
}
