"use client";

import Link from "next/link";
import { useCopy, useLocalePath } from "@/components/use-lang";
import { PageHeading } from "@/components/ui/PageHeading";
import { defineCopy } from "@/lib/i18n";

const COPY = defineCopy({
  en: { label: "Page not found", title: "Nothing on this table", text: "This page does not exist, or it has moved.", action: "See the menu" },
  fr: { label: "Page introuvable", title: "Rien à cette table", text: "Cette page n’existe pas ou a été déplacée.", action: "Voir le menu" },
});

export default function NotFound() {
  const t = useCopy(COPY);
  const href = useLocalePath();
  return (
    <div className="mx-auto w-full max-w-4xl px-6 pb-24 pt-40 text-center">
      <PageHeading label={t.label} title={t.title} />
      <p className="mb-10 text-neutral-400">{t.text}</p>
      <Link
        href={href("/menu")}
        className="inline-block rounded-full bg-gold-500 px-8 py-4 text-sm font-bold uppercase tracking-widest text-black transition-colors hover:bg-gold-400"
      >
        {t.action}
      </Link>
    </div>
  );
}
