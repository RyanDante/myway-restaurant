import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/firebase";

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  try {
    if (!db) {
      return NextResponse.json({ error: "Firebase not configured" }, { status: 503 });
    }

    const { id } = await params;
    await db.collection("messages").doc(id).delete();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete contact message:", error);
    return NextResponse.json({ error: "Could not delete the message. Please try again." }, { status: 500 });
  }
}
