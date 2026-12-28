import { describe, expect, it } from "vitest";
import {
  bookingAlertEmail,
  bookingCancelledEmail,
  bookingConfirmedEmail,
  bookingReceivedEmail,
  contactAlertEmail,
  preorderRows,
} from "@/lib/email-templates";
import { FALLBACK_MENU } from "@/lib/fallback-menu";
import { formatPrice } from "@/lib/utils";

const booking = {
  name: "Ada <b>Test</b>",
  email: "ada@example.com",
  phone: "+237 600000000",
  guests: 2,
  date: "2027-01-20",
  time: "7:00 PM",
};

it("gives every menu item its own ID", () => {
  const ids = FALLBACK_MENU.map(({ id }) => id);
  expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
});

it("shows prices in FCFA", () => {
  expect(formatPrice(5000)).toBe("5,000 FCFA");
});

describe("booking emails", () => {
  it("only says confirmed once staff have confirmed", () => {
    const received = bookingReceivedEmail(booking);
    expect(received.subject).not.toMatch(/confirmed/i);
    expect(received.text).toContain("not confirmed yet");
    expect(bookingConfirmedEmail(booking).subject).toContain("confirmed for Wednesday, 20 January 2027");
  });

  it("words a refusal differently from a cancellation", () => {
    expect(bookingCancelledEmail(booking, false).text).toContain("cannot offer you a table");
    expect(bookingCancelledEmail(booking, true).text).toContain("has been cancelled");
  });

  it("escapes what visitors type", () => {
    const message = { name: "A", email: "a@example.com", message: "<script>alert(1)</script>" };
    for (const { html } of [
      bookingReceivedEmail(booking),
      bookingAlertEmail(booking),
      contactAlertEmail(message),
    ]) {
      expect(html).not.toMatch(/<b>Test|<script>/);
    }
  });

  it("totals pre-orders and ignores broken ones", () => {
    const [first, second] = FALLBACK_MENU;
    expect(preorderRows({ ...booking, preorderType: "same", preorderedFood: first.id }).at(-1)).toEqual([
      "Pre-order total",
      formatPrice(first.price * 2),
    ]);
    const guestOrders = JSON.stringify({ 1: { foodId: first.id }, 2: { foodId: second.id }, 3: null });
    expect(preorderRows({ ...booking, preorderType: "different", guestOrders }).at(-1)).toEqual([
      "Pre-order total",
      formatPrice(first.price + second.price),
    ]);
    expect(preorderRows({ ...booking, preorderType: "different", guestOrders: "{oops" })).toEqual([]);
  });
});
