import type { MenuItem } from "./constants";
import { DISH_DESCRIPTIONS } from "./dish-descriptions";

const MEAT_OR_FISH = /beef|chicken|ham\b|jambon|pork|lamb|meat|shrimp|prawn|fish|poulet|steak/i;
const MEATLESS_PIZZA = /veg|margherita|cheese|mushroom/i;

/** Every pizza was saved as vegetarian, even ham, and Bolognese as seafood. Such tags are left out. */
function isPlausible(tag: string, { nameEn, category }: MenuItem): boolean {
  if (tag === "Vegetarian" || tag === "Vegan") {
    return !MEAT_OR_FISH.test(nameEn) && (category !== "pizzas" || MEATLESS_PIZZA.test(nameEn));
  }
  return !(tag === "Seafood" && /bolognese/i.test(nameEn));
}

/** Readies a saved dish for visitors. What staff typed always wins over the prepared descriptions. */
export function prepareDish(item: MenuItem): MenuItem {
  const [en, fr] = DISH_DESCRIPTIONS[item.id] ?? ["", ""];
  return {
    ...item,
    descriptionEn: item.descriptionEn?.trim() || en,
    // French visitors should not get prepared text that differs from what staff wrote in English
    descriptionFr: item.descriptionFr?.trim() || item.descriptionEn?.trim() || fr,
    dietary: item.dietary?.filter((tag) => isPlausible(tag, item)),
    // Its category and picture were typed into each other's place, which hid it from the menu
    ...(item.category === "avocado_salade" ? { category: "salads", image: "avocado_salade" } : {}),
  };
}
