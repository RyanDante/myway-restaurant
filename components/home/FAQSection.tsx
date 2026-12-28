"use client";

import React, { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Plus, Minus } from "lucide-react";
import { GoldDivider } from "@/components/ui/GoldDivider";
import { useCopy, useLang } from "@/components/use-lang";
import { OPENING_HOURS, dayName, formatHours } from "@/lib/hours";
import { defineCopy } from "@/lib/i18n";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger);
}

/** Short, direct answers that hold on their own, because search engines and AI assistants quote them. */
const COPY = defineCopy<FAQCopy>({
  en: {
    label: "Good to Know",
    title: ["Frequently Asked", "Questions"],
    faqs: [
      {
        question: "Where is MyWay Restaurant in Buea?",
        answer: "MyWay is in the Lacave Building at UB Junction, in Molyko, Buea, close to the University of Buea.",
      },
      {
        question: "What are MyWay’s opening hours?",
        answer: "MyWay is open Tuesday to Sunday from noon to midnight, and closed on Mondays.",
        showHours: true,
      },
      {
        question: "What food does MyWay serve?",
        answer:
          "Cameroonian dishes such as ndolé, poulet DG and catfish ndomba, along with pizza, burgers, pasta, grilled meat and fish, cakes and desserts. The bar serves fresh juice, cocktails, beer and wine.",
      },
      {
        question: "How much does a meal cost?",
        answer:
          "Most main dishes cost between 3,500 and 7,500 FCFA. Burgers start at 1,500 FCFA and small pizzas at 5,000 FCFA. The menu page lists every price.",
      },
      {
        question: "Do I need to book a table?",
        answer:
          "We recommend it, especially for groups. You can book on this website for up to 20 guests, and we confirm by email. For a larger group, please call us.",
      },
      {
        question: "Can I celebrate a birthday or an event at MyWay?",
        answer:
          "Yes. We host birthdays and other celebrations, and we bake birthday cakes from 10,000 FCFA. Contact us in advance so we can prepare the cake and the table.",
      },
      {
        question: "Can I order takeaway or delivery?",
        answer:
          "Yes. Send us your order on WhatsApp with the green button on this page, and we will arrange pick-up or delivery with you.",
      },
    ],
  },
  fr: {
    label: "Bon à savoir",
    title: ["Questions", "fréquentes"],
    faqs: [
      {
        question: "Où se trouve le restaurant MyWay à Buea ?",
        answer:
          "MyWay se trouve dans l’immeuble Lacave, à UB Junction, à Molyko, Buea, près de l’Université de Buea.",
      },
      {
        question: "Quels sont les horaires de MyWay ?",
        answer: "MyWay est ouvert du mardi au dimanche, de midi à minuit, et fermé le lundi.",
        showHours: true,
      },
      {
        question: "Que mange-t-on chez MyWay ?",
        answer:
          "Des plats camerounais comme le ndolè, le poulet DG et le ndomba de mâchoiron, mais aussi des pizzas, des burgers, des pâtes, des viandes et poissons grillés, des gâteaux et des desserts. Le bar sert des jus frais, des cocktails, des bières et des vins.",
      },
      {
        question: "Combien coûte un repas ?",
        answer:
          "La plupart des plats coûtent entre 3 500 et 7 500 FCFA. Les burgers commencent à 1 500 FCFA et les petites pizzas à 5 000 FCFA. Tous les prix sont sur la page du menu.",
      },
      {
        question: "Faut-il réserver une table ?",
        answer:
          "Nous le recommandons, surtout pour les groupes. Vous pouvez réserver sur ce site jusqu’à 20 personnes, et nous confirmons par e-mail. Pour un groupe plus grand, appelez-nous.",
      },
      {
        question: "Peut-on fêter un anniversaire ou un événement chez MyWay ?",
        answer:
          "Oui. Nous accueillons les anniversaires et autres fêtes, et nous préparons des gâteaux d’anniversaire à partir de 10 000 FCFA. Contactez-nous à l’avance pour que tout soit prêt.",
      },
      {
        question: "Peut-on commander à emporter ou en livraison ?",
        answer:
          "Oui. Envoyez-nous votre commande sur WhatsApp avec le bouton vert de cette page, et nous organiserons le retrait ou la livraison avec vous.",
      },
    ],
  },
});

interface FAQ {
  question: string;
  answer: string;
  showHours?: boolean;
}

interface FAQCopy {
  label: string;
  title: string[];
  faqs: FAQ[];
}

function HoursTable() {
  const lang = useLang();
  return (
    <div className="mt-4 max-w-xs space-y-2 rounded-xl border border-gold-500/20 bg-neutral-950/40 p-4 font-mono text-sm">
      {OPENING_HOURS.map((day, index) => (
        <div
          key={day.day}
          className={`flex justify-between ${index > 0 ? "border-t border-neutral-900 pt-1.5" : ""}`}
        >
          <span className={day.open ? "text-neutral-300" : "text-rose-400"}>{dayName(day.day, lang)}</span>
          <span className={`font-bold ${day.open ? "text-white" : "text-rose-400"}`}>{formatHours(day, lang)}</span>
        </div>
      ))}
    </div>
  );
}

interface FAQItemProps {
  faq: FAQ;
  isOpen: boolean;
  onToggle: () => void;
  index: number;
}

const FAQItem = ({ faq, isOpen, onToggle, index }: FAQItemProps) => {
  return (
    <div
      className={`faq-item faq-item-${index} border-b border-gold-500/20 py-6`}
    >
      <button
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between text-left group"
      >
        <h3
          className={`text-lg md:text-xl font-bold tracking-wide transition-colors duration-300 ${
            isOpen ? "text-gold-400" : "text-white group-hover:text-gold-500/80"
          }`}
        >
          {faq.question}
        </h3>
        <div
          className={`ml-4 shrink-0 w-8 h-8 rounded-full border flex items-center justify-center transition-all duration-300 ${
            isOpen
              ? "border-gold-500 bg-gold-500 text-black rotate-180"
              : "border-neutral-700 text-neutral-400 group-hover:border-gold-500/50 group-hover:text-gold-500"
          }`}
        >
          {isOpen ? (
            <Minus className="w-4 h-4" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
        </div>
      </button>

      <div
        className={`grid transition-all duration-500 ease-in-out ${
          isOpen
            ? "grid-rows-[1fr] opacity-100 mt-4"
            : "grid-rows-[0fr] opacity-0 mt-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="text-neutral-400 leading-relaxed max-w-3xl pr-8">
            <p>{faq.answer}</p>
            {faq.showHours && <HoursTable />}
          </div>
        </div>
      </div>
    </div>
  );
};

export function FAQSection() {
  const t = useCopy(COPY);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const containerRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      // Title animation
      gsap.fromTo(
        ".faq-title-elem",
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          stagger: 0.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 80%",
          },
        },
      );

      // FAQ items stagger animation
      gsap.fromTo(
        ".faq-item",
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.15,
          ease: "power2.out",
          scrollTrigger: {
            trigger: ".faq-list",
            start: "top 85%",
          },
        },
      );
    },
    { scope: containerRef },
  );

  return (
    <section
      ref={containerRef}
      className="py-24 relative bg-black overflow-hidden"
    >
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
        <div className="absolute left-[-35%] top-[5%] w-[80%] h-[80%] bg-[radial-gradient(closest-side,rgb(197_168_55/0.06),transparent)]" />
        <div className="absolute right-[-35%] bottom-[-5%] w-[70%] h-[70%] bg-[radial-gradient(closest-side,rgb(197_168_55/0.06),transparent)]" />
      </div>

      <div className="max-w-4xl mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <p className="faq-title-elem text-gold-500 font-bold tracking-widest text-sm uppercase mb-4">
            {t.label}
          </p>
          <h2 className="faq-title-elem text-3xl md:text-5xl font-black text-white uppercase tracking-wider mb-6">
            {t.title[0]}{" "}
            <span className="text-gold-500 italic font-serif lowercase">
              {t.title[1]}
            </span>
          </h2>
          <div className="faq-title-elem">
            <GoldDivider variant="diamond" className="max-w-xs mx-auto" />
          </div>
        </div>

        <div className="faq-list mt-12">
          {t.faqs.map((faq, index) => (
            <FAQItem
              key={index}
              index={index}
              faq={faq}
              isOpen={openIndex === index}
              onToggle={() => setOpenIndex(openIndex === index ? null : index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
