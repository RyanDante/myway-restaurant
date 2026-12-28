import { after, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/firebase";
import { reservationSchema } from "@/lib/validations";
import { sendBookingReceived } from "@/lib/email";
import { allowIp, checkBookingLimits } from "@/lib/rate-limit";
import { getSettings } from "@/lib/settings";
import type { Reservation } from "@/types";

// Leaves time after the response to try both email providers
export const maxDuration = 60;

// Firestore can keep retrying when it cannot connect, so give up and tell the customer
const SAVE_TIMEOUT_MS = 15_000;

function bookingNotSaved(status: number) {
  return NextResponse.json(
    {
      error:
        "Sorry, we could not save your booking. Please try again, or call +237 6 51 37 18 00 to reserve your table.",
    },
    { status },
  );
}

export async function GET(req: Request) {
  try {
    const denied = requireAdmin(req);
    if (denied) return denied;

    if (!db) {
      console.warn("Firebase not configured. Returning empty bookings log.");
      return NextResponse.json({ source: "mock", data: [] });
    }

    const querySnapshot = await db.collection("reservations").get();
    const reservationsList = querySnapshot.docs.map(
      (doc) => ({ ...doc.data(), id: doc.id }) as Reservation,
    );

    // Sort in-memory by createdAt descending
    reservationsList.sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return dateB - dateA;
    });

    return NextResponse.json({ source: "firebase", data: reservationsList });
  } catch (error) {
    console.error("Failed to query reservations from Firestore:", error);
    return NextResponse.json({ error: "Could not load the bookings. Please try again." }, { status: 500 });
  }
}

function tooManyBookings() {
  return NextResponse.json(
    { error: "Too many booking requests. Please try again in an hour or call +237 6 51 37 18 00." },
    { status: 429, headers: { "Retry-After": "3600" } },
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Hidden form field that people never see but simple bots fill in
    if (body?.contactUrl) {
      return NextResponse.json(
        { error: "We could not submit your booking. Please call +237 6 51 37 18 00." },
        { status: 400 },
      );
    }

    // Validate the request body
    const validation = reservationSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0].message },
        { status: 400 },
      );
    }

    const reservationData = validation.data;

    if (!allowIp(request, "booking")) return tooManyBookings();

    if (!db) {
      console.error("Firebase is not configured. Booking not saved.");
      return bookingNotSaved(503);
    }

    const [settings, limits] = await Promise.all([
      getSettings(),
      checkBookingLimits(db, reservationData.email),
    ]);
    if (!settings.bookingsOpen) {
      return NextResponse.json(
        { error: "We are not taking online bookings at the moment. Please call +237 6 51 37 18 00." },
        { status: 409 },
      );
    }
    if (!limits.allowed) return tooManyBookings();

    const docId = "booking-" + Math.random().toString(36).substr(2, 9) + Date.now().toString().slice(-4);
    const documentData = {
      id: docId,
      name: reservationData.name,
      email: reservationData.email || "",
      phone: reservationData.phone,
      guests: Number(reservationData.guests),
      date: reservationData.date,
      time: reservationData.time,
      specialRequests: reservationData.specialRequests || "",
      preorderType: reservationData.preorderType || "none",
      preorderedFood: reservationData.preorderedFood || "",
      guestOrders: reservationData.guestOrders || "",
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    await Promise.race([
      db.collection("reservations").doc(docId).set(documentData),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Saving the booking timed out")), SAVE_TIMEOUT_MS),
      ),
    ]);
    if (limits.sendEmails) {
      // Runs after the response, and keeps the serverless function alive until it finishes
      after(() => sendBookingReceived(reservationData, settings));
    } else {
      console.error("Daily booking email cap reached. Booking saved without emails:", docId);
    }
    return NextResponse.json(
      { message: "Reservation recorded successfully in Firestore", data: documentData },
      { status: 201 }
    );
  } catch (error) {
    console.error("Reservation submission error:", error);
    return bookingNotSaved(500);
  }
}
