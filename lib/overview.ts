import type { MenuItem } from "./constants";
import { addDays, byVisit, isExpected, slotMinutes, weekday, whatsappDigits } from "./bookings";
import { parseGuestOrders } from "./email-templates";
import { OPENING_HOURS, restaurantNow } from "./hours";
import type { Reservation } from "@/types";

const DAY_MS = 24 * 60 * 60 * 1000;
const LARGE_GROUP = 6;
const MILESTONES = [10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10_000];

const sumGuests = (bookings: Reservation[]) => bookings.reduce((sum, { guests }) => sum + guests, 0);
const mondayOf = (date: string) => addDays(date, -((weekday(date) + 6) % 7));
const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
const clock = (time: string) => {
  const hours = Number(time.slice(0, 2));
  if (time === "00:00") return "midnight";
  return `${hours % 12 || 12}${time.endsWith(":00") ? "" : time.slice(2)} ${hours < 12 ? "AM" : "PM"}`;
};

export function openStatus(now: Date): { open: boolean; text: string } {
  const { date, minutes } = restaurantNow(now);
  const { open, close } = OPENING_HOURS[weekday(date)];
  if (open && close) {
    if (minutes < minutesOf(open)) return { open: false, text: `Opens at ${clock(open)}` };
    if (minutes < (minutesOf(close) || 24 * 60)) return { open: true, text: `Open until ${clock(close)}` };
  }
  return { open: false, text: open ? "Closed for today" : "Closed today" };
}

export function greeting(now: Date): string {
  const { minutes } = restaurantNow(now);
  return minutes < 12 * 60 ? "Good morning" : minutes < 17 * 60 ? "Good afternoon" : "Good evening";
}

/** The same person across bookings: by phone number, or by email when the number is unusable. */
const guestKey = ({ phone, email }: Reservation) => whatsappDigits(phone ?? "") ?? (email ?? "").trim().toLowerCase();

/** Dishes ordered ahead for these bookings, the most wanted first. */
function preorders(bookings: Reservation[], menu: MenuItem[]) {
  const dishes = new Map<string, number>();
  const add = (name: string | undefined, amount: number) => name && dishes.set(name, (dishes.get(name) ?? 0) + amount);
  for (const booking of bookings) {
    if (booking.preorderType === "different") {
      for (const { food, drink } of parseGuestOrders(booking.guestOrders)) {
        add(food?.nameEn, 1);
        add(drink?.nameEn, 1);
      }
    } else if (booking.preorderedFood) {
      add(menu.find(({ id }) => id === booking.preorderedFood)?.nameEn ?? booking.preorderedFood, booking.guests);
    }
  }
  return [...dishes].map(([name, amount]) => ({ name, amount })).sort((a, b) => b.amount - a.amount);
}

/** Everything the Overview says about bookings. All of it is counted from saved bookings. */
export function overview(bookings: Reservation[], menu: MenuItem[], now: Date) {
  const { date: today, minutes } = restaurantNow(now);
  const expected = bookings.filter(isExpected);
  const upcoming = expected
    .filter(({ date, time }) => date > today || (date === today && slotMinutes(time) > minutes))
    .sort(byVisit);

  const todays = expected.filter(({ date }) => date === today);
  const firstHour = 12;
  const hours = Array.from({ length: 12 }, (_, index) => {
    const hour = firstHour + index;
    return {
      hour,
      guests: sumGuests(todays.filter(({ time }) => Math.floor(slotMinutes(time) / 60) === hour)),
      isPast: (hour + 1) * 60 <= minutes,
    };
  });

  const week = Array.from({ length: 7 }, (_, index) => {
    const date = addDays(today, index);
    const onDay = expected.filter((booking) => booking.date === date);
    return { date, tables: onDay.length, guests: sumGuests(onDay), isClosed: !OPENING_HOURS[weekday(date)].open };
  });

  const receivedBetween = (from: number, to: number) =>
    bookings.filter(({ createdAt }) => {
      const age = now.getTime() - Date.parse(createdAt);
      return age >= from * DAY_MS && age < to * DAY_MS;
    });
  const received = receivedBetween(0, 7);

  const visits = new Map<string, number>();
  for (const booking of bookings) {
    const key = guestKey(booking);
    if (key && booking.status === "confirmed" && booking.date < today) visits.set(key, (visits.get(key) ?? 0) + 1);
  }
  const lookOutFor = upcoming
    .filter(({ date }) => date < addDays(today, 7))
    .map((booking) => {
      const before = visits.get(guestKey(booking)) ?? 0;
      const reasons = [
        before > 0 && (before === 1 ? "Been here once before" : `Been here ${before} times before`),
        booking.guests >= LARGE_GROUP && `Group of ${booking.guests}`,
        booking.specialRequests?.trim() && `Asked: ${booking.specialRequests.trim()}`,
      ].filter((reason): reason is string => Boolean(reason));
      return { booking, reasons };
    })
    .filter(({ reasons }) => reasons.length > 0);

  const thisMonday = mondayOf(today);
  const byWeek = new Map<string, number>();
  for (const { date, guests } of expected) byWeek.set(mondayOf(date), (byWeek.get(mondayOf(date)) ?? 0) + guests);
  const best = [...byWeek]
    .filter(([start]) => start < thisMonday)
    .reduce<{ start: string; guests: number } | null>(
      (top, [start, guests]) => (!top || guests > top.guests ? { start, guests } : top),
      null,
    );

  const allGuests = sumGuests(expected.filter(({ date }) => date <= today));
  return {
    today: { date: today, tables: todays.length, guests: sumGuests(todays), hours, preorders: preorders(todays, menu) },
    next: upcoming[0] ?? null,
    week,
    received: {
      count: received.length,
      online: received.filter(({ source }) => source !== "staff").length,
      previous: receivedBetween(7, 14).length,
    },
    lookOutFor,
    record: { thisWeek: byWeek.get(thisMonday) ?? 0, best },
    milestone: { guests: allGuests, next: MILESTONES.find((step) => step > allGuests) ?? null },
  };
}

/** "in 2 h 10 min" for a visit later today. */
export function timeUntil(slot: string, now: Date): string {
  const left = slotMinutes(slot) - restaurantNow(now).minutes;
  const hours = Math.floor(left / 60);
  return `in ${[hours && `${hours} h`, left % 60 && `${left % 60} min`].filter(Boolean).join(" ")}`;
}
