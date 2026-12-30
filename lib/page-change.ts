import { barePath, defineCopy, langOf } from "./i18n";
import { PAGE_NAMES, type PagePath } from "./visitors";

/** Short names, large enough to read in the moment between two pages. */
const SHORT_NAMES = defineCopy<Record<PagePath, string>>({
  en: {
    "/": "Welcome",
    "/menu": "Menu",
    "/reservations": "Your Table",
    "/about": "Our Story",
    "/gallery": "Gallery",
    "/contact": "Find Us",
    "/privacy": "Privacy",
    "/terms": "Terms",
    "/accessibility": "Accessibility",
  },
  fr: {
    "/": "Bienvenue",
    "/menu": "Menu",
    "/reservations": "Votre table",
    "/about": "Notre histoire",
    "/gallery": "Galerie",
    "/contact": "Nous trouver",
    "/privacy": "Confidentialité",
    "/terms": "Conditions",
    "/accessibility": "Accessibilité",
  },
});

/** The name to show on the way to another page, or null when the link stays here or leaves the site. */
export function nameOfNextPage(to: URL, here: URL): string | null {
  const page = barePath(to.pathname);
  if (to.origin !== here.origin || !(page in PAGE_NAMES) || page === barePath(here.pathname)) return null;
  return SHORT_NAMES[langOf(to.pathname)][page as PagePath];
}
