import type { Metadata } from "next";
import { CATEGORIES } from "./categories";
import { RESTAURANT_INFO, SERVICES, SITE_URL, type MenuItem } from "./constants";
import { getCloudinaryImageUrl } from "./cloudinary";
import { HOURS_SUMMARY } from "./hours";
import { isLang, localePath, type Lang } from "./i18n";
import { PAGE_TEXT, pageTitle } from "./pages";
import type { PagePath } from "./visitors";

const absolute = (lang: Lang, path: string) => SITE_URL + localePath(lang, path).replace(/^\/$/, "");
const RESTAURANT_ID = `${SITE_URL}/#restaurant`;

/** The same page in each language, so search engines show people the one they read. */
export const languageLinks = (path: string) => ({
  en: absolute("en", path),
  fr: absolute("fr", path),
  "x-default": absolute("en", path),
});

/** For a page's `generateMetadata`. Each page names itself, not the home page, as its own address. */
export const pageMetadata =
  (path: PagePath) =>
  async ({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> => {
    const { lang } = await params;
    if (!isLang(lang)) return {};
    const { description } = PAGE_TEXT[lang][path];
    const title = pageTitle(lang, path);
    return {
      title,
      description,
      alternates: { canonical: absolute(lang, path), languages: languageLinks(path) },
      openGraph: {
        title,
        description,
        url: absolute(lang, path),
        siteName: "MyWay Restaurant",
        locale: lang === "fr" ? "fr_FR" : "en_US",
        type: "website",
        images: [{ url: "/share.jpg", width: 1200, height: 630, alt: "MyWay Restaurant, Buea" }],
      },
      twitter: { card: "summary_large_image", title, description, images: ["/share.jpg"] },
    };
  };

/** Safe inside a script tag, whatever staff type in a dish name. */
export const jsonLdHtml = (data: object) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });

export const restaurantJsonLd = (lang: Lang) => ({
  "@context": "https://schema.org",
  "@type": "Restaurant",
  "@id": RESTAURANT_ID,
  name: "MyWay Restaurant",
  description: PAGE_TEXT[lang]["/"].description,
  url: absolute(lang, "/"),
  image: [`${SITE_URL}/share.jpg`, getCloudinaryImageUrl("fine_plating"), getCloudinaryImageUrl("interior")],
  telephone: RESTAURANT_INFO.phone.replace(/\s/g, ""),
  priceRange: "$$",
  currenciesAccepted: "XAF",
  hasMenu: absolute(lang, "/menu"),
  acceptsReservations: absolute(lang, "/reservations"),
  servesCuisine:
    lang === "fr"
      ? ["Camerounaise", "Internationale", "Pizza", "Fruits de mer"]
      : ["Cameroonian", "International", "Pizza", "Seafood"],
  address: {
    "@type": "PostalAddress",
    streetAddress: "Lacave Building, UB Junction, Molyko",
    addressLocality: "Buea",
    addressRegion: "Southwest Region",
    addressCountry: "CM",
  },
  openingHoursSpecification: HOURS_SUMMARY.filter(({ open }) => open).map(({ days, open, close }) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: days,
    opens: open,
    closes: close,
  })),
  amenityFeature: SERVICES[lang].map((name) => ({ "@type": "LocationFeatureSpecification", name, value: true })),
  sameAs: Object.values(RESTAURANT_INFO.socials),
});

/**
 * Dishes and prices for search engines. Dietary tags stay out: a wrong "vegetarian" or
 * "gluten-free" repeated by a search engine could hurt someone.
 */
export const menuJsonLd = (lang: Lang, menu: MenuItem[]) => {
  const text = (en: string, fr: string) => (lang === "fr" ? fr || en : en).trim();
  return {
    "@context": "https://schema.org",
    "@type": "Menu",
    "@id": `${absolute(lang, "/menu")}#menu`,
    name: `MyWay Restaurant: ${PAGE_TEXT[lang]["/menu"].title}`,
    url: absolute(lang, "/menu"),
    inLanguage: lang,
    provider: { "@id": RESTAURANT_ID },
    hasMenuSection: Object.entries(CATEGORIES).flatMap(([category, label]) => {
      // Dishes without a price are made to order, so there is no offer to publish
      const dishes = menu.filter((item) => item.category === category && item.price > 0);
      if (dishes.length === 0) return [];
      return {
        "@type": "MenuSection",
        name: label[lang],
        hasMenuItem: dishes.map((item) => ({
          "@type": "MenuItem",
          name: text(item.nameEn, item.nameFr),
          description: text(item.descriptionEn, item.descriptionFr) || undefined,
          image: item.image && !item.noPhoto ? getCloudinaryImageUrl(item.image) : undefined,
          offers: {
            "@type": "Offer",
            price: item.price,
            priceCurrency: "XAF",
            availability: `https://schema.org/${item.soldOut ? "SoldOut" : "InStock"}`,
          },
        })),
      };
    }),
  };
};
