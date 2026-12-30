import { ServedPage } from "@/components/layout/ServedPage";
import { ModernHero } from "@/components/home/ModernHero";
import { CategoryBar } from "@/components/home/CategoryBar";
import { ShowcaseGrid } from "@/components/home/ShowcaseGrid";
import { AboutSection } from "@/components/home/AboutSection";
import { PremiumGallery } from "@/components/home/PremiumGallery";
import { FAQSection } from "@/components/home/FAQSection";
import { GuestReviews } from "@/components/home/GuestReviews";
import { FinalCTA } from "@/components/home/FinalCTA";
import { isLang } from "@/lib/i18n";
import { jsonLdHtml, pageMetadata, restaurantJsonLd } from "@/lib/seo";

export const generateMetadata = pageMetadata("/");

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;

  return (
    <ServedPage>
      <div className="flex flex-col w-full bg-background min-h-screen">
        {/* The restaurant's address, hours and phone, in the form search engines read */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLdHtml(restaurantJsonLd(isLang(lang) ? lang : "en"))}
        />
        <ModernHero />
        <CategoryBar />
        <ShowcaseGrid />
        <AboutSection />
        <PremiumGallery />
        <FAQSection />
        <GuestReviews />
        <FinalCTA />
      </div>
    </ServedPage>
  );
}
