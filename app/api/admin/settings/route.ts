import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { defaultAlertEmail } from "@/lib/email";
import { db } from "@/lib/firebase";
import { readSettings } from "@/lib/settings";
import { settingsSchema } from "@/lib/validations";

export async function GET(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  try {
    return NextResponse.json({ data: await readSettings(), defaultAlertEmail: defaultAlertEmail() });
  } catch (error) {
    // Defaults are not sent here, because saving them would overwrite the real settings.
    console.error("Failed to read settings:", error);
    return NextResponse.json({ error: "Could not load the settings. Please try again." }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  try {
    if (!db) {
      return NextResponse.json({ error: "Firebase not configured" }, { status: 503 });
    }

    const result = settingsSchema.safeParse(await req.json());
    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0].message }, { status: 400 });
    }

    await db.collection("settings").doc("site").set(result.data);
    // The site layout reads the settings, so every page is rebuilt on its next visit.
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true, data: result.data });
  } catch (error) {
    console.error("Failed to save settings:", error);
    return NextResponse.json({ error: "Could not save the settings. Please try again." }, { status: 500 });
  }
}
