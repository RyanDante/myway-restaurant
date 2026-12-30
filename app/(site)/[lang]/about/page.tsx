import { ServedPage } from "@/components/layout/ServedPage";
import { AboutContent } from "@/components/pages/AboutContent";
import { pageMetadata } from "@/lib/seo";

export const generateMetadata = pageMetadata("/about");

export default function AboutPage() {
  return (
    <ServedPage>
      <AboutContent />
    </ServedPage>
  );
}
