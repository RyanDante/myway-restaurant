import { ServedPage } from "@/components/layout/ServedPage";
import { MenuBrowser } from "@/components/menu/MenuBrowser";
import { markMissingPhotos } from "@/lib/dish-photos";
import { isLang } from "@/lib/i18n";
import { getPublicMenu } from "@/lib/menu";
import { jsonLdHtml, menuJsonLd, pageMetadata } from "@/lib/seo";

export const generateMetadata = pageMetadata("/menu");

export default async function MenuPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const menu = await markMissingPhotos(await getPublicMenu());

  return (
    <ServedPage>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdHtml(menuJsonLd(isLang(lang) ? lang : "en", menu))}
      />
      <MenuBrowser menu={menu} />
    </ServedPage>
  );
}
