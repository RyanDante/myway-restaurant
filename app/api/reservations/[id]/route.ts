import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { sendBookingAnswer } from "@/lib/email";
import { db } from "@/lib/firebase";
import { restaurantNow } from "@/lib/hours";
import { getSettings } from "@/lib/settings";
import { reservationStatusSchema } from "@/lib/validations";
import type { Reservation } from "@/types";

// The customer email is sent before answering, so staff can be told whether it went out.
export const maxDuration = 60;

/** What happened to the customer's email when the status changed. */
export type CustomerEmailResult = "sent" | "failed" | "not-sent";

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
    const parsed = reservationStatusSchema.safeParse(body?.status);
    if (!parsed.success) {
      return NextResponse.json({ error: "Status must be pending, confirmed or cancelled" }, { status: 400 });
    }
    const status = parsed.data;

    // A transaction, so a double click or two staff members cannot email the customer twice.
    const docRef = db.collection("reservations").doc(id);
    const booking = await db.runTransaction(async (transaction) => {
      const doc = await transaction.get(docRef);
      if (!doc.exists) return null;
      const before = doc.data() as Reservation;
      if (before.status !== status) transaction.update(docRef, { status });
      return before;
    });
    if (!booking) {
      return NextResponse.json({ error: "This booking no longer exists" }, { status: 404 });
    }

    let customerEmail: CustomerEmailResult = "not-sent";
    const changed = booking.status !== status;
    const upcoming = booking.date >= restaurantNow().date;
    if (changed && upcoming && booking.email && status !== "pending") {
      const settings = await getSettings();
      if (settings.sendCustomerEmails) {
        const sent = await sendBookingAnswer(booking, status, booking.status === "confirmed", settings);
        customerEmail = sent ? "sent" : "failed";
      }
    }

    return NextResponse.json({ success: true, customerEmail });
  } catch (error) {
    console.error("Failed to update reservation status:", error);
    return NextResponse.json({ error: "Could not update the booking. Please try again." }, { status: 500 });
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
    await db.collection("reservations").doc(id).delete();

    return NextResponse.json({ success: true, message: `Reservation ${id} deleted successfully` });
  } catch (error) {
    console.error("Failed to delete reservation:", error);
    return NextResponse.json({ error: "Could not delete the booking. Please try again." }, { status: 500 });
  }
}
