import { ServedPage } from "@/components/layout/ServedPage";
import { GalleryContent } from "@/components/pages/GalleryContent";
import { pageMetadata } from "@/lib/seo";

export const generateMetadata = pageMetadata("/gallery");

export default function GalleryPage() {
  return (
    <ServedPage>
      <GalleryContent />
    </ServedPage>
  );
}
