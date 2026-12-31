import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Analytics } from "@vercel/analytics/react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { ServingDome } from "@/components/layout/ServingDome";
import { LanguageSync } from "@/components/language/LanguageSync";
import { WhatsappButton } from "@/components/ui/WhatsappButton";
import { ScrollToTop } from "@/components/ui/ScrollToTop";
import { LivePing } from "@/components/LivePing";
import { OfflineSupport } from "@/components/OfflineSupport";
import { SiteSettingsProvider } from "@/components/SiteSettingsProvider";
import { SITE_URL } from "@/lib/constants";
import { LANGS, isLang } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";
import { fontVariables } from "../../fonts";
import "../../globals.css";

// Saving the settings or the menu refreshes the pages at once. This only covers a failed read.
export const revalidate = 600;

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

const googleCode = process.env.GOOGLE_SITE_VERIFICATION?.trim();
const bingCode = process.env.BING_SITE_VERIFICATION?.trim();

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    metadataBase: new URL(SITE_URL),
    manifest: `/${isLang(lang) ? lang : "en"}/app.webmanifest`,
    appleWebApp: { capable: true, title: "MyWay", statusBarStyle: "black" },
    verification: {
      ...(googleCode && { google: googleCode }),
      ...(bingCode && { other: { "msvalidate.01": bingCode } }),
    },
  };
}

export const viewport: Viewport = { themeColor: "#0a0a0a" };

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { bookingsOpen, whatsappNumber } = await getSettings();

  return (
    <html lang={lang} className={`${fontVariables} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <SiteSettingsProvider bookingsOpen={bookingsOpen} whatsappNumber={whatsappNumber}>
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="grow flex flex-col">{children}</main>
            <Footer />
            <WhatsappButton />
            <ScrollToTop />
            <LivePing />
            <OfflineSupport />
            <LanguageSync />
            <ServingDome />
          </div>
        </SiteSettingsProvider>
        <Analytics />
      </body>
    </html>
  );
}
