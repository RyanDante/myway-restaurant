import { defineCopy, type Lang } from "./i18n";
import type { PagePath } from "./visitors";

interface PageText {
  title: string;
  description: string;
}

/** What search engines show for each page. */
export const PAGE_TEXT = defineCopy<Record<PagePath, PageText>>({
  en: {
    "/": {
      title: "MyWay Restaurant Buea: Cameroonian Food, Pizza and Grills",
      description:
        "MyWay is a restaurant at UB Junction, Molyko, Buea. Ndolé, poulet DG, pizza, burgers, grilled fish, cakes and cocktails. Open Tuesday to Sunday, noon to midnight.",
    },
    "/menu": {
      title: "Menu and Prices",
      description:
        "The full MyWay menu with prices in FCFA: Cameroonian dishes, pizza, burgers, grilled meat and fish, pasta, desserts, birthday cakes, cocktails and wine in Buea.",
    },
    "/reservations": {
      title: "Book a Table",
      description:
        "Book a table at MyWay in Molyko, Buea. Choose your date, time and number of guests, and pre-order your food if you like. We confirm by email.",
    },
    "/about": {
      title: "About Us",
      description:
        "About MyWay, a restaurant at UB Junction in Molyko, Buea, serving Cameroonian and international food to students, families and visitors.",
    },
    "/gallery": {
      title: "Photos",
      description: "Photos of the food, drinks and dining room at MyWay Restaurant in Molyko, Buea.",
    },
    "/contact": {
      title: "Contact, Address and Opening Hours",
      description:
        "Find MyWay in the Lacave Building, UB Junction, Molyko, Buea. Phone number, opening hours and a message form.",
    },
    "/privacy": {
      title: "Privacy Policy",
      description: "What MyWay Restaurant does with the details you give us when you book a table or send a message.",
    },
    "/terms": {
      title: "Terms and Conditions",
      description: "The terms for booking a table and pre-ordering food at MyWay Restaurant in Buea.",
    },
    "/accessibility": {
      title: "Accessibility",
      description: "How MyWay Restaurant makes its website and dining room accessible, and how to tell us about a problem.",
    },
  },
  fr: {
    "/": {
      title: "MyWay Restaurant Buea : cuisine camerounaise, pizzas et grillades",
      description:
        "MyWay est un restaurant à UB Junction, Molyko, Buea. Ndolè, poulet DG, pizzas, burgers, poisson grillé, gâteaux et cocktails. Ouvert du mardi au dimanche, de midi à minuit.",
    },
    "/menu": {
      title: "Menu et prix",
      description:
        "Le menu complet de MyWay avec les prix en FCFA : plats camerounais, pizzas, burgers, viandes et poissons grillés, pâtes, desserts, gâteaux d’anniversaire, cocktails et vins à Buea.",
    },
    "/reservations": {
      title: "Réserver une table",
      description:
        "Réservez une table chez MyWay à Molyko, Buea. Choisissez la date, l’heure et le nombre de convives, et précommandez vos plats si vous le souhaitez. Confirmation par e-mail.",
    },
    "/about": {
      title: "À propos",
      description:
        "Découvrez MyWay, un restaurant à UB Junction, Molyko, Buea, qui sert une cuisine camerounaise et internationale aux étudiants, aux familles et aux visiteurs.",
    },
    "/gallery": {
      title: "Photos",
      description: "Photos des plats, des boissons et de la salle du restaurant MyWay à Molyko, Buea.",
    },
    "/contact": {
      title: "Contact, adresse et horaires",
      description:
        "Retrouvez MyWay à l’immeuble Lacave, UB Junction, Molyko, Buea. Téléphone, horaires d’ouverture et formulaire de contact.",
    },
    "/privacy": {
      title: "Politique de confidentialité",
      description:
        "Ce que le restaurant MyWay fait des informations que vous donnez pour réserver une table ou envoyer un message.",
    },
    "/terms": {
      title: "Conditions générales",
      description: "Les conditions pour réserver une table et précommander des plats au restaurant MyWay à Buea.",
    },
    "/accessibility": {
      title: "Accessibilité",
      description:
        "Comment le restaurant MyWay rend son site et sa salle accessibles, et comment nous signaler un problème.",
    },
  },
});

export function pageTitle(lang: Lang, path: PagePath): string {
  const title = PAGE_TEXT[lang][path]?.title ?? "404";
  return path === "/" ? title : `${title} | MyWay Restaurant`;
}
