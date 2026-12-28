import { ContactContent } from "@/components/pages/ContactContent";
import { pageMetadata } from "@/lib/seo";

export const generateMetadata = pageMetadata("/contact");

export default function ContactPage() {
  return <ContactContent />;
}
