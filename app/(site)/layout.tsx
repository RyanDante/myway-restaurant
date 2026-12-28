import React from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { WhatsappButton } from "@/components/ui/WhatsappButton";
import { ScrollToTop } from "@/components/ui/ScrollToTop";
import { LivePing } from "@/components/LivePing";
import { SiteSettingsProvider } from "@/components/SiteSettingsProvider";
import { getSettings } from "@/lib/settings";

// Saving the settings refreshes the pages at once. This only covers a failed read.
export const revalidate = 600;

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { bookingsOpen, whatsappNumber } = await getSettings();

  return (
    <SiteSettingsProvider bookingsOpen={bookingsOpen} whatsappNumber={whatsappNumber}>
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="grow flex flex-col">{children}</main>
        <Footer />
        <WhatsappButton />
        <ScrollToTop />
        <LivePing />
      </div>
    </SiteSettingsProvider>
  );
}
