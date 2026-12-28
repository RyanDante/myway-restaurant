import type { Lang } from "./i18n";

/** Menu sections, in the order they appear. A dish in any other category is not shown. */
export const CATEGORIES: Record<string, Record<Lang, string>> = {
  starters: { en: "Starters & Appetizers", fr: "Entrées & Hors-d’œuvre" },
  salads: { en: "Salads", fr: "Salades" },
  burgers: { en: "Burgers", fr: "Burgers" },
  pizzas: { en: "Pizzas", fr: "Pizzas" },
  pasta_rice: { en: "Pasta & Rice", fr: "Pâtes & Riz" },
  chicken: { en: "Chicken Dishes", fr: "Plats de Poulet" },
  beef_lamb: { en: "Beef, Pork & Lamb", fr: "Bœuf, Porc & Agneau" },
  seafood: { en: "Seafood", fr: "Fruits de Mer" },
  local: { en: "Local Specialities (Cameroonian classics)", fr: "Spécialités Locales (classiques du Cameroun)" },
  desserts: { en: "Desserts", fr: "Desserts" },
  ice_cream: { en: "Ice Cream", fr: "Glaces" },
  fruit_juice: { en: "Natural Fruit Juice", fr: "Jus de Fruits Naturels" },
  cocktails_shakes: { en: "Cocktails & Shakes (alcoholic + mocktails)", fr: "Cocktails & Shakes (avec et sans alcool)" },
  wines_champagne: { en: "Wines & Champagne", fr: "Vins & Champagne" },
  non_alcoholic_beverages: { en: "Non-Alcoholic Beverages", fr: "Boissons Sans Alcool" },
  beers: { en: "Beers", fr: "Bières" },
  spirits_liqueurs: { en: "Spirits & Liqueurs", fr: "Spiritueux & Liqueurs" },
  drinks: { en: "Drinks & Cocktails", fr: "Boissons & Cocktails" },
};

export const DRINK_CATEGORIES = [
  "fruit_juice",
  "cocktails_shakes",
  "wines_champagne",
  "non_alcoholic_beverages",
  "beers",
  "spirits_liqueurs",
  "drinks",
];

/** Tags are stored in English. */
export const DIETARY_LABELS: Record<string, Record<Lang, string>> = {
  Vegetarian: { en: "Vegetarian", fr: "Végétarien" },
  Vegan: { en: "Vegan", fr: "Végan" },
  "Gluten-Free": { en: "Gluten-Free", fr: "Sans gluten" },
  Seafood: { en: "Seafood", fr: "Fruits de mer" },
  "Cameroonian Classic": { en: "Cameroonian Classic", fr: "Classique camerounais" },
};

export const dietaryLabel = (tag: string, lang: Lang) => DIETARY_LABELS[tag]?.[lang] ?? tag;
