"use client";

import { ContactForm } from "@/components/forms/ContactForm";
import { PageHeading } from "@/components/ui/PageHeading";
import { useCopy, useLang } from "@/components/use-lang";
import { ADDRESS, RESTAURANT_INFO, SERVICES } from "@/lib/constants";
import { hoursLines } from "@/lib/hours";
import { defineCopy } from "@/lib/i18n";

const COPY = defineCopy({
  en: {
    label: "Concierge",
    title: "Contact Us",
    touch: "Get In Touch",
    location: "Location",
    hours: "Hours of Operation",
    services: "Services",
    direct: "Direct Contact",
    phone: "Phone",
    email: "Email",
    send: "Send Message",
  },
  fr: {
    label: "Conciergerie",
    title: "Contactez-nous",
    touch: "Nous joindre",
    location: "Adresse",
    hours: "Horaires d’ouverture",
    services: "Services",
    direct: "Contact direct",
    phone: "Téléphone",
    email: "E-mail",
    send: "Envoyer un message",
  },
});

const HEADING = "text-xs font-semibold uppercase tracking-widest text-gold-500 mb-1";
const TEXT = "text-sm text-neutral-400 font-light";

export function ContactContent() {
  const t = useCopy(COPY);
  const lang = useLang();
  return (
    <div className="py-24 px-6 max-w-7xl mx-auto w-full">
      <PageHeading label={t.label} title={t.title} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-4xl mx-auto">
        {/* Info Column */}
        <div className="space-y-8 bg-neutral-900 border border-neutral-800 p-8 rounded-lg">
          <h2 className="text-xl font-bold uppercase tracking-wider text-white">{t.touch}</h2>

          <div className="space-y-6">
            <div>
              <h3 className={HEADING}>{t.location}</h3>
              <p className={TEXT}>{ADDRESS[lang]}</p>
            </div>

            <div>
              <h3 className={HEADING}>{t.hours}</h3>
              {hoursLines(lang).map(({ key, label, hours }) => (
                <p key={key} className={TEXT}>
                  {label}: {hours}
                </p>
              ))}
            </div>

            <div>
              <h3 className={HEADING}>{t.services}</h3>
              <ul className={TEXT}>
                {SERVICES[lang].map((service) => (
                  <li key={service}>{service}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className={HEADING}>{t.direct}</h3>
              <p className={TEXT}>
                {t.phone}:{" "}
                <a href={`tel:${RESTAURANT_INFO.phone.replace(/\s/g, "")}`} className="hover:text-gold-500">
                  {RESTAURANT_INFO.phone}
                </a>
              </p>
              <p className={TEXT}>
                {t.email}: {RESTAURANT_INFO.email}
              </p>
            </div>
          </div>
        </div>

        {/* Form Column */}
        <div className="bg-neutral-900 border border-neutral-800 p-8 rounded-lg flex flex-col justify-center">
          <h2 className="text-xl font-bold uppercase tracking-wider text-white mb-6">{t.send}</h2>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
