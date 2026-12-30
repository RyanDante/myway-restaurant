import { after, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/firebase";
import { reservationSchema } from "@/lib/validations";
import { sendBookingReceived } from "@/lib/email";
import { allowIp, checkBookingLimits } from "@/lib/rate-limit";
import { getBookableMenu } from "@/lib/menu";
import { chosenDishes, preorderLines } from "@/lib/preorder";
import { saveBooking } from "@/lib/save-booking";
import { getSettings } from "@/lib/settings";
import type { Reservation } from "@/types";

// Leaves time after the response to try both email providers
export const maxDuration = 60;

/** The most recent bookings the admin page loads. Keeps the page quick and inside Firebase's free use. */
const MAX_BOOKINGS = 1000;

function bookingNotSaved(status: number) {
  return NextResponse.json(
    {
      error:
        "Sorry, we could not save your booking. Please try again, or call +237 676 61 48 93 to reserve your table.",
    },
    { status },
  );
}

/**
 * All recent bookings, newest first, or with ?since= only those added or changed since then.
 * The admin page asks for changes every half minute, which reads almost nothing when it is quiet.
 */
export async function GET(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  try {
    if (!db) throw new Error("Firebase is not configured");

    // Taken before reading, so a booking saved meanwhile is picked up next time
    const serverTime = new Date().toISOString();
    const since = new URL(req.url).searchParams.get("since");
    const bookings = db.collection("reservations");
    const snapshot = since
      ? await bookings.where("updatedAt", ">=", since).get()
      : await bookings.orderBy("createdAt", "desc").limit(MAX_BOOKINGS).get();

    const data = snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id }) as Reservation);
    return NextResponse.json({ data, serverTime });
  } catch (error) {
    console.error("Failed to query reservations from Firestore:", error);
    return NextResponse.json({ error: "Could not load the bookings. Please try again." }, { status: 500 });
  }
}

function tooManyBookings() {
  return NextResponse.json(
    { error: "Too many booking requests. Please try again in an hour or call +237 676 61 48 93." },
    { status: 429, headers: { "Retry-After": "3600" } },
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Hidden form field that people never see but simple bots fill in
    if (body?.contactUrl) {
      return NextResponse.json(
        { error: "We could not submit your booking. Please call +237 676 61 48 93." },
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
        { error: "We are not taking online bookings at the moment. Please call +237 676 61 48 93." },
        { status: 409 },
      );
    }
    if (!limits.allowed) return tooManyBookings();

    const chosen = chosenDishes(reservationData);
    const menu = chosen.length ? await getBookableMenu() : [];
    if (chosen.some(({ id }) => !menu.some((dish) => dish.id === id && !dish.soldOut))) {
      return NextResponse.json(
        { error: "A dish you chose is no longer available. Please check your pre-order.", menu },
        { status: 409 },
      );
    }

    const saved = await saveBooking(db, {
      name: reservationData.name,
      email: reservationData.email,
      phone: reservationData.phone,
      guests: reservationData.guests,
      date: reservationData.date,
      time: reservationData.time,
      specialRequests: reservationData.specialRequests || "",
      preorderType: reservationData.preorderType || "none",
      preorderedFood: reservationData.preorderedFood || "",
      guestOrders: reservationData.guestOrders || "",
      preorder: preorderLines(reservationData, menu),
      lang: reservationData.lang ?? "en",
      status: "pending",
      source: "website",
    });
    if (limits.sendEmails) {
      // Runs after the response, and keeps the serverless function alive until it finishes
      after(() => sendBookingReceived(saved, settings));
    } else {
      console.error("Daily booking email cap reached. Booking saved without emails:", saved.id);
    }
    return NextResponse.json(
      { message: "Reservation recorded successfully in Firestore", data: saved },
      { status: 201 }
    );
  } catch (error) {
    console.error("Reservation submission error:", error);
    return bookingNotSaved(500);
  }
}
