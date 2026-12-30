import { getPathMatch } from "next/dist/shared/lib/router/utils/path-match";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { CATEGORIES } from "@/lib/categories";
import { SITE_URL, type MenuItem } from "@/lib/constants";
import { DISH_DESCRIPTIONS } from "@/lib/dish-descriptions";
import { prepareDish } from "@/lib/dishes";
import { FALLBACK_MENU } from "@/lib/fallback-menu";
import { errorText } from "@/lib/french-errors";
import { formatSlot, hoursLines } from "@/lib/hours";
import { barePath, langOf, localePath } from "@/lib/i18n";
import { nameOfNextPage } from "@/lib/page-change";
import { jsonLdHtml, menuJsonLd, pageMetadata } from "@/lib/seo";
import { contactSchema, reservationSchema } from "@/lib/validations";
import nextConfig from "@/next.config";

const dish = (change: Partial<MenuItem>): MenuItem => ({
  id: "new-dish",
  nameEn: "Dish",
  nameFr: "Plat",
  descriptionEn: "",
  descriptionFr: "",
  price: 1000,
  category: "pizzas",
  ...change,
});

describe("addresses", () => {
  it("puts English under /en and French under /fr", () => {
    expect(localePath("en", "/menu")).toBe("/en/menu");
    expect(localePath("en", "/")).toBe("/en");
    expect(localePath("fr", "/menu")).toBe("/fr/menu");
    expect(localePath("fr", "/")).toBe("/fr");
    for (const path of ["/", "/menu"]) {
      for (const lang of ["en", "fr"] as const) {
        expect(barePath(localePath(lang, path))).toBe(path);
        expect(langOf(localePath(lang, path))).toBe(lang);
      }
    }
    expect(langOf("/fries")).toBe("en");
  });

  it("sends older addresses to the English page and leaves everything else alone", async () => {
    const rules = await nextConfig.redirects!();
    const goesTo = (address: string) => {
      for (const { source, destination } of rules) {
        const match = getPathMatch(source)(address);
        if (match) return destination.replace(":path", match.path);
      }
    };
    expect(goesTo("/")).toBe("/en");
    expect(goesTo("/menu")).toBe("/en/menu");
    for (const address of ["/en", "/en/menu", "/fr", "/fr/menu", "/admin", "/api/live", "/sitemap.xml", "/share.jpg"]) {
      expect(goesTo(address), address).toBeUndefined();
    }
    // Vercel turns the page data for /menu into /menu.rsc before applying rewrites, which broke them once
    expect(nextConfig.rewrites).toBeUndefined();
  });

  it("gives each page its own address in search engines, linked to its translation", async () => {
    const metadata = await pageMetadata("/menu")({ params: Promise.resolve({ lang: "fr" }) });
    expect(metadata.alternates).toEqual({
      canonical: `${SITE_URL}/fr/menu`,
      languages: { en: `${SITE_URL}/en/menu`, fr: `${SITE_URL}/fr/menu`, "x-default": `${SITE_URL}/en/menu` },
    });
    const urls = sitemap().map(({ url }) => url);
    expect(urls).toHaveLength(18);
    expect(new Set(urls).size).toBe(18);
    expect(urls.some((url) => url.includes("admin"))).toBe(false);
  });
});

describe("the change between pages", () => {
  const next = (to: string, here = "/en/menu") => nameOfNextPage(new URL(to, SITE_URL), new URL(here, SITE_URL));

  it("names the next page in its own language", () => {
    expect(next("/en/reservations?preorder=pizza-7")).toBe("Your Table");
    expect(next("/fr/about", "/fr")).toBe("Notre histoire");
    expect(next("/en")).toBe("Welcome");
  });

  it("leaves other links to the browser: same page, other language, admin and other sites", () => {
    for (const to of ["/en/menu#desserts", "/fr/menu", "/admin", "/share.jpg", "https://wa.me/237676614893", "tel:+237676614893"]) {
      expect(next(to), to).toBeNull();
    }
  });
});

describe("dishes shown to visitors", () => {
  it("describes every dish in both languages, in a section that exists", () => {
    for (const item of FALLBACK_MENU.map(prepareDish)) {
      expect(item.descriptionEn, item.id).not.toBe("");
      expect(item.descriptionFr, item.id).not.toBe("");
      expect(CATEGORIES, item.id).toHaveProperty(item.category);
    }
    const ids = FALLBACK_MENU.map(({ id }) => id);
    expect(Object.keys(DISH_DESCRIPTIONS).filter((id) => !ids.includes(id))).toEqual([]);
  });

  it("prefers what staff wrote, in both languages", () => {
    const item = prepareDish(dish({ id: "pizza-7", descriptionEn: "Our own words" }));
    expect([item.descriptionEn, item.descriptionFr]).toEqual(["Our own words", "Our own words"]);
  });

  it("never calls meat or fish vegetarian", () => {
    expect(prepareDish(dish({ nameEn: "Ham Pizza", dietary: ["Vegetarian"] })).dietary).toEqual([]);
    expect(prepareDish(dish({ nameEn: "Vegetable Pizza", dietary: ["Vegetarian"] })).dietary).toEqual(["Vegetarian"]);
  });

  it("tells search engines the prices, leaves out dishes without one, and cannot break the page", () => {
    const data = menuJsonLd("fr", [
      dish({ nameFr: "</script>" }),
      dish({ price: 0 }),
      dish({ soldOut: true, dietary: ["Vegan"] }),
    ]);
    const [section] = data.hasMenuSection as { hasMenuItem: { offers: { price: number; availability: string } }[] }[];
    expect(section.hasMenuItem.map(({ offers }) => offers.availability.split("/").at(-1))).toEqual(["InStock", "SoldOut"]);
    expect(jsonLdHtml(data).__html).not.toMatch(/<|Vegan/);
  });
});

describe("French", () => {
  it("writes hours the French way", () => {
    expect(hoursLines("fr").map(({ label, hours }) => `${label}: ${hours}`)).toEqual([
      "Lundi: Fermé",
      "Mardi - Dimanche: 12 h 00 - minuit",
    ]);
    expect(formatSlot("7:30 PM", "fr")).toBe("19 h 30");
    expect(formatSlot("12:00 PM", "fr")).toBe("12 h 00");
  });

  it("translates every mistake the forms can report", () => {
    const long = "x".repeat(4000);
    const booking = { name: "Ada", email: "a@example.com", phone: "+237 600000000", guests: 2, date: "2099-01-06", time: "7:00 PM" };
    const results = [
      contactSchema.safeParse({ name: "", email: "", message: "" }),
      contactSchema.safeParse({ name: long, email: `${long}@example.com`, message: long }),
      reservationSchema.safeParse({ name: "", email: "", phone: "", guests: 0, date: "", time: "" }),
      reservationSchema.safeParse({ ...booking, guests: 21, phone: long, specialRequests: long, date: "2020-01-01" }),
      reservationSchema.safeParse({ ...booking, time: "3:00 AM" }),
      // A Monday
      reservationSchema.safeParse({ ...booking, date: "2099-01-05" }),
    ];
    const messages = results.flatMap(({ error }) => error?.issues.map(({ message }) => message) ?? []);
    expect(messages.length).toBeGreaterThan(12);
    expect(messages.filter((message) => errorText(message, "fr") === message)).toEqual([]);
    expect(errorText(messages[0], "en")).toBe(messages[0]);
  });
});
