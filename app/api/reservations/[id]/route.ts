import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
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

    if (!body.status) {
      return NextResponse.json({ error: "Status field is required" }, { status: 400 });
    }

    const docRef = db.collection("reservations").doc(id);
    await docRef.update({ status: body.status });

    return NextResponse.json({ success: true, message: `Reservation ${id} status updated to ${body.status}` });
  } catch (error: any) {
    console.error("Failed to update reservation status:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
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
    const docRef = db.collection("reservations").doc(id);
    await docRef.delete();

    return NextResponse.json({ success: true, message: `Reservation ${id} deleted successfully` });
  } catch (error: any) {
    console.error("Failed to delete reservation:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
