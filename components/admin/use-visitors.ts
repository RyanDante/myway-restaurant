"use client";

import { useCallback, useEffect, useState } from "react";
import { adminApi, errorText } from "@/lib/admin-session";
import type { VisitorData } from "@/lib/visitors";

const REFRESH_MS = 15_000;

export interface Visitors {
  data: VisitorData | null;
  error: string;
  reload: () => void;
}

/** Live visitors and page views, kept fresh while `active` and the page is on screen. */
export function useVisitors(active: boolean): Visitors {
  const [data, setData] = useState<VisitorData | null>(null);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    try {
      setData(await adminApi<VisitorData>("/api/admin/visitors"));
      setError("");
    } catch (reason) {
      setError(errorText(reason));
    }
  }, []);

  useEffect(() => {
    if (!active) return;
    const refresh = () => {
      if (document.visibilityState === "visible") void reload();
    };
    refresh();
    const timer = setInterval(refresh, REFRESH_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [active, reload]);

  return { data, error, reload };
}
