"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/admin-session";
import type { SiteSettings } from "@/lib/validations";
import type { ContactMessage } from "@/types";

const SEEN_KEY = "myway-admin-messages-seen";
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const CHECK_EVERY_MS = 5 * 60_000;

/** Remembered on this device only, so each member of staff has their own "new". */
export function markMessagesSeen() {
  try {
    localStorage.setItem(SEEN_KEY, new Date().toISOString());
  } catch {
    // Private windows can refuse storage. Messages then stay "new" for a week.
  }
}

function lastSeen(): string {
  try {
    const seen = localStorage.getItem(SEEN_KEY);
    if (seen) return seen;
  } catch {}
  return new Date(Date.now() - WEEK_MS).toISOString();
}

export interface Chores {
  /** Null while loading, "failed" when it could not be checked. */
  newMessages: ContactMessage[] | "failed" | null;
  bookingsOpen: boolean | "failed" | null;
}

/** The things outside the booking list that may need someone's attention. */
export function useChores(): Chores {
  const [chores, setChores] = useState<Chores>({ newMessages: null, bookingsOpen: null });

  useEffect(() => {
    let isCurrent = true;
    const check = async () => {
      const [messages, settings] = await Promise.allSettled([
        adminApi<{ data: ContactMessage[] }>("/api/contact"),
        adminApi<{ data: SiteSettings }>("/api/admin/settings"),
      ]);
      if (!isCurrent) return;
      const seen = lastSeen();
      setChores({
        newMessages:
          messages.status === "fulfilled" ? messages.value.data.filter(({ createdAt }) => createdAt > seen) : "failed",
        bookingsOpen: settings.status === "fulfilled" ? settings.value.data.bookingsOpen : "failed",
      });
    };
    void check();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void check();
    }, CHECK_EVERY_MS);
    return () => {
      isCurrent = false;
      clearInterval(timer);
    };
  }, []);

  return chores;
}
