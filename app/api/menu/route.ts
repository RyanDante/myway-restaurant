import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/firebase";
import type { MenuItem } from "@/lib/constants";
import { readMenu } from "@/lib/menu";
import { newMenuItemSchema } from "@/lib/validations";

export async function GET() {
  return NextResponse.json(await readMenu());
}

export async function POST(req: Request) {
  try {
    const denied = await requireAdmin(req);
    if (denied) return denied;

    if (!db) {
      return NextResponse.json({ error: "Firebase not configured" }, { status: 500 });
    }

    const parsed = newMenuItemSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { id: givenId, ...fields } = parsed.data;
    const id =
      givenId ||
      fields.nameEn
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    if (!id) {
      return NextResponse.json({ error: "Enter a dish ID, because the name has no plain letters." }, { status: 400 });
    }

    const item: MenuItem = { ...fields, id, nameFr: fields.nameFr || fields.nameEn };
    const docRef = db.collection("menu").doc(id);
    // Never writes over a dish that is already there
    const existing = await db.runTransaction(async (transaction) => {
      const doc = await transaction.get(docRef);
      if (doc.exists) return doc.data() as MenuItem;
      transaction.set(docRef, item);
      return null;
    });
    if (existing) {
      return NextResponse.json(
        {
          error: `The ID "${id}" already belongs to "${existing.nameEn}". Nothing was changed. Edit that dish, or enter a different dish ID.`,
        },
        { status: 409 },
      );
    }

    // The menu page is built ahead of time, so it needs telling
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true, data: item }, { status: 201 });
  } catch (error) {
    console.error("Failed to add menu item:", error);
    return NextResponse.json({ error: "Could not add the menu item. Please try again." }, { status: 500 });
  }
}
