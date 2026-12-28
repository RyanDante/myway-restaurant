import { TermsContent } from "@/components/pages/TermsContent";
import { pageMetadata } from "@/lib/seo";

export const generateMetadata = pageMetadata("/terms");

export default function TermsPage() {
  return <TermsContent />;
}
