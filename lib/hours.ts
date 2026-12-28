import type { Lang } from "./i18n";

/** The restaurant's local time. Cameroon has no daylight saving. */
const TIME_ZONE = "Africa/Douala";

interface DayHours {
  day: string;
  /** 24-hour times, or null when closed all day. A close of 00:00 means midnight. */
  open: string | null;
  close: string | null;
}

/** The only place opening hours are set. Indexed like Date.getUTCDay(): 0 is Sunday. */
export const OPENING_HOURS: readonly DayHours[] = [
  { day: "Sunday", open: "12:00", close: "00:00" },
  { day: "Monday", open: null, close: null },
  { day: "Tuesday", open: "12:00", close: "00:00" },
  { day: "Wednesday", open: "12:00", close: "00:00" },
  { day: "Thursday", open: "12:00", close: "00:00" },
  { day: "Friday", open: "12:00", close: "00:00" },
  { day: "Saturday", open: "12:00", close: "00:00" },
];

function to12Hour(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours < 12 ? "AM" : "PM"}`;
}

const FRENCH_DAYS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

export const dayName = (day: string, lang: Lang): string =>
  lang === "fr" ? FRENCH_DAYS[OPENING_HOURS.findIndex((entry) => entry.day === day)] : day;

const toFrenchHour = (time: string) => (time === "00:00" ? "minuit" : time.replace(/^0/, "").replace(":", " h "));

export function formatHours({ open, close }: Pick<DayHours, "open" | "close">, lang: Lang = "en"): string {
  if (!open || !close) return lang === "fr" ? "Fermé" : "Closed";
  return lang === "fr"
    ? `${toFrenchHour(open)} - ${toFrenchHour(close)}`
    : `${to12Hour(open)} - ${to12Hour(close)}`;
}

/** A booking time such as "7:30 PM", as French speakers write it. Bookings are always saved in English. */
export function formatSlot(slot: string, lang: Lang): string {
  const [, hours, minutes, period] = slot.match(/^(\d+):(\d+) (AM|PM)$/) ?? [];
  if (lang === "en" || !hours) return slot;
  return `${(Number(hours) % 12) + (period === "PM" ? 12 : 0)} h ${minutes}`;
}

/** Consecutive days with the same hours, starting from Monday. */
export const HOURS_SUMMARY = [...OPENING_HOURS.slice(1), OPENING_HOURS[0]].reduce<
  { days: string[]; label: string; hours: string; open: string | null; close: string | null }[]
>((groups, day) => {
  const hours = formatHours(day);
  const last = groups.at(-1);
  if (last?.hours === hours) {
    last.days.push(day.day);
    last.label = `${last.days[0]} - ${day.day}`;
  } else {
    groups.push({ days: [day.day], label: day.day, hours, open: day.open, close: day.close });
  }
  return groups;
}, []);

/** The opening hours in a few lines, ready to show. */
export const hoursLines = (lang: Lang) =>
  HOURS_SUMMARY.map(({ days, open, close }) => {
    const names = [days[0], ...days.slice(1).slice(-1)].map((day) => dayName(day, lang));
    return { key: days[0], label: names.join(" - "), hours: formatHours({ open, close }, lang) };
  });

/** The date (YYYY-MM-DD) and minutes since midnight at the restaurant. */
export function restaurantNow(now = new Date()): { date: string; minutes: number } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map(({ type, value }) => [type, value]),
  );
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

function parseDate(date: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const parsed = new Date(`${date}T00:00:00Z`);
  // Rejects dates that do not exist, such as 2027-02-30.
  return !isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date) ? parsed : null;
}

/** "2027-01-20" becomes "Wednesday, 20 January 2027". Anything else is returned unchanged. */
export function formatBookingDate(date: string, lang: Lang = "en"): string {
  const parsed = parseDate(date);
  if (!parsed) return date;
  if (lang === "fr") return parsed.toLocaleDateString("fr-FR", { dateStyle: "full", timeZone: "UTC" });
  const month = parsed.toLocaleDateString("en-GB", { month: "long", timeZone: "UTC" });
  return `${OPENING_HOURS[parsed.getUTCDay()].day}, ${parsed.getUTCDate()} ${month} ${parsed.getUTCFullYear()}`;
}

/** Why this date cannot be booked, or null when it can. */
export function dateError(date: string, now = new Date()): string | null {
  const parsed = parseDate(date);
  if (!parsed) return "Please select a valid date";
  if (date < restaurantNow(now).date) return "That date has passed. Please choose another day.";
  const hours = OPENING_HOURS[parsed.getUTCDay()];
  if (!hours.open) return `We are closed on ${hours.day}s. Please choose another day.`;
  return null;
}

/** True when the slot, such as "1:30 PM", has already started on that date. */
export function slotHasPassed(date: string, slot: string, now = new Date()): boolean {
  const today = restaurantNow(now);
  if (date !== today.date) return date < today.date;
  const [, hours, minutes, period] = slot.match(/^(\d+):(\d+) (AM|PM)$/) ?? [];
  return ((Number(hours) % 12) + (period === "PM" ? 12 : 0)) * 60 + Number(minutes) <= today.minutes;
}
