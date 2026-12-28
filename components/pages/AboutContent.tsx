"use client";

import { Fragment } from "react";
import { GoldDivider } from "@/components/ui/GoldDivider";
import { PageHeading } from "@/components/ui/PageHeading";
import { useCopy } from "@/components/use-lang";
import { defineCopy } from "@/lib/i18n";

const COPY = defineCopy({
  en: {
    label: "About MyWay",
    title: "Our Story",
    sections: [
      {
        title: "At the Heart of Molyko",
        text: "MyWay is a restaurant at UB Junction in Molyko, Buea, in the Lacave Building. We bring Cameroonian classics and international favourites to one table, in a warm dining room made for everyday meals and special moments.",
      },
      {
        title: "Our Kitchen",
        text: "Ndolé, ndomba and poulet DG share the menu with pizza, burgers, pasta and food from the grill. Our pastry counter bakes cakes and desserts, birthday cakes included, and the bar mixes cocktails with and without alcohol.",
      },
      {
        title: "Everyone Is Welcome",
        text: "Students, families, colleagues, couples and travellers all eat here. Come in for lunch or a late dinner, take your food away, or book a table to celebrate a birthday or a graduation.",
      },
    ],
  },
  fr: {
    label: "À propos de MyWay",
    title: "Notre histoire",
    sections: [
      {
        title: "Au cœur de Molyko",
        text: "MyWay est un restaurant situé à UB Junction, à Molyko, Buea, dans l’immeuble Lacave. Nous réunissons à la même table les classiques camerounais et les grands plats du monde, dans une salle chaleureuse, pour les repas de tous les jours comme pour les grandes occasions.",
      },
      {
        title: "Notre cuisine",
        text: "Le ndolè, le ndomba et le poulet DG côtoient les pizzas, les burgers, les pâtes et les grillades. Notre comptoir à pâtisseries prépare des gâteaux et des desserts, y compris pour les anniversaires, et le bar propose des cocktails avec et sans alcool.",
      },
      {
        title: "Tout le monde est le bienvenu",
        text: "Étudiants, familles, collègues, couples et voyageurs se retrouvent ici. Venez déjeuner ou dîner tard, emportez votre repas, ou réservez une table pour fêter un anniversaire ou un diplôme.",
      },
    ],
  },
});

export function AboutContent() {
  const t = useCopy(COPY);
  return (
    <div className="py-24 px-6 max-w-7xl mx-auto w-full">
      <PageHeading label={t.label} title={t.title} />
      <div className="max-w-3xl mx-auto space-y-12 text-center">
        {t.sections.map(({ title, text }, index) => (
          <Fragment key={index}>
            {index > 0 && <GoldDivider variant="gradient" className="max-w-xs mx-auto" />}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-white uppercase tracking-wider">{title}</h2>
              <p className="text-sm text-neutral-400 font-light leading-relaxed">{text}</p>
            </div>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
