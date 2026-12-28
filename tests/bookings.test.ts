import { describe, expect, it } from "vitest";
import {
  bookingFigures,
  canBeNoShow,
  DEFAULT_FILTER,
  filterBookings,
  mergeBookings,
  needsAnswer,
  receivedAt,
  slotMinutes,
  whatsappDigits,
} from "@/lib/bookings";
import { STAFF_SLOTS } from "@/lib/constants";
import { lockLength, networkOf } from "@/lib/login-guard";
import type { Reservation } from "@/types";

// Wednesday 20 January 2027, 19:30 in Buea
const NOW = new Date("2027-01-20T18:30:00Z");

const make = (id: string, change: Partial<Reservation> = {}): Reservation => ({
  id,
  name: `Guest ${id}`,
  email: `${id}@example.com`,
  phone: "+237 651371800",
  guests: 2,
  date: "2027-01-20",
  time: "7:00 PM",
  status: "confirmed",
  createdAt: "2027-01-10T09:31:00Z",
  ...change,
});
const ids = (bookings: Reservation[]) => bookings.map(({ id }) => id);

const LIST = [
  make("late", { time: "9:00 PM" }),
  make("noon", { time: "12:00 PM" }),
  make("tomorrow", { date: "2027-01-21", status: "pending", createdAt: "2027-01-20T10:00:00Z" }),
  make("yesterday", { date: "2027-01-19", status: "pending" }),
  make("older", { date: "2027-01-12", name: "Éric Nkeng", phone: "677 12 34 56" }),
];

it("reads times, with noon before the evening", () => {
  expect(["12:00 PM", "1:30 PM", "11:30 PM"].map(slotMinutes)).toEqual([720, 810, 1410]);
  expect(STAFF_SLOTS[0]).toBe("12:00 PM");
  expect(STAFF_SLOTS.at(-1)).toBe("11:30 PM");
});

describe("finding bookings", () => {
  it("shows the next visit first, and the latest first when looking back", () => {
    expect(ids(filterBookings(LIST, DEFAULT_FILTER, NOW))).toEqual(["noon", "late", "tomorrow"]);
    expect(ids(filterBookings(LIST, { ...DEFAULT_FILTER, when: "past" }, NOW))).toEqual(["yesterday", "older"]);
  });

  it("filters by day and status, and sorts by when the booking was made", () => {
    expect(ids(filterBookings(LIST, { ...DEFAULT_FILTER, when: "date", date: "2027-01-12" }, NOW))).toEqual(["older"]);
    expect(ids(filterBookings(LIST, { ...DEFAULT_FILTER, when: "all", status: "pending" }, NOW))).toEqual(["yesterday", "tomorrow"]);
    expect(filterBookings(LIST, { ...DEFAULT_FILTER, sort: "received" }, NOW)[0].id).toBe("tomorrow");
  });

  it.each(["eric", "77 12 3", "OLDER@"])("finds a guest by %s", (search) => {
    expect(ids(filterBookings(LIST, { ...DEFAULT_FILTER, when: "all", search }, NOW))).toEqual(["older"]);
  });

  it("lists only unanswered bookings that are still to come", () => {
    expect(ids(needsAnswer(LIST, NOW))).toEqual(["tomorrow"]);
  });
});

it("only offers no-show for a confirmed booking whose time has passed", () => {
  expect(LIST.filter((booking) => canBeNoShow(booking, NOW)).map(({ id }) => id)).toEqual(["noon", "older"]);
});

it("does not let a late answer undo a newer change", () => {
  const shown = make("a", { status: "cancelled", updatedAt: "2027-01-20T10:05:00Z" });
  const stale = make("a", { updatedAt: "2027-01-20T10:00:00Z" });
  expect(mergeBookings([shown], [stale])).toEqual([shown]);
  expect(mergeBookings([stale], [shown])).toEqual([shown]);
});

it("makes WhatsApp numbers", () => {
  expect(whatsappDigits("+237 651 37 18 00")).toBe("237651371800");
  expect(whatsappDigits("651371800")).toBe("237651371800");
  expect(whatsappDigits("+237 237651371800")).toBe("237651371800");
  expect(whatsappDigits("+44 7700 900123")).toBe("447700900123");
  expect(whatsappDigits("")).toBeNull();
});

it("shows when a booking was made, in Buea time", () => {
  expect(receivedAt("2026-12-28T09:31:39.727Z")).toMatch(/28 Dec 2026.*10:31/);
  expect(receivedAt(undefined)).toBe("unknown");
});

it("counts real figures", () => {
  const figures = bookingFigures(
    [...LIST, make("off", { status: "cancelled" }), make("gone", { status: "no_show" }), make("ancient", { date: "2026-01-01" })],
    NOW,
  );
  expect(figures).toMatchObject({ total: 7, expected: 5, guests: 10, cancelled: 1, noShows: 1, withPreorder: 0 });
  expect(figures.weeks).toHaveLength(8);
  expect(figures.weeks.at(-1)).toEqual({ start: "2027-01-18", bookings: 4, guests: 8 });
  expect(figures.days.find(({ day }) => day === 3)?.bookings).toBe(2);
});

describe("login lockout", () => {
  it("grows by 5 minutes with each wrong try from the fifth", () => {
    expect([4, 5, 6, 7, 10].map((failures) => lockLength(failures) / 60_000)).toEqual([0, 5, 10, 15, 30]);
  });

  it("treats one home connection as one visitor", () => {
    expect(networkOf("2001:db8:0:1::5")).toBe(networkOf("2001:0db8:0000:0001:aaaa:bbbb:cccc:dddd"));
    expect(networkOf("2001:db8:0:2::5")).not.toBe(networkOf("2001:db8:0:1::5"));
    expect(networkOf("::ffff:10.0.0.1")).toBe("10.0.0.1");
  });
});
