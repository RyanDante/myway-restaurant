import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/firebase";
import { FALLBACK_MENU, type MenuItem } from "@/lib/constants";
import { newMenuItemSchema } from "@/lib/validations";

export async function GET() {
  try {
    if (!db) {
      console.warn("Firebase configuration is not set up. Serving fallback constants.");
      return NextResponse.json({ source: "fallback", data: FALLBACK_MENU });
    }

    const querySnapshot = await db.collection("menu").get();
    
    if (querySnapshot.empty) {
      console.warn("Firebase Firestore 'menu' collection is empty. Serving fallback constants.");
      return NextResponse.json({ source: "fallback", data: FALLBACK_MENU });
    }

    const menuItems = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json({ source: "firebase", data: menuItems });
  } catch (error) {
    console.error("Failed to query menu from Firebase Firestore:", error);
    return NextResponse.json({ source: "fallback-on-error", data: FALLBACK_MENU });
  }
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

    return NextResponse.json({ success: true, data: item }, { status: 201 });
  } catch (error) {
    console.error("Failed to add menu item:", error);
    return NextResponse.json({ error: "Could not add the menu item. Please try again." }, { status: 500 });
  }
}
