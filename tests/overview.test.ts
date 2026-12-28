import { describe, expect, it } from "vitest";
import { greeting, openStatus, overview, timeUntil } from "@/lib/overview";
import type { Reservation } from "@/types";

// Wednesday 20 January 2027, 16:30 in Buea
const NOW = new Date("2027-01-20T15:30:00Z");
let id = 0;
const make = (change: Partial<Reservation> = {}): Reservation => ({
  id: String(++id),
  name: "Ada",
  email: "ada@example.com",
  phone: `+237 6${String(10_000_000 + id)}`,
  guests: 2,
  date: "2027-01-20",
  time: "7:00 PM",
  status: "confirmed",
  createdAt: "2027-01-19T09:00:00Z",
  ...change,
});

describe("opening status", () => {
  it.each([
    ["2027-01-20T09:00:00Z", false, "Opens at 12 PM"],
    ["2027-01-20T15:30:00Z", true, "Open until midnight"],
    ["2027-01-20T23:30:00Z", false, "Opens at 12 PM"],
    ["2027-01-18T15:00:00Z", false, "Closed today"],
  ])("at %s", (time, open, text) => {
    expect(openStatus(new Date(time))).toEqual({ open, text });
  });
  it("greets by Buea time", () => {
    expect(greeting(new Date("2027-01-20T10:59:00Z"))).toBe("Good morning");
    expect(greeting(new Date("2027-01-20T11:00:00Z"))).toBe("Good afternoon");
  });
});

describe("overview", () => {
  it("counts only expected tables, by hour, and finds the next arrival", () => {
    const { today, next } = overview(
      [
        make({ time: "1:00 PM", guests: 3 }),
        make({ name: "Late", time: "7:30 PM", guests: 4, status: "pending" }),
        make({ time: "6:00 PM", status: "cancelled" }),
        make({ time: "8:00 PM", status: "no_show" }),
      ],
      [],
      NOW,
    );
    expect(today).toMatchObject({ tables: 2, guests: 7 });
    expect(today.hours.filter(({ guests }) => guests)).toEqual([
      { hour: 13, guests: 3, isPast: true },
      { hour: 19, guests: 4, isPast: false },
    ]);
    expect(next?.name).toBe("Late");
    expect(timeUntil("7:30 PM", NOW)).toBe("in 3 h");
    expect(timeUntil("5:00 PM", NOW)).toBe("in 30 min");
  });

  it("recognises returning guests however the number was typed, and ignores visits that did not happen", () => {
    const { lookOutFor } = overview(
      [
        make({ phone: "677123456", date: "2027-01-06" }),
        make({ phone: "+237 6 77 12 34 56", date: "2027-01-13" }),
        make({ phone: "677123456", date: "2027-01-14", status: "no_show" }),
        make({ phone: "+237677123456", date: "2027-01-22" }),
        make({ date: "2027-01-23", guests: 8, specialRequests: " Birthday " }),
        make({ date: "2027-01-21" }),
        make({ date: "2027-01-27", guests: 9 }),
      ],
      [],
      NOW,
    );
    expect(lookOutFor.map(({ reasons }) => reasons)).toEqual([
      ["Been here 2 times before"],
      ["Group of 8", "Asked: Birthday"],
    ]);
  });

  it("compares this week with the best earlier one, and finds the next milestone", () => {
    const { record, milestone, week } = overview(
      [
        make({ date: "2027-01-05", guests: 6 }),
        make({ date: "2027-01-10", guests: 5 }),
        make({ date: "2027-01-12", guests: 7 }),
        make({ date: "2027-01-24", guests: 9 }),
        // Next week does not count towards this one
        make({ date: "2027-01-26", guests: 40 }),
      ],
      [],
      NOW,
    );
    expect(record).toEqual({ thisWeek: 9, best: { start: "2027-01-04", guests: 11 } });
    // Only guests up to today
    expect(milestone).toEqual({ guests: 18, next: 25 });
    expect(week.map(({ guests }) => guests)).toEqual([0, 0, 0, 0, 9, 0, 40]);
    expect(week[5].isClosed).toBe(true);
  });

  it("adds up pre-orders and compares new bookings by when they were made", () => {
    const { today, received } = overview(
      [
        make({ preorderType: "same", preorderedFood: "x1", guests: 3 }),
        make({ preorderType: "same", preorderedFood: "x1", source: "staff" }),
        make({ createdAt: "2027-01-10T09:00:00Z" }),
        make({ createdAt: "" }),
      ],
      [{ id: "x1", nameEn: "Eru" } as never],
      NOW,
    );
    expect(today.preorders).toEqual([{ name: "Eru", amount: 5 }]);
    expect(received).toEqual({ count: 2, online: 1, previous: 1 });
  });

  it("copes with no bookings at all", () => {
    expect(overview([], [], NOW)).toMatchObject({ next: null, record: { best: null }, milestone: { guests: 0, next: 10 } });
  });
});
