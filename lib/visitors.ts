import { restaurantNow } from "./hours";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/** The public pages. Only these can be reported as open. */
export const PAGE_NAMES = {
  "/": "Home",
  "/menu": "Menu",
  "/reservations": "Reservations",
  "/about": "About",
  "/gallery": "Gallery",
  "/contact": "Contact",
  "/privacy": "Privacy",
  "/terms": "Terms",
  "/accessibility": "Accessibility",
} as const;
export type PagePath = keyof typeof PAGE_NAMES;

export const pageName = (path: string) => PAGE_NAMES[path as PagePath] ?? path;

/** Visitors' browsers report in this often while the page is on screen. */
export const PING_MS = 60_000;
/** Allows for one slow report before someone counts as gone. */
const ACTIVE_MS = PING_MS + 30_000;
const MAX_SESSIONS = 500;

export type LiveSessions = Record<string, { page: PagePath; seenAt: number }>;

export const activeSessions = (sessions: LiveSessions, now: number): LiveSessions =>
  Object.fromEntries(Object.entries(sessions).filter(([, { seenAt }]) => now - seenAt < ACTIVE_MS));

/** Adds or refreshes one visitor and forgets those who have left. */
export function recordPing(sessions: LiveSessions, id: string, page: PagePath, now: number): LiveSessions {
  const active = activeSessions(sessions, now);
  if (!active[id] && Object.keys(active).length >= MAX_SESSIONS) return active;
  return { ...active, [id]: { page, seenAt: now } };
}

export interface HourViews {
  /** Start of the hour, in milliseconds. */
  at: number;
  views: number;
}

export interface Traffic {
  /** Every hour since the start of the day six days ago, at the restaurant. */
  hours: HourViews[];
  /** Page views in the same stretch one week earlier. */
  previousTotal: number;
  pages: { path: string; views: number }[];
  /** Visitors in the same stretch, by Vercel's own codes. An empty name means Vercel does not know. */
  countries: Share[];
  sources: Share[];
  devices: Share[];
}

export interface Share {
  name: string;
  visitors: number;
}

export interface VisitorData {
  /** Null when the live counter could not be read. */
  live: { total: number; pages: Record<string, number> } | null;
  traffic: Traffic | null;
  trafficProblem: "not-connected" | "failed" | null;
}

/** Seven days, ending now. Vercel allows at most 168 hours in one hourly request. */
export function trafficPeriod(now: number) {
  const minutesToday = restaurantNow(new Date(now)).minutes;
  const midnight = Math.floor(now / 60_000) * 60_000 - minutesToday * 60_000;
  return { since: midnight - 6 * DAY, until: now };
}

export interface Bar {
  at: number;
  views: number;
  label: string;
}

const format = (at: number, options: Intl.DateTimeFormatOptions) =>
  new Date(at).toLocaleString("en-GB", { timeZone: "Africa/Douala", ...options });

export const lastDayBars = (hours: HourViews[]): Bar[] =>
  hours.slice(-24).map(({ at, views }) => ({
    at,
    views,
    label: format(at, { weekday: "short", hour: "2-digit", minute: "2-digit" }),
  }));

export function weekBars(hours: HourViews[]): Bar[] {
  const days = new Map<string, Bar>();
  for (const { at, views } of hours) {
    const { date } = restaurantNow(new Date(at));
    const day = days.get(date);
    if (day) day.views += views;
    else days.set(date, { at, views, label: format(at, { weekday: "short", day: "numeric", month: "short" }) });
  }
  return [...days.values()];
}

/** Null when there is nothing to compare with. */
export const percentChange = (current: number, previous: number): number | null =>
  previous > 0 ? Math.round(((current - previous) / previous) * 100) : null;

const countryNames = new Intl.DisplayNames("en", { type: "region" });
export const countryName = (code: string) => (/^[A-Z]{2}$/.test(code) ? countryNames.of(code) ?? code : code || "Unknown");
export const sourceName = (host: string) => host || "Typed in, or not known";
export const deviceName = (type: string) =>
  ({ desktop: "Computer", mobile: "Phone", tablet: "Tablet", "": "Unknown" })[type] ?? type;
