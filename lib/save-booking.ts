import "server-only";
import { randomUUID } from "crypto";
import type { Firestore } from "firebase-admin/firestore";
import type { Reservation } from "@/types";

// Firestore can keep retrying when it cannot connect, so give up and say so
const SAVE_TIMEOUT_MS = 15_000;

export type NewBooking = Omit<Reservation, "id" | "createdAt" | "updatedAt">;

/** Saves a booking with its ID and the time it was made. Throws when it could not be saved. */
export async function saveBooking(db: Firestore, booking: NewBooking): Promise<Reservation> {
  const now = new Date().toISOString();
  const saved: Reservation = { ...booking, id: `booking-${randomUUID()}`, createdAt: now, updatedAt: now };

  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("Saving the booking timed out")), SAVE_TIMEOUT_MS);
  });
  try {
    await Promise.race([db.collection("reservations").doc(saved.id).set(saved), timeout]);
    return saved;
  } finally {
    clearTimeout(timer);
  }
}
