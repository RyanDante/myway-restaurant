import { db } from "@/lib/firebase";
import { allowPing } from "@/lib/rate-limit";
import { pingSchema } from "@/lib/validations";
import { recordPing } from "@/lib/visitors";

/** A visitor's browser says which page is open. Nothing about the visitor is saved. */
export async function POST(req: Request) {
  const done = new Response(null, { status: 204 });
  // Previews and local copies share the live database, and would count as visitors.
  if (process.env.VERCEL_ENV !== "production" || !db) return done;

  try {
    const result = pingSchema.safeParse(await req.json());
    if (!result.success) return new Response(null, { status: 400 });
    if (!allowPing(req)) return new Response(null, { status: 429 });

    const { id, page } = result.data;
    // One document for everyone, so reading the count costs one read and nothing needs cleaning up.
    const ref = db.collection("live").doc("now");
    await db.runTransaction(async (transaction) => {
      const sessions = (await transaction.get(ref)).data()?.sessions ?? {};
      transaction.set(ref, { sessions: recordPing(sessions, id, page, Date.now()) });
    });
  } catch (error) {
    // A missed report only makes the counter briefly low.
    console.error("Failed to record a live visitor:", error);
  }
  return done;
}
