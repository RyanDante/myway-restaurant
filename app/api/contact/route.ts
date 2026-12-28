import { after, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { sendContactMessage } from "@/lib/email";
import { db } from "@/lib/firebase";
import { allowIp, canEmailMessage } from "@/lib/rate-limit";
import { getSettings } from "@/lib/settings";
import { contactSchema, type ContactInput } from "@/lib/validations";
import type { ContactMessage } from "@/types";

export const maxDuration = 60;

const SAVE_TIMEOUT_MS = 15_000;

/** Saves the message for the admin page. Returns false instead of throwing. */
async function saveMessage(message: ContactInput): Promise<boolean> {
  if (!db) return false;
  try {
    await Promise.race([
      db.collection("messages").add({ ...message, createdAt: new Date().toISOString() }),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Saving the message timed out")), SAVE_TIMEOUT_MS),
      ),
    ]);
    return true;
  } catch (error) {
    console.error("Failed to save contact message:", error);
    return false;
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Hidden form field that people never see but simple bots fill in
    if (body?.contactUrl) {
      return NextResponse.json(
        { error: "We could not send your message. Please call +237 6 51 37 18 00." },
        { status: 400 },
      );
    }

    const validation = contactSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error.issues[0].message }, { status: 400 });
    }

    if (!allowIp(request, "contact")) {
      return NextResponse.json(
        { error: "Too many messages. Please try again in an hour or call +237 6 51 37 18 00." },
        { status: 429, headers: { "Retry-After": "3600" } },
      );
    }

    const message = validation.data;
    const [settings, canEmail] = await Promise.all([getSettings(), db ? canEmailMessage(db) : true]);

    if (await saveMessage(message)) {
      if (canEmail) after(() => sendContactMessage(message, settings));
      else console.error("Daily contact email cap reached. Message saved without an email.");
      return NextResponse.json({ success: true }, { status: 201 });
    }

    // Not saved, so only report success once the email has really gone out.
    if (canEmail && (await sendContactMessage(message, settings))) {
      return NextResponse.json({ success: true }, { status: 201 });
    }
  } catch (error) {
    console.error("Contact form error:", error);
  }
  return NextResponse.json(
    { error: "Sorry, we could not send your message. Please try again, or call +237 6 51 37 18 00." },
    { status: 500 },
  );
}

export async function GET(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  try {
    if (!db) return NextResponse.json({ data: [] });

    const snapshot = await db.collection("messages").orderBy("createdAt", "desc").limit(200).get();
    const data = snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id }) as ContactMessage);
    return NextResponse.json({ data });
  } catch (error) {
    console.error("Failed to load contact messages:", error);
    return NextResponse.json({ error: "Could not load the messages. Please try again." }, { status: 500 });
  }
}
