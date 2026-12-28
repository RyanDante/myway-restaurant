export const LANGS = ["en", "fr"] as const;
export type Lang = (typeof LANGS)[number];

export const isLang = (value: string): value is Lang => LANGS.includes(value as Lang);

/** English has no prefix, so the addresses people already know keep working. French lives under /fr. */
export const localePath = (lang: Lang, path: string) =>
  lang === "en" ? path : path === "/" ? "/fr" : `/fr${path}`;

export const langOf = (pathname: string): Lang => (/^\/fr(\/|$)/.test(pathname) ? "fr" : "en");

/** The path without its language. The server also sees English pages as /en/..., because of the rewrite. */
export const barePath = (pathname: string) => pathname.replace(/^\/(en|fr)(?=\/|$)/, "") || "/";

/** Text in both languages. TypeScript complains when the French is missing something. */
export const defineCopy = <T>(copy: { en: T; fr: NoInfer<T> }): Record<Lang, T> => copy;
