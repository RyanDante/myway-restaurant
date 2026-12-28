import { MENU_COPY } from "./copy";
import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { getCloudinaryImageUrl } from "@/lib/cloudinary";
import type { MenuItem } from "@/lib/constants";
import { dishPrice } from "@/lib/utils";

/** The dishes staff starred in the admin page, in a row that scrolls sideways. */
export function ChefSpecials({
  items,
  currentLang,
  onSelect,
}: {
  items: MenuItem[];
  currentLang: "en" | "fr";
  onSelect: (item: MenuItem) => void;
}) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="chef-specials">
      <h2 id="chef-specials" className="font-serif text-3xl font-bold text-gold-400 md:text-4xl">
        {MENU_COPY[currentLang].specials}
      </h2>
      <ul className="mt-6 flex snap-x scheme-dark gap-5 overflow-x-auto pb-4">
        {items.map((item) => {
          const name = currentLang === "en" ? item.nameEn : item.nameFr;
          return (
            <li key={item.id} className="w-60 shrink-0 snap-start sm:w-72">
              <button
                type="button"
                onClick={() => onSelect(item)}
                className="group block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-400"
              >
                <OptimizedImage
                  src={getCloudinaryImageUrl(item.image || "logo")}
                  alt=""
                  width={400}
                  height={300}
                  containerClassName="aspect-4/3 w-full rounded-xl"
                  className="object-cover"
                />
                <span className="mt-3 block font-bold text-white transition-colors group-hover:text-gold-400">{name}</span>
                <span className="text-sm text-gold-500">{dishPrice(item.price, currentLang)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
