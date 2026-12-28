"use client";

import { FaTripadvisor } from "react-icons/fa";
import { GoldDivider } from "@/components/ui/GoldDivider";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { useCopy } from "@/components/use-lang";
import { RESTAURANT_INFO } from "@/lib/constants";
import { defineCopy } from "@/lib/i18n";

const COPY = defineCopy({
  en: {
    label: "Guest Reviews",
    title: ["Told by", "our guests"],
    text: "The best way to know a table is to ask the people who sat at it. Read what guests wrote about MyWay, and add your own words after your visit.",
    action: "Reviews on Tripadvisor",
  },
  fr: {
    label: "Avis des clients",
    title: ["Raconté par", "nos convives"],
    text: "Pour connaître une table, rien ne vaut l’avis de ceux qui s’y sont assis. Lisez ce que nos clients disent de MyWay, et ajoutez vos mots après votre visite.",
    action: "Les avis sur Tripadvisor",
  },
});

/** Links to real reviews. Only quote a guest here with a source visitors can check. */
export function GuestReviews() {
  const t = useCopy(COPY);
  return (
    <section className="border-t border-neutral-900 bg-neutral-950 px-6 py-24 text-center">
      <SectionLabel>{t.label}</SectionLabel>
      <h2 className="text-3xl font-black uppercase tracking-wider text-white md:text-5xl">
        {t.title[0]} <span className="font-serif lowercase italic text-gold-500">{t.title[1]}</span>
      </h2>
      <GoldDivider variant="diamond" className="mx-auto max-w-xs" />
      <p className="mx-auto mb-10 max-w-xl leading-relaxed text-neutral-400">{t.text}</p>
      <a
        href={RESTAURANT_INFO.socials.tripadvisor}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-3 rounded-full border border-gold-500 px-8 py-4 text-sm font-bold uppercase tracking-widest text-gold-500 transition-colors duration-300 hover:bg-gold-500 hover:text-black"
      >
        <FaTripadvisor className="h-6 w-6" aria-hidden="true" />
        {t.action}
      </a>
    </section>
  );
}
