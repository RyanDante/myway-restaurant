import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

/** Any address that matches no page, so the "not found" page keeps the site's look and language. */
export default function MissingPage() {
  notFound();
}
