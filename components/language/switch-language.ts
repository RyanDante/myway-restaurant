import { barePath, langOf, localePath, type Lang } from "@/lib/i18n";
import { clearLetters, lettersArrive, lettersLeave, type Point } from "./letter-wave";

/** If the new words have not appeared by then, show the page as it is. */
const GIVE_UP_MS = 3000;

let origin: Point | null = null;
let isBusy = false;
let giveUp: ReturnType<typeof setTimeout> | undefined;

function finish() {
  clearTimeout(giveUp);
  clearLetters();
  document.body.getAnimations().forEach((animation) => animation.cancel());
  origin = null;
  isBusy = false;
}

/**
 * Changes the address without loading a page. Every text reads its language from the address, so
 * only the words change: scroll position, filters and half-filled forms all stay.
 */
export async function switchLanguage(lang: Lang, from: Point) {
  if (isBusy || langOf(location.pathname) === lang) return;
  isBusy = true;
  giveUp = setTimeout(finish, GIVE_UP_MS);

  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    await lettersLeave(from);
    origin = from;
  }
  // Read now, because the visitor may have followed a link during the animation
  const { pathname, search, hash } = location;
  if (langOf(pathname) === lang) return finish();
  history.pushState(null, "", localePath(lang, barePath(pathname)) + search + hash);
}

/** Called once the new words are in the page but not yet painted. */
export function languageChanged() {
  if (origin) void lettersArrive(origin).then(finish, finish);
  else finish();
}
