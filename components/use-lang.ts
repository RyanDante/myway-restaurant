"use client";

import { usePathname } from "next/navigation";
import { langOf, localePath, type Lang } from "@/lib/i18n";

/** The language comes from the address, so switching it redraws only the words and keeps everything else. */
export const useLang = (): Lang => langOf(usePathname());

export const useCopy = <T,>(copy: Record<Lang, T>): T => copy[useLang()];

/** Turns "/menu" into the same page in the visitor's language. */
export function useLocalePath() {
  const lang = useLang();
  return (path: string) => localePath(lang, path);
}
