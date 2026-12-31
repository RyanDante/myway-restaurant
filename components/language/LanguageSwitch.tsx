"use client";

import { usePathname } from "next/navigation";
import { LANGS, barePath, langOf, localePath, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { switchLanguage } from "./switch-language";

/** Read aloud. Each starts with what the link shows, so asking for it by voice works. */
const NAMES: Record<Lang, string> = { en: "EN, English", fr: "FR, Français" };

/** Real links, so search engines find the French pages and "open in new tab" works. */
export function LanguageSwitch({ className }: { className?: string }) {
  const pathname = usePathname();
  const lang = langOf(pathname);

  return (
    <div className={cn("flex items-center", className)}>
      {LANGS.map((option) => (
        <a
          key={option}
          href={localePath(option, barePath(pathname))}
          hrefLang={option}
          lang={option}
          aria-label={NAMES[option]}
          aria-current={option === lang ? "true" : undefined}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            const box = event.currentTarget.getBoundingClientRect();
            void switchLanguage(option, { x: box.left + box.width / 2, y: box.top + box.height / 2 });
          }}
          className={cn(
            "p-2.5 text-xs font-bold uppercase tracking-widest transition-colors duration-500 focus-visible:outline-2 focus-visible:outline-gold-400",
            option === "fr" && "order-3",
            option === lang ? "text-gold-500" : "text-neutral-400 hover:text-white",
          )}
        >
          {option}
        </a>
      ))}
      {/* The diamond from the gold dividers turns over with each change */}
      <span
        aria-hidden="true"
        className={cn(
          "order-2 h-1.5 w-1.5 border border-gold-500 transition-transform duration-1000 ease-in-out motion-reduce:transition-none",
          lang === "fr" ? "rotate-[405deg] bg-gold-500" : "rotate-45",
        )}
      />
    </div>
  );
}
