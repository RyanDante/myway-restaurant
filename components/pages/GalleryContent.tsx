"use client";

import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { PageHeading } from "@/components/ui/PageHeading";
import { useCopy } from "@/components/use-lang";
import { getCloudinaryImageUrl } from "@/lib/cloudinary";
import { defineCopy } from "@/lib/i18n";

const IMAGES = [
  "fine_plating",
  "interior",
  "masterchef",
  "interior_lounge",
  "wine_cellar",
  "desert1",
  "exterior",
  "cocktail_mix",
  "chef",
] as const;

type Photos = Record<(typeof IMAGES)[number], { title: string; category: string }>;

const COPY = defineCopy<{ label: string; title: string; photos: Photos }>({
  en: {
    label: "Visual Journey",
    title: "Our Gallery",
    photos: {
      fine_plating: { title: "Fine Plating", category: "Food" },
      interior: { title: "The Dining Room", category: "Interior" },
      masterchef: { title: "From Our Kitchen", category: "Food" },
      interior_lounge: { title: "The Lounge", category: "Interior" },
      wine_cellar: { title: "Wine Selection", category: "Drinks" },
      desert1: { title: "House Dessert", category: "Food" },
      exterior: { title: "Welcome to MyWay", category: "Exterior" },
      cocktail_mix: { title: "Cocktails", category: "Drinks" },
      chef: { title: "Our Chef", category: "Kitchen" },
    },
  },
  fr: {
    label: "Voyage en images",
    title: "Notre galerie",
    photos: {
      fine_plating: { title: "L’art du dressage", category: "Plats" },
      interior: { title: "La salle", category: "Intérieur" },
      masterchef: { title: "De notre cuisine", category: "Plats" },
      interior_lounge: { title: "Le lounge", category: "Intérieur" },
      wine_cellar: { title: "Sélection de vins", category: "Boissons" },
      desert1: { title: "Dessert maison", category: "Plats" },
      exterior: { title: "Bienvenue chez MyWay", category: "Extérieur" },
      cocktail_mix: { title: "Cocktails", category: "Boissons" },
      chef: { title: "Notre chef", category: "Cuisine" },
    },
  },
});

export function GalleryContent() {
  const t = useCopy(COPY);
  return (
    <div className="py-24 px-6 max-w-7xl mx-auto w-full">
      <PageHeading label={t.label} title={t.title} />

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {IMAGES.map((image) => {
          const { title, category } = t.photos[image];
          return (
            <div
              key={image}
              className="group relative overflow-hidden bg-neutral-900 border border-neutral-800 aspect-video md:aspect-square flex flex-col justify-end"
            >
              <OptimizedImage
                src={getCloudinaryImageUrl(image)}
                alt={title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                containerClassName="absolute inset-0"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent opacity-60 group-hover:opacity-85 transition-opacity duration-300 z-1" />

              <div className="relative z-2 p-6 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                <span className="text-[10px] text-gold-500 uppercase tracking-widest font-semibold">{category}</span>
                <h2 className="text-base font-bold text-white tracking-wider uppercase mt-1">{title}</h2>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
