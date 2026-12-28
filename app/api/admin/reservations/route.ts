import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { sendBookingAnswer } from "@/lib/email";
import { db } from "@/lib/firebase";
import { saveBooking } from "@/lib/save-booking";
import { getSettings } from "@/lib/settings";
import { staffBookingSchema } from "@/lib/validations";
import type { CustomerEmailResult } from "../../reservations/[id]/route";

export const maxDuration = 60;

/** Staff add a booking taken by phone or at the door. It is confirmed straight away. */
export async function POST(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  try {
    const parsed = staffBookingSchema.safeParse(await req.json());
    if (!parsed.success) {
      const { message, path } = parsed.error.issues[0];
      return NextResponse.json({ error: message, field: path[0] }, { status: 400 });
    }
    if (!db) throw new Error("Firebase is not configured");

    const { emailCustomer, ...details } = parsed.data;
    const booking = await saveBooking(db, {
      ...details,
      preorderType: "none",
      preorderedFood: "",
      guestOrders: "",
      status: "confirmed",
      source: "staff",
    });

    let customerEmail: CustomerEmailResult = "not-sent";
    if (emailCustomer) {
      const sent = await sendBookingAnswer(booking, "confirmed", false, await getSettings());
      customerEmail = sent ? "sent" : "failed";
    }
    return NextResponse.json({ success: true, customerEmail, data: booking }, { status: 201 });
  } catch (error) {
    console.error("Failed to add a staff booking:", error);
    return NextResponse.json({ error: "Could not save the booking. Please try again." }, { status: 500 });
  }
}
