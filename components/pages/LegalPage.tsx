"use client";

import { PageHeading } from "@/components/ui/PageHeading";
import { useCopy } from "@/components/use-lang";
import { RESTAURANT_INFO } from "@/lib/constants";
import { defineCopy, type Lang } from "@/lib/i18n";

export interface LegalText {
  label: string;
  title: string;
  sections: { title: string; text?: string; points?: string[] }[];
}

const COPY = defineCopy({
  en: { updated: "Last Updated: July 2026", email: "Email", phone: "Phone" },
  fr: { updated: "Dernière mise à jour : juillet 2026", email: "E-mail", phone: "Téléphone" },
});

/** Numbered sections. With an email address, the last one ends with how to reach us. */
export function LegalPage({ copy, email }: { copy: Record<Lang, LegalText>; email?: string }) {
  const t = useCopy(COPY);
  const { label, title, sections } = useCopy(copy);
  return (
    <div className="py-24 px-6 max-w-4xl mx-auto w-full min-h-screen">
      <PageHeading label={label} title={title}>
        <p className="text-xs text-neutral-500 uppercase tracking-widest mt-4 font-mono">{t.updated}</p>
      </PageHeading>

      <div className="space-y-8 text-neutral-350 text-sm leading-relaxed font-light">
        {sections.map((section, index) => (
          <section key={index} className="space-y-3">
            <h2 className="text-lg font-bold text-gold-500 uppercase tracking-wider">
              {index + 1}. {section.title}
            </h2>
            {section.text && <p>{section.text}</p>}
            {section.points && (
              <ul className="list-disc list-inside pl-4 space-y-1.5 text-neutral-400">
                {section.points.map((point, pointIndex) => (
                  <li key={pointIndex}>{point}</li>
                ))}
              </ul>
            )}
            {email && index === sections.length - 1 && (
              <p className="text-neutral-400">
                {t.email}: <span className="text-gold-500">{email}</span>
                <br />
                {t.phone}: <span className="text-gold-500">{RESTAURANT_INFO.phone}</span>
              </p>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
