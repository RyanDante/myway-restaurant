"use client";

import { useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { barePath, langOf } from "@/lib/i18n";
import { pageTitle } from "@/lib/pages";
import type { PagePath } from "@/lib/visitors";
import { languageChanged } from "./switch-language";

/** After a language change without a page load, updates what sits outside the page's own text. */
export function LanguageSync() {
  const pathname = usePathname();
  const lang = langOf(pathname);
  const shownLang = useRef(lang);

  useLayoutEffect(() => {
    if (shownLang.current === lang) return;
    shownLang.current = lang;
    document.documentElement.lang = lang;
    document.title = pageTitle(lang, barePath(pathname) as PagePath);
    languageChanged();
    // The words take up different space now, and the scroll animations measure on resize
    window.dispatchEvent(new Event("resize"));
  }, [lang, pathname]);

  return null;
}
