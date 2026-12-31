"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { useCopy, useLocalePath } from "@/components/use-lang";
import { useReveal } from "@/components/ui/use-reveal";
import { defineCopy } from "@/lib/i18n";

const COPY = defineCopy({
  en: { badge: "JOIN US TODAY • EXPERIENCE MYWAY •", lines: ["WHERE", "TO NEXT?"], action: "Reserve A Table" },
  fr: { badge: "REJOIGNEZ-NOUS • VIVEZ MYWAY •", lines: ["ON SE", "RETROUVE ?"], action: "Réserver une table" },
});

export function FinalCTA() {
  const t = useCopy(COPY);
  const href = useLocalePath();
  const container = useRef<HTMLElement>(null);

  useReveal(container);

  return (
    <section
      ref={container}
      className="relative w-full bg-[#0a0a0a] py-40 border-t border-neutral-900 overflow-hidden flex flex-col items-center justify-center"
    >
      {/* Background massive text overlay (faint) */}
      <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none overflow-hidden">
        <p aria-hidden="true" className="text-[20vw] font-black uppercase text-white whitespace-nowrap">
          MYWAY
        </p>
      </div>

      <div className="relative z-10 flex flex-col items-center">
        {/* Rotating Badge */}
        <div className="w-24 h-24 md:w-32 md:h-32 animate-spin [animation-duration:10s] motion-reduce:animate-none flex items-center justify-center mb-8">
          <svg
            viewBox="0 0 100 100"
            className="w-full h-full text-gold-500 fill-current"
          >
            <path
              id="circlePathBottom"
              d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0"
              fill="transparent"
            />
            <text fontSize="9" fontWeight="bold" letterSpacing="1.5">
              <textPath href="#circlePathBottom" startOffset="0%">
                {t.badge}
              </textPath>
            </text>
            <circle cx="50" cy="50" r="8" className="fill-background" />
          </svg>
        </div>

        {/* Heading */}
        <h2 data-reveal="grow" className="text-6xl md:text-8xl lg:text-[10rem] font-black uppercase tracking-tighter text-white text-center leading-[0.85] mb-12">
          {t.lines[0]} <br /> {t.lines[1]}
        </h2>

        {/* CTA Button */}
        <Link href={href("/reservations")} data-reveal="grow" className="bg-gold-500 hover:bg-gold-400 text-black px-12 py-6 rounded-full font-bold uppercase tracking-widest text-sm transition-transform duration-300 hover:scale-110 shadow-[0_0_40px_rgba(197,168,55,0.4)]">
          {t.action}
        </Link>
      </div>
    </section>
  );
}
