"use client";

import { useSyncExternalStore } from "react";

const KEY = "admin_token";
const listeners = new Set<() => void>();

const getToken = () => localStorage.getItem(KEY);

export function saveToken(token: string) {
  localStorage.setItem(KEY, token);
  listeners.forEach((listener) => listener());
}

export function clearToken() {
  localStorage.removeItem(KEY);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Fires when another tab logs in or out
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** The saved passcode, or null when logged out. */
export function useAdminToken(): string | null {
  return useSyncExternalStore(subscribe, getToken, () => null);
}

/** fetch with the saved passcode attached. */
export function adminFetch(url: string, init: RequestInit = {}): Promise<Response> {
  return fetch(url, {
    ...init,
    headers: {
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${getToken() ?? ""}`,
    },
  });
}
