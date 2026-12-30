import { ServedPage } from "@/components/layout/ServedPage";
import { PrivacyContent } from "@/components/pages/PrivacyContent";
import { pageMetadata } from "@/lib/seo";

export const generateMetadata = pageMetadata("/privacy");

export default function PrivacyPage() {
  return (
    <ServedPage>
      <PrivacyContent />
    </ServedPage>
  );
}
