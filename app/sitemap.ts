import type { MetadataRoute } from "next";
import { LANGS } from "@/lib/i18n";
import { languageLinks } from "@/lib/seo";
import { PAGE_NAMES } from "@/lib/visitors";

/** Every public page in both languages. */
export default function sitemap(): MetadataRoute.Sitemap {
  return Object.keys(PAGE_NAMES).flatMap((path) => {
    const languages = languageLinks(path);
    return LANGS.map((lang) => ({ url: languages[lang], alternates: { languages } }));
  });
}
