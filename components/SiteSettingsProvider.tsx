"use client";

import { createContext, useContext } from "react";
import type { SiteSettings } from "@/lib/validations";

/** Only what visitors may see. The alert email address stays on the server. */
type PublicSettings = Pick<SiteSettings, "bookingsOpen" | "whatsappNumber">;

const SettingsContext = createContext<PublicSettings | null>(null);

export function SiteSettingsProvider({
  bookingsOpen,
  whatsappNumber,
  children,
}: PublicSettings & { children: React.ReactNode }) {
  return (
    <SettingsContext value={{ bookingsOpen, whatsappNumber }}>{children}</SettingsContext>
  );
}

export function useSiteSettings(): PublicSettings {
  const settings = useContext(SettingsContext);
  if (!settings) throw new Error("useSiteSettings must be used inside SiteSettingsProvider");
  return settings;
}
