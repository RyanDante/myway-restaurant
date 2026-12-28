import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { sendBookingAnswer } from "@/lib/email";
import { db } from "@/lib/firebase";
import { restaurantNow, slotHasPassed } from "@/lib/hours";
import { getSettings } from "@/lib/settings";
import { bookingChangeSchema } from "@/lib/validations";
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
    const denied = await requireAdmin(req);
    if (denied) return denied;

    if (!db) {
      return NextResponse.json({ error: "Firebase not configured" }, { status: 500 });
    }

    const { id } = await params;
    const parsed = bookingChangeSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Choose a known status or write a shorter note." }, { status: 400 });
    }
    const { status } = parsed.data;

    // A transaction, so a double click or two staff members cannot email the customer twice.
    const docRef = db.collection("reservations").doc(id);
    const outcome = await db.runTransaction(async (transaction) => {
      const doc = await transaction.get(docRef);
      if (!doc.exists) return null;
      const before = doc.data() as Reservation;
      if (
        status === "no_show" &&
        !(before.status === "no_show" ||
          (before.status === "confirmed" && slotHasPassed(before.date, before.time)))
      ) {
        return { before, refused: true };
      }
      const change = { ...parsed.data, updatedAt: new Date().toISOString() };
      transaction.update(docRef, change);
      return { before, refused: false, after: { ...before, ...change, id } };
    });
    if (!outcome) {
      return NextResponse.json({ error: "This booking no longer exists" }, { status: 404 });
    }
    if (outcome.refused) {
      return NextResponse.json(
        { error: "Only a confirmed booking whose time has passed can be marked as a no-show." },
        { status: 409 },
      );
    }

    const { before } = outcome;
    let customerEmail: CustomerEmailResult = "not-sent";
    // Marking a no-show, or undoing it, is only for the restaurant's own records.
    if (
      (status === "confirmed" || status === "cancelled") &&
      status !== before.status &&
      before.status !== "no_show" &&
      before.email &&
      before.date >= restaurantNow().date
    ) {
      const settings = await getSettings();
      if (settings.sendCustomerEmails) {
        const sent = await sendBookingAnswer(before, status, before.status === "confirmed", settings);
        customerEmail = sent ? "sent" : "failed";
      }
    }

    return NextResponse.json({ success: true, customerEmail, data: outcome.after });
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
    const denied = await requireAdmin(req);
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
