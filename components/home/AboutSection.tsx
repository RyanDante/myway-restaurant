"use client";

import React, { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { FaArrowRight } from "react-icons/fa";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getCloudinaryVideoUrl } from "@/lib/cloudinary";
import { OptimizedVideo } from "@/components/ui/OptimizedVideo";
import { useCopy, useLocalePath } from "@/components/use-lang";
import { defineCopy } from "@/lib/i18n";

const COPY = defineCopy({
  en: {
    kicker: "Your premium dining destination",
    title: "THE BEST CULINARY EXPERIENCE IN BUEA",
    action: "About Us",
    text: "A modern, stylish dining room at UB Junction, with Cameroonian and international dishes on one menu.",
    dishes: "Dishes & Drinks",
    days: "Days A Week",
  },
  fr: {
    kicker: "Votre table d’exception",
    title: "LA MEILLEURE EXPÉRIENCE CULINAIRE DE BUEA",
    action: "À propos",
    text: "Une salle moderne et élégante à UB Junction, avec des plats camerounais et internationaux sur une même carte.",
    dishes: "Plats & Boissons",
    days: "Jours Par Semaine",
  },
});

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger);
}

export function AboutSection() {
  const t = useCopy(COPY);
  const href = useLocalePath();
  const container = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useGSAP(
    () => {
      // Text reveal
      gsap.from(".about-text", {
        y: 50,
        opacity: 0,
        stagger: 0.15,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".about-text-container",
          start: "top 80%",
        },
      });

      // Image parallax
      gsap.to(imageRef.current, {
        yPercent: 20,
        ease: "none",
        scrollTrigger: {
          trigger: container.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });

      // Stats reveal
      gsap.from(".stat-box", {
        scale: 0.8,
        opacity: 0,
        stagger: 0.2,
        duration: 0.8,
        ease: "back.out(1.5)",
        scrollTrigger: {
          trigger: ".stats-container",
          start: "top 85%",
        },
      });
    },
    { scope: container },
  );

  return (
    <section
      ref={container}
      className="w-full bg-[#111111] py-32 overflow-hidden border-y border-neutral-900"
    >
      <div className="max-w-7xl mx-auto px-6 flex flex-col items-center text-center">
        {/* Headings */}
        <div className="about-text-container mb-16 flex flex-col items-center">
          <p className="about-text font-serif italic text-gold-500 text-xl md:text-2xl mb-6">
            {t.kicker}
          </p>
          <h2 className="about-text text-4xl md:text-6xl lg:text-7xl font-black uppercase tracking-tighter text-white max-w-5xl leading-[0.9]">
            {t.title}
          </h2>
        </div>

        {/* Parallax Image */}
        <div className="w-full h-[50vh] md:h-[70vh] relative overflow-hidden rounded-sm border border-neutral-800">
          <OptimizedVideo
            src={getCloudinaryVideoUrl("highlight2")}
            containerClassName="absolute inset-0"
            className="w-full h-full object-cover scale-100"
          />
          {/* Button overlaid on image */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
            <Link href={href("/about")} className="whitespace-nowrap bg-gold-500 hover:bg-gold-400 text-black px-8 py-4 rounded-full font-bold uppercase tracking-widest text-sm transition-transform duration-300 hover:scale-105 shadow-xl flex items-center gap-3">
              {t.action}
              <span className="w-6 h-6 bg-white rounded-full flex items-center justify-center text-black text-xs font-serif italic">
                <FaArrowRight />
              </span>
            </Link>
          </div>
        </div>

        {/* Stats Section */}
        <div className="stats-container w-full mt-24 flex flex-col md:flex-row justify-between items-center text-left gap-12 border-t border-neutral-800 pt-16">
          <p className="text-neutral-400 text-sm md:text-base max-w-sm leading-relaxed">
            {t.text}
          </p>

          <div className="flex gap-10">
            <div className="stat-box flex items-center gap-4">
              <span className="text-4xl md:text-6xl font-black text-white">
                150+
              </span>
              <span className="text-sm font-bold uppercase tracking-widest text-gold-500 max-w-20">
                {t.dishes}
              </span>
            </div>

            <div className="w-px h-16 bg-neutral-800 hidden md:block"></div>

            <div className="stat-box flex items-center gap-4 ">
              <span className="text-4xl md:text-6xl font-black text-white">
                6
              </span>
              <span className="text-sm font-bold uppercase tracking-widest text-gold-500 max-w-20">
                {t.days}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
