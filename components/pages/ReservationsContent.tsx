"use client";

import { Suspense } from "react";
import { ReservationForm } from "@/components/forms/ReservationForm";
import { PageHeading } from "@/components/ui/PageHeading";
import { useCopy } from "@/components/use-lang";
import { defineCopy } from "@/lib/i18n";
import type { BookableDish } from "@/types";

const COPY = defineCopy({
  en: {
    label: "Booking",
    title: "Book A Table",
    text: "Tell us when you would like to come and how many you are. Our team checks each request and emails you a confirmation.",
    loading: "Loading Booking Details...",
  },
  fr: {
    label: "Réservation",
    title: "Réserver une table",
    text: "Dites-nous quand vous souhaitez venir et combien vous serez. Notre équipe vérifie chaque demande et vous envoie une confirmation par e-mail.",
    loading: "Chargement de la réservation...",
  },
});

export function ReservationsContent({ menu }: { menu: BookableDish[] }) {
  const t = useCopy(COPY);
  return (
    <div className="py-24 px-6 max-w-7xl mx-auto w-full">
      <PageHeading label={t.label} title={t.title}>
        <p className="text-sm text-neutral-400 font-light mt-4 max-w-lg mx-auto leading-relaxed">{t.text}</p>
      </PageHeading>

      <Suspense
        fallback={
          <div className="text-center text-neutral-500 text-xs py-10 uppercase tracking-widest">{t.loading}</div>
        }
      >
        <ReservationForm menu={menu} />
      </Suspense>
    </div>
  );
}
