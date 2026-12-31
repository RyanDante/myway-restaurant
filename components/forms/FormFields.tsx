"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const never = () => () => {};

/** Locked until the page's code has loaded. Before that, what people type would be lost, or sent in the page address. */
export function FormFields({ className = "", children }: { className?: string; children: ReactNode }) {
  const hasLoaded = useSyncExternalStore(never, () => true, () => false);
  return (
    <fieldset disabled={!hasLoaded} className={`min-w-0 ${className}`}>
      {children}
    </fieldset>
  );
}
