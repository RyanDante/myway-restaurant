import { FALLBACK_MENU } from "./fallback-menu";
import type { BookableDish, PreorderLine } from "@/types";

interface Choices {
  guests: number;
  preorderType?: string;
  preorderedFood?: string;
  guestOrders?: unknown;
}

interface ChosenDish {
  id: string;
  /** The guest's number, or null when everyone has the same. */
  guest: number | null;
  amount: number;
}

function readGuestOrders(guestOrders: unknown): [string, unknown][] {
  let orders = guestOrders;
  if (typeof orders === "string") {
    try {
      orders = JSON.parse(orders || "{}");
    } catch {
      return [];
    }
  }
  return orders && typeof orders === "object" ? Object.entries(orders) : [];
}

/** The dishes ticked in the booking form. Returns nothing for missing or broken data. */
export function chosenDishes({ guests, preorderType, preorderedFood, guestOrders }: Choices): ChosenDish[] {
  if (preorderType === "same") return preorderedFood ? [{ id: preorderedFood, guest: null, amount: guests }] : [];
  if (preorderType !== "different") return [];
  return readGuestOrders(guestOrders).flatMap(([key, order]) => {
    const guest = Number(key);
    if (!Number.isInteger(guest) || guest < 1 || guest > guests) return [];
    const { foodId, drinkId } = (order ?? {}) as { foodId?: unknown; drinkId?: unknown };
    return [foodId, drinkId].flatMap((id) => (typeof id === "string" && id ? [{ id, guest, amount: 1 }] : []));
  });
}

/**
 * What was ordered ahead, with the names and prices saved when the booking was made. Bookings from before
 * those were saved are looked up in the menu, then in the built-in one.
 */
export function preorderLines(booking: Choices & { preorder?: PreorderLine[] }, menu: BookableDish[] = []): PreorderLine[] {
  if (booking.preorder) return booking.preorder;
  return chosenDishes(booking).flatMap(({ id, guest, amount }) => {
    const dish = menu.find((item) => item.id === id) ?? FALLBACK_MENU.find((item) => item.id === id);
    if (!dish) return [];
    return [{ guest, amount, nameEn: dish.nameEn, nameFr: dish.nameFr || dish.nameEn, price: dish.price }];
  });
}
