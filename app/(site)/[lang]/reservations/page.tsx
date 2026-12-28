import { ReservationsContent } from "@/components/pages/ReservationsContent";
import { pageMetadata } from "@/lib/seo";

export const generateMetadata = pageMetadata("/reservations");

export default function ReservationsPage() {
  return <ReservationsContent />;
}
