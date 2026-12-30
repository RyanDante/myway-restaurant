import { describe, expect, it } from "vitest";
import {
  bookingAlertEmail,
  bookingCancelledEmail,
  bookingConfirmedEmail,
  bookingReceivedEmail,
  contactAlertEmail,
  preorderRows,
} from "@/lib/email-templates";
import { dishArtKind } from "@/lib/dish-art";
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

it("draws the right kind of dish when there is no photo", () => {
  const kind = (nameEn: string, category: string) => dishArtKind({ nameEn, category });
  expect(kind("Chocolate Donuts", "desserts")).toBe("donut");
  expect(kind("Birthday Cake Classic", "desserts")).toBe("cake");
  expect(kind("MOET NECTAR", "wines_champagne")).toBe("champagne");
  expect(kind("Agnor Red Wine", "wines_champagne")).toBe("wine");
  expect(kind("Tea Ginger", "non_alcoholic_beverages")).toBe("tea");
  expect(kind("Steak", "beef_lamb")).toBe("steak");
  expect(kind("Something new", "a_new_section")).toBe("cloche");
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

  it("writes to French visitors in French, and to the restaurant in English", () => {
    const french = {
      ...booking,
      lang: "fr" as const,
      preorder: [{ guest: null, amount: 2, nameEn: "Grilled Fish", nameFr: "Poisson grillé", price: 4000 }],
    };
    const received = bookingReceivedEmail(french);
    expect(received.text).toContain("n’est pas encore confirmée");
    expect(received.text).toContain("mercredi 20 janvier 2027");
    expect(received.text).toContain("19 h 00");
    expect(received.text).toContain("Poisson grillé x2");
    for (const { text, subject } of [received, bookingConfirmedEmail(french), bookingCancelledEmail(french, true), bookingCancelledEmail(french, false)]) {
      expect(`${subject}\n${text}`).not.toMatch(/\b(Dear|Your|Guests|Phone|Pre-order|call|Wednesday|PM)\b/);
    }
    expect(bookingCancelledEmail(french, true).text).toContain("/fr/reservations");
    expect(bookingAlertEmail(french).text).toMatch(/Grilled Fish x2[^]*Language: French|Language: French[^]*Grilled Fish x2/);
  });

  it("keeps the price from the day of the booking", () => {
    const preorder = [{ guest: 1, amount: 1, nameEn: "Old name", nameFr: "Ancien nom", price: 1234 }];
    expect(preorderRows({ ...booking, preorderType: "same", preorderedFood: FALLBACK_MENU[0].id, preorder })).toEqual([
      ["Guest 1: Old name", "1,234 FCFA"],
      ["Pre-order total", "1,234 FCFA"],
    ]);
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
