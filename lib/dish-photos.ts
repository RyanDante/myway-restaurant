import "server-only";
import { getCloudinaryImageUrl } from "./cloudinary";
import type { MenuItem } from "./constants";

/** The fingerprint of the blue plate drawing that was uploaded as the photo of many dishes. */
const PLATE_DRAWING = "c1e1512f0db4dff658caea84eb3678d7";
const HOUR = 60 * 60;

async function hasPhoto(image: string | undefined): Promise<boolean> {
  if (!image) return false;
  const url = getCloudinaryImageUrl(image);
  if (!url.startsWith("https://res.cloudinary.com/")) return true;
  try {
    // The original file, because resized copies have other fingerprints
    const response = await fetch(url.replace("/f_auto,q_auto/", "/"), {
      method: "HEAD",
      signal: AbortSignal.timeout(8000),
      next: { revalidate: HOUR },
    });
    if (response.status === 404) return false;
    return !response.headers.get("etag")?.includes(PLATE_DRAWING);
  } catch {
    // The page still swaps in the drawing if the photo turns out not to load
    return true;
  }
}

/** Marks the dishes without a real photo. A photo uploaded later is noticed within the hour. */
export const markMissingPhotos = (menu: MenuItem[]): Promise<MenuItem[]> =>
  Promise.all(menu.map(async (dish) => ((await hasPhoto(dish.image)) ? dish : { ...dish, noPhoto: true })));
