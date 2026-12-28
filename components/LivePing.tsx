"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { barePath } from "@/lib/i18n";
import { PAGE_NAMES, PING_MS } from "@/lib/visitors";

// New on every full page load and never stored, so it cannot follow anyone between visits.
let sessionId: string | undefined;

/** Tells the dashboard's live counter that this page is open, while it is on screen. */
export function LivePing() {
  // French and English versions count as the same page
  const page = barePath(usePathname());

  useEffect(() => {
    if (!(page in PAGE_NAMES)) return;
    const ping = () => {
      if (document.visibilityState !== "visible") return;
      sessionId ??= crypto.randomUUID();
      fetch("/api/live", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: sessionId, page }),
        keepalive: true,
      }).catch(() => {});
    };
    ping();
    const timer = setInterval(ping, PING_MS);
    document.addEventListener("visibilitychange", ping);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", ping);
    };
  }, [page]);

  return null;
}
