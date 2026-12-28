import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/firebase";
import { menuItemChangeSchema } from "@/lib/validations";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const denied = await requireAdmin(req);
    if (denied) return denied;

    if (!db) {
      return NextResponse.json({ error: "Firebase not configured" }, { status: 500 });
    }

    const { id } = await params;
    const parsed = menuItemChangeSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }
    // The database refuses fields that are present but undefined
    const change = Object.fromEntries(
      Object.entries(parsed.data).filter(([, value]) => value !== undefined),
    );

    const docRef = db.collection("menu").doc(id);
    if (!(await docRef.get()).exists) {
      return NextResponse.json({ error: "This dish no longer exists. Refresh the menu." }, { status: 404 });
    }
    await docRef.update(change);
    revalidatePath("/", "layout");

    return NextResponse.json({ success: true, data: { id, ...change } });
  } catch (error) {
    console.error("Failed to edit menu item:", error);
    return NextResponse.json({ error: "Could not save the menu item. Please try again." }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const denied = await requireAdmin(req);
    if (denied) return denied;

    if (!db) {
      return NextResponse.json({ error: "Firebase not configured" }, { status: 500 });
    }

    const { id } = await params;
    await db.collection("menu").doc(id).delete();
    revalidatePath("/", "layout");

    return NextResponse.json({ success: true, message: `Document ${id} deleted successfully` });
  } catch (error) {
    console.error("Failed to delete menu item:", error);
    return NextResponse.json({ error: "Could not delete the menu item. Please try again." }, { status: 500 });
  }
}
