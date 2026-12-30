import { ServedPage } from "@/components/layout/ServedPage";
import { ReservationsContent } from "@/components/pages/ReservationsContent";
import { getBookableMenu } from "@/lib/menu";
import { pageMetadata } from "@/lib/seo";

export const generateMetadata = pageMetadata("/reservations");

export default async function ReservationsPage() {
  return (
    <ServedPage>
      <ReservationsContent menu={await getBookableMenu()} />
    </ServedPage>
  );
}
