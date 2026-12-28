import type { Reservation } from "@/types";
import { restaurantNow, slotHasPassed } from "./hours";

/** "7:30 PM" as minutes since midnight. Unknown times sort last. */
export function slotMinutes(slot: string): number {
  const [, hours, minutes, period] = slot.match(/^(\d+):(\d+) (AM|PM)$/) ?? [];
  if (!period) return 24 * 60;
  return ((Number(hours) % 12) + (period === "PM" ? 12 : 0)) * 60 + Number(minutes);
}

export const byVisit = (a: Reservation, b: Reservation) =>
  a.date.localeCompare(b.date) || slotMinutes(a.time) - slotMinutes(b.time);

/** Old bookings may have no status, which means nobody has answered them. */
export const isPending = ({ status }: Reservation) => status === "pending" || !status;

/** Expected at the restaurant: confirmed, or still waiting for an answer. */
export const isExpected = (booking: Reservation) => booking.status === "confirmed" || isPending(booking);

/** Adds or replaces bookings by ID, unless the change is older than what is already shown. */
export function mergeBookings(current: Reservation[], changes: Reservation[]): Reservation[] {
  if (changes.length === 0) return current;
  const merged = new Map(current.map((booking) => [booking.id, booking]));
  for (const booking of changes) {
    const shown = merged.get(booking.id);
    if ((shown?.updatedAt ?? "") <= (booking.updatedAt ?? "")) merged.set(booking.id, booking);
  }
  return [...merged.values()];
}

/** Unanswered bookings that can still be answered in time. */
export function needsAnswer(bookings: Reservation[], now = new Date()): Reservation[] {
  const today = restaurantNow(now).date;
  return bookings.filter((booking) => isPending(booking) && booking.date >= today).sort(byVisit);
}

export function canBeNoShow(booking: Reservation, now = new Date()): boolean {
  return booking.status === "confirmed" && slotHasPassed(booking.date, booking.time, now);
}

export interface BookingFilter {
  search: string;
  when: "upcoming" | "past" | "all" | "date";
  /** Used when `when` is "date". */
  date: string;
  status: "all" | Reservation["status"];
  sort: "visit" | "received";
}

export const DEFAULT_FILTER: BookingFilter = {
  search: "",
  when: "upcoming",
  date: "",
  status: "all",
  sort: "visit",
};

const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function filterBookings(bookings: Reservation[], filter: BookingFilter, now = new Date()): Reservation[] {
  const today = restaurantNow(now).date;
  const words = plain(filter.search.trim());
  // Finds "6 51 37" inside "+237 651371800"
  const digits = /^[\d\s+()-]+$/.test(words) ? words.replace(/\D/g, "") : "";

  const found = bookings.filter((booking) => {
    if (filter.when === "upcoming" && booking.date < today) return false;
    if (filter.when === "past" && booking.date >= today) return false;
    if (filter.when === "date" && filter.date && booking.date !== filter.date) return false;
    if (filter.status !== "all" && (booking.status || "pending") !== filter.status) return false;
    if (!words) return true;
    return (
      plain(booking.name).includes(words) ||
      plain(booking.email ?? "").includes(words) ||
      (digits !== "" && booking.phone.replace(/\D/g, "").includes(digits))
    );
  });

  if (filter.sort === "received") {
    return found.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  }
  // The next visit first, but the latest first when looking back
  return found.sort(filter.when === "past" ? (a, b) => byVisit(b, a) : byVisit);
}

/** Digits for a wa.me link, adding Cameroon's code to local numbers. Null when it cannot be a number. */
export function whatsappDigits(phone: string): string | null {
  let digits = phone.replace(/\D/g, "").replace(/^00/, "");
  // The booking form adds +237 even when the customer typed it too
  digits = digits.replace(/^237237(?=\d{9}$)/, "237");
  if (/^[26]\d{8}$/.test(digits)) digits = `237${digits}`;
  return digits.length >= 10 && digits.length <= 15 ? digits : null;
}

const receivedFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Douala",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

/** When the booking was made, in Buea time: "28 Dec 2026, 10:31 am". */
export function receivedAt(createdAt: string | undefined): string {
  const date = new Date(createdAt ?? "");
  return isNaN(date.getTime()) ? "unknown" : receivedFormat.format(date);
}

const DAY_MS = 24 * 60 * 60 * 1000;
export const addDays = (date: string, days: number) =>
  new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
export const weekday = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();

export const FIGURE_WEEKS = 8;

/** Real totals from saved bookings, by the day of the visit, for this week and the seven before it. */
export function bookingFigures(bookings: Reservation[], now = new Date()) {
  const today = restaurantNow(now).date;
  const thisMonday = addDays(today, -((weekday(today) + 6) % 7));
  const firstDay = addDays(thisMonday, -7 * (FIGURE_WEEKS - 1));
  const lastDay = addDays(thisMonday, 6);
  const inPeriod = bookings.filter(({ date }) => date >= firstDay && date <= lastDay);
  const kept = inPeriod.filter(isExpected);

  const weeks = Array.from({ length: FIGURE_WEEKS }, (_, index) => {
    const start = addDays(firstDay, index * 7);
    const end = addDays(start, 6);
    const inWeek = kept.filter(({ date }) => date >= start && date <= end);
    return { start, bookings: inWeek.length, guests: inWeek.reduce((sum, { guests }) => sum + guests, 0) };
  });
  // Tuesday to Sunday: the restaurant is closed on Mondays
  const days = [2, 3, 4, 5, 6, 0].map((day) => ({
    day,
    bookings: kept.filter(({ date }) => weekday(date) === day).length,
  }));
  const count = (status: Reservation["status"]) => inPeriod.filter((booking) => booking.status === status).length;

  return {
    firstDay,
    total: inPeriod.length,
    expected: kept.length,
    guests: kept.reduce((sum, { guests }) => sum + guests, 0),
    cancelled: count("cancelled"),
    noShows: count("no_show"),
    withPreorder: inPeriod.filter(({ preorderType }) => preorderType === "same" || preorderType === "different").length,
    weeks,
    days,
  };
}
