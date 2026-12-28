"use client";

import React from 'react';
import { FaWhatsapp } from 'react-icons/fa6';
import { useSiteSettings } from '@/components/SiteSettingsProvider';
import { useLang } from '@/components/use-lang';

interface WhatsappButtonProps {
  className?: string;
}

export function WhatsappButton({ className = '' }: WhatsappButtonProps) {
  const { whatsappNumber } = useSiteSettings();
  const lang = useLang();

  return (
    <a
      href={`https://wa.me/${whatsappNumber}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={lang === "fr" ? "Discuter sur WhatsApp" : "Chat on WhatsApp"}
      className={`fixed bottom-6 right-6 z-50 bg-[#25D366] text-white p-3.5 rounded-full shadow-lg hover:bg-[#20ba5a] transition-all duration-300 hover:scale-110 flex items-center justify-center ${className}`}
    >
       <FaWhatsapp className="w-8 h-8 text-white" />
    </a>
  );
}
