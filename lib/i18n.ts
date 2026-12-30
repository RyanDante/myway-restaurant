export const LANGS = ["en", "fr"] as const;
export type Lang = (typeof LANGS)[number];

export const isLang = (value: string): value is Lang => LANGS.includes(value as Lang);

/** English lives under /en and French under /fr. Addresses without a language redirect to English, in next.config.ts. */
export const localePath = (lang: Lang, path: string) => (path === "/" ? `/${lang}` : `/${lang}${path}`);

export const langOf = (pathname: string): Lang => (/^\/fr(\/|$)/.test(pathname) ? "fr" : "en");

/** The path without its language. */
export const barePath = (pathname: string) => pathname.replace(/^\/(en|fr)(?=\/|$)/, "") || "/";

/** Text in both languages. TypeScript complains when the French is missing something. */
export const defineCopy = <T>(copy: { en: T; fr: NoInfer<T> }): Record<Lang, T> => copy;
