import { ServedPage } from "@/components/layout/ServedPage";
import { AccessibilityContent } from "@/components/pages/AccessibilityContent";
import { pageMetadata } from "@/lib/seo";

export const generateMetadata = pageMetadata("/accessibility");

export default function AccessibilityPage() {
  return (
    <ServedPage>
      <AccessibilityContent />
    </ServedPage>
  );
}
