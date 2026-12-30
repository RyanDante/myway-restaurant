import type { MenuItem } from "./constants";

/** Read in order against the dish's English name. The first match wins. */
const BY_NAME = [
  [/\b(tea|coffee|infusion|chocolat chaud)\b/i, "tea", ["non_alcoholic_beverages"]],
  [/\bshots?\b/i, "shot", ["spirits_liqueurs"]],
  [/mo[eë]t|cliquot|champagne|bellaire|prosecco|brut/i, "champagne", ["wines_champagne"]],
  [/donut|doughnut|beignet/i, "donut", ["desserts"]],
  [/waffle|cr[eê]pe|pancake/i, "waffle", ["desserts"]],
  [/ice cream|sundae/i, "cone", ["desserts"]],
] as const;

const BY_CATEGORY = {
  salads: "salad",
  burgers: "burger",
  pizzas: "pizza",
  pasta_rice: "bowl",
  chicken: "chicken",
  beef_lamb: "steak",
  seafood: "fish",
  local: "pot",
  desserts: "cake",
  ice_cream: "cone",
  fruit_juice: "juice",
  cocktails_shakes: "cocktail",
  wines_champagne: "wine",
  non_alcoholic_beverages: "can",
  beers: "beer",
  spirits_liqueurs: "spirit",
  drinks: "cocktail",
} as const;

export type DishArtKind =
  | (typeof BY_NAME)[number][1]
  | (typeof BY_CATEGORY)[keyof typeof BY_CATEGORY]
  | "cloche";

/** Which drawing stands in for a dish without a photo. A covered plate suits anything else. */
export function dishArtKind({ nameEn, category }: Pick<MenuItem, "nameEn" | "category">): DishArtKind {
  const named = BY_NAME.find(
    ([pattern, , categories]) => (categories as readonly string[]).includes(category) && pattern.test(nameEn),
  );
  return named?.[1] ?? BY_CATEGORY[category as keyof typeof BY_CATEGORY] ?? "cloche";
}
