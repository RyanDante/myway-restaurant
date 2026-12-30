import "server-only";
import { FALLBACK_MENU, type MenuItem } from "./constants";
import { prepareDish } from "./dishes";
import { db } from "./firebase";
import type { BookableDish } from "@/types";

/** The saved menu, or the built-in one when there is no database or it cannot be read. */
export async function readMenu(): Promise<{ source: string; data: MenuItem[] }> {
  try {
    if (!db) {
      console.warn("Firebase configuration is not set up. Serving fallback constants.");
      return { source: "fallback", data: FALLBACK_MENU };
    }
    const snapshot = await db.collection("menu").get();
    if (snapshot.empty) {
      console.warn("Firebase Firestore 'menu' collection is empty. Serving fallback constants.");
      return { source: "fallback", data: FALLBACK_MENU };
    }
    return { source: "firebase", data: snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as MenuItem) };
  } catch (error) {
    console.error("Failed to query menu from Firebase Firestore:", error);
    return { source: "fallback-on-error", data: FALLBACK_MENU };
  }
}

/** The menu as visitors and search engines see it. */
export const getPublicMenu = async (): Promise<MenuItem[]> => (await readMenu()).data.map(prepareDish);

/** The same menu for the booking form, with only what it shows, to keep the page light. */
export const getBookableMenu = async (): Promise<BookableDish[]> =>
  (await getPublicMenu()).map(({ id, nameEn, nameFr, price, category, soldOut }) => ({
    id,
    nameEn,
    nameFr,
    price,
    category,
    soldOut: soldOut ?? false,
  }));
