"use client";

import React from "react";
import Link from "next/link";
import { FaInstagram,FaFacebook, FaTiktok } from 'react-icons/fa';
import { useCopy, useLang, useLocalePath } from "@/components/use-lang";
import { ADDRESS, RESTAURANT_INFO, TAGLINE } from "@/lib/constants";
import { hoursLines } from "@/lib/hours";
import { defineCopy } from "@/lib/i18n";

const COPY = defineCopy({
  en: {
    hours: "Hours & Location",
    reservations: "Reservations",
    phone: "Phone",
    email: "Email",
    book: "Book a table online",
    rights: "All rights reserved.",
    privacy: "Privacy Policy",
    terms: "Terms of Service",
    accessibility: "Accessibility",
  },
  fr: {
    hours: "Horaires et adresse",
    reservations: "Réservations",
    phone: "Téléphone",
    email: "E-mail",
    book: "Réserver une table en ligne",
    rights: "Tous droits réservés.",
    privacy: "Confidentialité",
    terms: "Conditions générales",
    accessibility: "Accessibilité",
  },
});

export function Footer() {
  const t = useCopy(COPY);
  const lang = useLang();
  const href = useLocalePath();
  return (
    <footer className="w-full bg-neutral-950 border-t border-neutral-900 py-16 px-6 mt-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
        {/* Brand & Tagline */}
        <div className="flex flex-col space-y-4">
          <h2 className="text-xl font-bold tracking-widest text-gold-500">
            {RESTAURANT_INFO.name.toUpperCase()}
          </h2>
          <p className="text-sm text-neutral-400 max-w-xs font-light italic">
            &ldquo;{TAGLINE[lang]}&rdquo;
          </p>
          <div className="flex space-x-4 pt-2">
            <a
              href={RESTAURANT_INFO.socials.instagram}
              aria-label="Instagram"
              target="_blank"
              rel="noopener noreferrer"
              className="text-neutral-400 hover:text-gold-500 transition-colors text-sm"
            >
              <FaInstagram className="w-5 h-5" />
            </a>
            <a
              href={RESTAURANT_INFO.socials.facebook}
              aria-label="Facebook"
              target="_blank"
              rel="noopener noreferrer"
              className="text-neutral-400 hover:text-gold-500 transition-colors text-sm"
            >
              <FaFacebook className="w-5 h-5" />
            </a>
            <a
              href={RESTAURANT_INFO.socials.tiktok}
              aria-label="TikTok"
              target="_blank"
              rel="noopener noreferrer"
              className="text-neutral-400 hover:text-gold-500 transition-colors text-sm"
            >
             <FaTiktok className="w-5 h-5" />
            </a>
          </div>
        </div>

        {/* Hours & Contact */}
        <div className="flex flex-col space-y-4">
          <h3 className="text-sm font-semibold tracking-widest uppercase text-gold-500">
            {t.hours}
          </h3>
          <div className="text-sm text-neutral-400 space-y-2 font-light">
            {hoursLines(lang).map(({ key, label, hours }) => (
              <p key={key}>
                {label}: {hours}
              </p>
            ))}
            <p className="pt-2">{ADDRESS[lang]}</p>
          </div>
        </div>

        {/* Contact Info */}
        <div className="flex flex-col space-y-4">
          <h3 className="text-sm font-semibold tracking-widest uppercase text-gold-500">
            {t.reservations}
          </h3>
          <div className="text-sm text-neutral-400 space-y-2 font-light">
            <p>{t.phone}: {RESTAURANT_INFO.phone}</p>
            <p>{t.email}: {RESTAURANT_INFO.email}</p>
            <p className="pt-2">
              <Link
                href={href("/reservations")}
                className="text-gold-500 hover:underline"
              >
                {t.book}
              </Link>
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto border-t border-neutral-900 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-neutral-500 gap-4">
        <p>
          &copy; {new Date().getFullYear()} {RESTAURANT_INFO.name}. {t.rights}
        </p>
        <div className="flex space-x-6">
          <Link href={href("/privacy")} className="hover:text-neutral-300">
            {t.privacy}
          </Link>
          <Link href={href("/terms")} className="hover:text-neutral-300">
            {t.terms}
          </Link>
          <Link href={href("/accessibility")} className="hover:text-neutral-300">
            {t.accessibility}
          </Link>
        </div>
      </div>
    </footer>
  );
}
export default Footer;
