"use client";

import React, { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FaClock, FaTripadvisor } from "react-icons/fa";
import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { useCopy, useLang, useLocalePath } from "@/components/use-lang";
import { RESTAURANT_INFO } from "@/lib/constants";
import { hoursLines } from "@/lib/hours";
import { defineCopy } from "@/lib/i18n";

const COPY = defineCopy({
  en: {
    lines: ["SYMPHONY", "OF", "TASTE", "EXPERIENCE"],
    place: "MyWay, a restaurant in Molyko, Buea",
    reviews: "Guest Reviews",
    reviewsAt: "Read them on Tripadvisor",
    action: "Book A Table",
  },
  fr: {
    lines: ["SYMPHONIE", "DE", "SAVEURS", "INOUBLIABLE"],
    place: "MyWay, un restaurant à Molyko, Buea",
    reviews: "Avis des clients",
    reviewsAt: "À lire sur Tripadvisor",
    action: "Réserver une table",
  },
});

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger);
}

export function ModernHero() {
  const t = useCopy(COPY);
  const lang = useLang();
  const href = useLocalePath();
  const open = hoursLines(lang).at(-1)!;
  const container = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      // Micro-banner rating entry
      gsap.fromTo(
        ".hero-rating-badge",
        { opacity: 0, y: -20 },
        { opacity: 1, y: 0, duration: 1, ease: "power3.out", delay: 0.1 },
      );

      // Text entrance animation
      gsap.fromTo(
        ".hero-heading-line",
        { y: 100, opacity: 0, rotateX: -45 },
        {
          y: 0,
          opacity: 1,
          rotateX: 0,
          duration: 1.2,
          stagger: 0.2,
          ease: "power4.out",
          delay: 0.2,
        },
      );

      gsap.fromTo(
        ".hero-fade",
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          stagger: 0.2,
          ease: "power3.out",
          delay: 1,
        },
      );

      // Floating side images
      gsap.to(".float-img", {
        y: "+=20",
        duration: 3,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 0.5,
      });

      // Entry animation for floating cards
      gsap.fromTo(
        [".float-card-1", ".float-card-2"],
        { opacity: 0, scale: 0.8, y: 50 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 1.2,
          ease: "back.out(1.5)",
          delay: 0.8,
          stagger: 0.2,
        },
      );

      // Idle floating animation on inner cards
      gsap.to(".float-card-inner-1", {
        y: -12,
        duration: 2.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      gsap.to(".float-card-inner-2", {
        y: 12,
        duration: 3,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      // Parallax Scroll Motion using ScrollTrigger on outer cards
      gsap.to(".float-card-1", {
        yPercent: -45,
        ease: "none",
        scrollTrigger: {
          trigger: container.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(".float-card-2", {
        yPercent: 45,
        ease: "none",
        scrollTrigger: {
          trigger: container.current,
          start: "top top",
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
      className="relative w-full min-h-[95vh] flex flex-col items-center justify-center pt-36 pb-16 overflow-hidden bg-background"
    >
      {/* Side floating images */}
      <div className="absolute left-0 top-1/4 -translate-x-1/2 float-img hidden md:block">
        <div className="relative w-64 h-64 rounded-full overflow-hidden border-8 border-background shadow-2xl">
          <OptimizedImage
            src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=400"
            alt=""
            fill
            sizes="256px"
            containerClassName="absolute inset-0"
            className="object-cover"
          />
        </div>
      </div>
      <div className="absolute right-0 top-1/3 translate-x-1/3 float-img hidden md:block">
        <div className="relative w-72 h-72 rounded-full overflow-hidden border-8 border-background shadow-2xl">
          <OptimizedImage
            src="https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&q=80&w=400"
            alt=""
            fill
            sizes="288px"
            containerClassName="absolute inset-0"
            className="object-cover"
          />
        </div>
      </div>

      {/* Floating social proof divs */}
      <div className="absolute top-[12%] left-[3%] md:left-[10%] lg:left-[15%] z-25 float-card-1 pointer-events-none md:pointer-events-auto">
        <div className="float-card-inner-1 px-5 py-3.5 rounded-2xl bg-black/40 border border-gold-500/20 backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex items-center gap-3.5 transition-all duration-300 hover:border-gold-500/40 hover:bg-black/60">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gold-500/10 text-gold-500 shadow-[0_0_15px_rgba(197,168,55,0.2)]">
             <FaClock size={24} />
          </div>
          <div>
            <div className="text-white font-black text-sm tracking-wide">
              {open.label}
            </div>
            <div className="text-neutral-400 text-[10px] font-bold tracking-wider uppercase">
              {open.hours}
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-[10%] right-[1%] md:right-[10%] lg:right-[15%] z-25 float-card-2 pointer-events-none md:pointer-events-auto">
        <a
          href={RESTAURANT_INFO.socials.tripadvisor}
          target="_blank"
          rel="noopener noreferrer"
          className="float-card-inner-2 px-5 py-3.5 rounded-2xl bg-black/40 border border-gold-500/20 backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex items-center gap-3.5 transition-all duration-300 hover:border-gold-500/40 hover:bg-black/60">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
              <FaTripadvisor size={28} />
          </div>
          <div>
            <div className="text-white font-black text-sm tracking-wide">
              {t.reviews}
            </div>
            <div className="text-neutral-400 text-[10px] font-bold tracking-wider uppercase">
              {t.reviewsAt}
            </div>
          </div>
        </a>
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 flex flex-col items-center">
        {/* Main Massive Typography */}
        <h1 className="text-center w-full flex flex-col items-center mt-4 perspective-1000">
          <span className="overflow-hidden">
            <span className="hero-heading-line block text-[12vw] leading-[0.85] font-black uppercase tracking-tighter text-white">{t.lines[0]}</span>
          </span>{" "}
          <span className="overflow-hidden flex items-center">
            <span className="hero-heading-line block text-[12vw] leading-[0.85] font-black uppercase tracking-tighter text-white">
              {t.lines[1]}{" "}
              <span className="font-serif italic text-gold-500 font-normal inline-block pr-[0.16em]">{t.lines[2]}</span>
            </span>
          </span>{" "}
          <span className="overflow-hidden">
            <span className="hero-heading-line block text-[12vw] leading-[0.85] font-black uppercase tracking-tighter text-white">{t.lines[3]}</span>
          </span>{" "}
          <span className="hero-fade mt-6 block text-sm font-medium tracking-wide text-neutral-300 md:text-base">
            {t.place}
          </span>
        </h1>

        {/* Bottom Description & CTA */}
        <div className="mt-8 md:mt-16 w-full max-w-3xl flex flex-col md:flex-row items-center justify-center gap-12 md:gap-8 hero-fade">
          <Link
            href={href("/reservations")}
            className="w-full sm:w-auto text-center bg-gold-500 hover:bg-gold-400 text-black px-8 py-4 md:px-10 md:py-5 rounded-full font-bold uppercase tracking-widest text-xs md:text-sm transition-all duration-300 hover:scale-105 shadow-[0_0_30px_rgba(197,168,55,0.3)] shrink-0"
          >
            {t.action}
          </Link>
        </div>
      </div>
    </section>
  );
}
