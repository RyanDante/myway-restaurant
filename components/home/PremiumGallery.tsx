"use client";

import React, { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getCloudinaryVideoUrl } from "@/lib/cloudinary";
import { OptimizedVideo } from "@/components/ui/OptimizedVideo";
import { useCopy, useLocalePath } from "@/components/use-lang";
import { defineCopy } from "@/lib/i18n";

const COPY = defineCopy({
  en: {
    title: "A PREMIUM RESTAURANT IN THE HEART OF BUEA",
    text: "Discover a luxurious ambiance designed for those who appreciate the finer things in life. Our elegant dining room sets the perfect stage for any occasion.",
    action: "Our Menu",
  },
  fr: {
    title: "UN RESTAURANT D’EXCEPTION AU CŒUR DE BUEA",
    text: "Découvrez une ambiance raffinée, pensée pour ceux qui aiment les belles choses. Notre salle élégante est le cadre idéal pour toutes les occasions.",
    action: "Notre menu",
  },
});

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger);
}

export function PremiumGallery() {
  const t = useCopy(COPY);
  const href = useLocalePath();
  const container = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.from(".gallery-text", {
        x: -50,
        opacity: 0,
        stagger: 0.2,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: container.current,
          start: "top 75%",
        },
      });

      gsap.from(".gallery-img-1", {
        y: 100,
        opacity: 0,
        duration: 1.2,
        ease: "power3.out",
        scrollTrigger: {
          trigger: container.current,
          start: "top 70%",
        },
      });

      gsap.from(".gallery-img-2", {
        y: 150,
        opacity: 0,
        duration: 1.5,
        ease: "power3.out",
        scrollTrigger: {
          trigger: container.current,
          start: "top 60%",
        },
      });

      // Parallax on images
      gsap.to(".gallery-img-1", {
        yPercent: -15,
        ease: "none",
        scrollTrigger: {
          trigger: container.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(".gallery-img-2", {
        yPercent: -30,
        ease: "none",
        scrollTrigger: {
          trigger: container.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
    },
    { scope: container },
  );

  return (
    <section
      ref={container}
      className="w-full bg-background gap-2 py-32 overflow-hidden "
    >
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 items-center">
        {/* Left Text */}
        <div className="flex flex-col items-start pr-0 lg:pr-12">
          <h2 className="gallery-text text-5xl md:text-6xl font-black uppercase tracking-tighter text-white mb-8 leading-[0.9]">
            {t.title}
          </h2>
          <p className="gallery-text text-neutral-400 text-base md:text-lg mb-10 max-w-md">
            {t.text}
          </p>
          <Link
            href={href("/menu")}
            className="gallery-text translate-x-[10%] bg-gold-500 hover:bg-gold-400 text-black px-10 py-5 rounded-full font-bold uppercase tracking-widest text-sm transition-transform duration-300 hover:scale-105 shadow-xl cursor-pointer inline-block"
          >
            {t.action}
          </Link>
        </div>

        {/* Right Gallery (Split / Overlapping Images) */}
        <div
          className="
            relative
            w-full
            h-[350px]
            sm:h-[450px]
            md:h-[550px]
            lg:h-[700px]
            mt-16
            lg:mt-0
            overflow-hidden
            rounded-2xl
            px-10
          "
        >
          <OptimizedVideo
            src={getCloudinaryVideoUrl("showcase2")}
            containerClassName="absolute inset-0"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </section>
  );
}
