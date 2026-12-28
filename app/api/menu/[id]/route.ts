import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import type { MenuItem } from "@/lib/constants";
import { db } from "@/lib/firebase";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const denied = requireAdmin(req);
    if (denied) return denied;

    if (!db) {
      return NextResponse.json({ error: "Firebase not configured" }, { status: 500 });
    }

    const { id } = await params;
    const body = await req.json();

    const updatedData: Partial<Omit<MenuItem, "id">> = {};
    if (body.nameEn !== undefined) updatedData.nameEn = body.nameEn;
    if (body.nameFr !== undefined) updatedData.nameFr = body.nameFr;
    if (body.descriptionEn !== undefined) updatedData.descriptionEn = body.descriptionEn;
    if (body.descriptionFr !== undefined) updatedData.descriptionFr = body.descriptionFr;
    if (body.price !== undefined) updatedData.price = Number(body.price);
    if (body.category !== undefined) updatedData.category = body.category;
    if (body.image !== undefined) updatedData.image = body.image;
    if (body.dietary !== undefined) updatedData.dietary = body.dietary;
    if (body.featured !== undefined) updatedData.featured = Boolean(body.featured);

    const docRef = db.collection("menu").doc(id);
    await docRef.update(updatedData);

    return NextResponse.json({ success: true, data: { id, ...updatedData } });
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
    const denied = requireAdmin(req);
    if (denied) return denied;

    if (!db) {
      return NextResponse.json({ error: "Firebase not configured" }, { status: 500 });
    }

    const { id } = await params;
    await db.collection("menu").doc(id).delete();

    return NextResponse.json({ success: true, message: `Document ${id} deleted successfully` });
  } catch (error) {
    console.error("Failed to delete menu item:", error);
    return NextResponse.json({ error: "Could not delete the menu item. Please try again." }, { status: 500 });
  }
}
