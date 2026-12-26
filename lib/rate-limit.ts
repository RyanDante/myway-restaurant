import "server-only";
import type { Firestore } from "firebase-admin/firestore";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/** Generous, because many phones can share one address on a mobile network. */
export const MAX_PER_IP_PER_HOUR = 10;
export const MAX_PER_EMAIL_PER_HOUR = 3;
/** Each booking sends two emails and Gmail allows about 500 a day. */
export const MAX_EMAILED_BOOKINGS_PER_DAY = 200;

// Kept in memory, so each server instance counts separately and a restart clears it.
const attemptsByIp = new Map<string, number[]>();

/** Records an attempt and returns false once the address is over its hourly limit. */
export function allowIp(req: Request, now = Date.now()): boolean {
  // Vercel sets x-forwarded-for itself, so visitors cannot fake it there.
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";

  for (const [key, times] of attemptsByIp) {
    if (times[times.length - 1] <= now - HOUR) attemptsByIp.delete(key);
  }

  const recent = (attemptsByIp.get(ip) ?? []).filter((time) => time > now - HOUR);
  if (recent.length >= MAX_PER_IP_PER_HOUR) return false;

  attemptsByIp.set(ip, [...recent, now]);
  return true;
}

/** Applies the limits that hold across all server instances to the last day's bookings. */
export function evaluateBookings(
  bookings: { email?: string; createdAt?: string }[],
  email: string,
  now = Date.now(),
) {
  const address = email.trim().toLowerCase();
  const sameEmail = bookings.filter(
    (booking) =>
      booking.email?.trim().toLowerCase() === address &&
      new Date(booking.createdAt || 0).getTime() > now - HOUR,
  );
  return {
    allowed: sameEmail.length < MAX_PER_EMAIL_PER_HOUR,
    // Past the daily cap, bookings are still saved but no longer emailed.
    sendEmails: bookings.length < MAX_EMAILED_BOOKINGS_PER_DAY,
  };
}

/** Counts saved bookings. If the lookup fails, the booking goes ahead. */
export async function checkBookingLimits(db: Firestore, email: string) {
  try {
    const since = new Date(Date.now() - DAY).toISOString();
    const snapshot = await db
      .collection("reservations")
      .where("createdAt", ">=", since)
      .orderBy("createdAt", "desc")
      .limit(MAX_EMAILED_BOOKINGS_PER_DAY)
      .get();
    return evaluateBookings(snapshot.docs.map((doc) => doc.data()), email);
  } catch (error) {
    console.error("Booking limit check failed; allowing the booking:", error);
    return { allowed: true, sendEmails: true };
  }
}
