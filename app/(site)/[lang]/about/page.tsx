import { AboutContent } from "@/components/pages/AboutContent";
import { pageMetadata } from "@/lib/seo";

export const generateMetadata = pageMetadata("/about");

export default function AboutPage() {
  return <AboutContent />;
}
