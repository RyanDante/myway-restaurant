import { describe, expect, it } from "vitest";
import { dateError, formatBookingDate, HOURS_SUMMARY, restaurantNow, slotHasPassed } from "@/lib/hours";

// Wednesday 20 January 2027, 13:30 in Buea (one hour ahead of UTC)
const NOW = new Date("2027-01-20T12:30:00Z");

describe("opening hours", () => {
  it("groups days that share the same hours", () => {
    expect(HOURS_SUMMARY.map(({ label, hours }) => `${label}: ${hours}`)).toEqual([
      "Monday: Closed",
      "Tuesday - Friday: 12:00 PM - 11:00 PM",
      "Saturday - Sunday: 12:00 PM - 12:00 AM",
    ]);
  });

  it("uses the date in Buea, not in UTC", () => {
    expect(restaurantNow(new Date("2027-01-20T23:15:00Z"))).toEqual({ date: "2027-01-21", minutes: 15 });
  });
});

describe("dateError", () => {
  it.each(["2027-01-20", "2027-01-21", "2027-01-24"])("allows %s", (date) => {
    expect(dateError(date, NOW)).toBeNull();
  });

  it("rejects Mondays, past days and dates that do not exist", () => {
    expect(dateError("2027-01-25", NOW)).toMatch(/closed on Mondays/);
    expect(dateError("2027-01-19", NOW)).toMatch(/has passed/);
    expect(dateError("2027-02-30", NOW)).toMatch(/valid date/);
    expect(dateError("tomorrow", NOW)).toMatch(/valid date/);
  });
});

describe("slotHasPassed", () => {
  it("compares today's slots with the time in Buea", () => {
    expect(slotHasPassed("2027-01-20", "12:00 PM", NOW)).toBe(true);
    expect(slotHasPassed("2027-01-20", "1:30 PM", NOW)).toBe(true);
    expect(slotHasPassed("2027-01-20", "2:00 PM", NOW)).toBe(false);
    expect(slotHasPassed("2027-01-21", "12:00 PM", NOW)).toBe(false);
  });
});

it("writes dates in full", () => {
  expect(formatBookingDate("2027-01-20")).toBe("Wednesday, 20 January 2027");
  expect(formatBookingDate("not a date")).toBe("not a date");
});
