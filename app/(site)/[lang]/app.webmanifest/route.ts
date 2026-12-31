import { TAGLINE } from "@/lib/constants";
import { LANGS, isLang, localePath } from "@/lib/i18n";
import { PAGE_TEXT } from "@/lib/pages";
import type { MetadataRoute } from "next";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

const SHORTCUTS = {
  en: { "/menu": "Menu", "/reservations": "Book a table" },
  fr: { "/menu": "Menu", "/reservations": "Réserver une table" },
};

/** What phones and computers need to install the site as an app. One per language, so it opens in the one it was installed in. */
export async function GET(_request: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) return new Response(null, { status: 404 });
  const manifest: MetadataRoute.Manifest = {
    id: "/",
    name: `MyWay Restaurant: ${TAGLINE[lang]}`,
    short_name: "MyWay",
    description: PAGE_TEXT[lang]["/"].description,
    lang,
    start_url: localePath(lang, "/"),
    scope: "/",
    display: "standalone",
    background_color: "#0a0a0a",
    theme_color: "#0a0a0a",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: Object.entries(SHORTCUTS[lang]).map(([path, name]) => ({ name, url: localePath(lang, path) })),
  };
  return Response.json(manifest, { headers: { "Content-Type": "application/manifest+json" } });
}
