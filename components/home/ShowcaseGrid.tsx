"use client";

import React, { useRef } from "react";
import { getCloudinaryImageUrl } from "@/lib/cloudinary";
import { useReveal } from "@/components/ui/use-reveal";
import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { useLang } from "@/components/use-lang";

const images = [
  { src: getCloudinaryImageUrl("steak"), alt: { en: "Steak at MyWay Restaurant", fr: "Steak au restaurant MyWay" } },
  {
    src: getCloudinaryImageUrl("twin_cocktail"),
    alt: { en: "Two cocktails at MyWay Restaurant", fr: "Deux cocktails au restaurant MyWay" },
  },
  {
    src: getCloudinaryImageUrl("salmon"),
    alt: { en: "Salmon at MyWay Restaurant", fr: "Saumon au restaurant MyWay" },
  },
];

export function ShowcaseGrid() {
  const lang = useLang();
  const container = useRef<HTMLDivElement>(null);

  useReveal(container);

  return (
    <section
      ref={container}
      className="w-full max-w-7xl mx-auto px-6 py-24 bg-background"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {images.map((img, i) => (
          <div
            key={i}
            data-reveal
            className={`relative w-full h-100 overflow-hidden ${i === 1 ? "md:-mt-12" : ""}`}
          >
            <OptimizedImage
              src={img.src}
              alt={img.alt[lang]}
              fill
              sizes="(max-width: 768px) calc(100vw - 48px), (max-width: 1280px) 33vw, 400px"
              containerClassName="absolute inset-0"
              className="object-cover transition-transform duration-700 hover:scale-110"
            />
            {/* Dark gradient overlay for luxury feel */}
            <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent opacity-60 z-1" />
          </div>
        ))}
      </div>
    </section>
  );
}
