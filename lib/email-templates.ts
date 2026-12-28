import { FALLBACK_MENU, RESTAURANT_INFO, SITE_URL } from "./constants";
import { formatBookingDate } from "./hours";
import { formatPrice } from "./utils";
import type { ContactInput, ReservationInput } from "./validations";

export interface EmailContent {
  subject: string;
  text: string;
  html: string;
}

type Row = [label: string, value: string];

/** Everything visitors type goes through this before it is put in HTML. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Reads the custom pre-orders saved with a booking. Returns nothing for missing or broken data. */
export function parseGuestOrders(guestOrders: unknown) {
  let orders: unknown = guestOrders;
  if (typeof guestOrders === "string") {
    try {
      orders = JSON.parse(guestOrders || "{}");
    } catch {
      return [];
    }
  }
  if (!orders || typeof orders !== "object") return [];

  const find = (id: unknown) => FALLBACK_MENU.find((item) => item.id === id);
  return Object.entries(orders).flatMap(([guest, order]) => {
    const food = find(order?.foodId);
    const drink = find(order?.drinkId);
    return food || drink ? [{ guest, food, drink }] : [];
  });
}

/** Pre-ordered dishes as plain rows, ending with the total. */
export function preorderRows(booking: ReservationInput): Row[] {
  if (booking.preorderType === "same") {
    const item = FALLBACK_MENU.find(({ id }) => id === booking.preorderedFood);
    if (!item) return [];
    return [
      [`${item.nameEn} x${booking.guests}`, formatPrice(item.price * booking.guests)],
      ["Pre-order total", formatPrice(item.price * booking.guests)],
    ];
  }
  if (booking.preorderType !== "different") return [];

  let total = 0;
  const rows = parseGuestOrders(booking.guestOrders).flatMap(({ guest, food, drink }) =>
    [food, drink].flatMap((item): Row[] => {
      if (!item) return [];
      total += item.price;
      return [[`Guest ${guest}: ${item.nameEn}`, formatPrice(item.price)]];
    }),
  );
  return rows.length ? [...rows, ["Pre-order total", formatPrice(total)]] : [];
}

function table(rows: Row[]): string {
  const cell = "padding: 10px 0; border-bottom: 1px solid #222; vertical-align: top;";
  return `
    <table style="width: 100%; border-collapse: collapse; margin: 0 0 25px; font-size: 13px;">
      ${rows
        .map(
          ([label, value]) => `<tr>
        <td style="${cell} color: #999;">${escapeHtml(label)}</td>
        <td style="${cell} color: #fff; font-weight: bold; text-align: right;">${escapeHtml(value)}</td>
      </tr>`,
        )
        .join("")}
    </table>`;
}

function build({
  subject,
  heading,
  paragraphs,
  rows = [],
  preorder = [],
  link,
  footer,
}: {
  subject: string;
  heading: string;
  paragraphs: string[];
  rows?: Row[];
  preorder?: Row[];
  link?: { label: string; url: string };
  footer?: string;
}): EmailContent {
  const toText = (items: Row[]) => items.map(([label, value]) => `${label}: ${value}`).join("\n");

  return {
    subject,
    text: [
      ...paragraphs,
      toText(rows),
      preorder.length ? `Pre-order\n${toText(preorder)}` : "",
      link ? `${link.label}: ${link.url}` : "",
      footer ?? "",
    ]
      .filter(Boolean)
      .join("\n\n"),
    html: `
  <div style="background-color: #0a0a0a; color: #e5e5e5; font-family: Arial, sans-serif; padding: 40px 20px;">
    <div style="max-width: 600px; margin: 0 auto; background-color: #121212; border: 1px solid #2a2618; padding: 40px 30px; border-radius: 12px;">
      <h1 style="color: #c5a837; font-family: Georgia, serif; font-size: 24px; letter-spacing: 1px; margin: 0 0 20px; text-align: center;">${escapeHtml(heading)}</h1>
      <div style="width: 80px; height: 1px; background-color: #c5a837; margin: 0 auto 30px;"></div>
      ${paragraphs
        .map(
          (paragraph) =>
            `<p style="font-size: 15px; line-height: 1.6; color: #ccc; margin: 0 0 20px; white-space: pre-line;">${escapeHtml(paragraph)}</p>`,
        )
        .join("")}
      ${rows.length ? table(rows) : ""}
      ${preorder.length ? `<h2 style="color: #c5a837; font-size: 14px; margin: 0 0 5px;">Pre-order</h2>${table(preorder)}` : ""}
      ${link ? `<p style="text-align: center; margin: 10px 0 25px;"><a href="${escapeHtml(link.url)}" style="background-color: #c5a837; color: #000; padding: 12px 24px; border-radius: 8px; font-size: 13px; font-weight: bold; text-decoration: none;">${escapeHtml(link.label)}</a></p>` : ""}
      ${footer ? `<p style="border-top: 1px solid #222; padding-top: 20px; margin: 0; font-size: 12px; color: #888; line-height: 1.6; text-align: center; white-space: pre-line;">${escapeHtml(footer)}</p>` : ""}
    </div>
  </div>`,
  };
}

const SIGN_OFF = `To change or cancel, call ${RESTAURANT_INFO.phone} or reply to this email.\nMyWay Restaurant, ${RESTAURANT_INFO.address}`;

function bookingRows(booking: ReservationInput): Row[] {
  const rows: Row[] = [
    ["Name", booking.name],
    ["Phone", booking.phone],
    ["Date", formatBookingDate(booking.date)],
    ["Time", booking.time],
    ["Guests", String(booking.guests)],
  ];
  if (booking.specialRequests) rows.push(["Special requests", booking.specialRequests]);
  return rows;
}

/** Sent as soon as the booking is saved. It must not promise a table: nobody has looked at it yet. */
export function bookingReceivedEmail(booking: ReservationInput): EmailContent {
  return build({
    subject: "We've received your table request - MyWay Restaurant",
    heading: "Request Received",
    paragraphs: [
      `Dear ${booking.name},`,
      "Thank you for choosing MyWay Restaurant. We have received your table request and our team is checking it now.",
      "Your table is not confirmed yet. We will email you again as soon as it is.",
    ],
    rows: bookingRows(booking),
    preorder: preorderRows(booking),
    footer: SIGN_OFF,
  });
}

/** Sent when staff confirm the booking in the admin page. */
export function bookingConfirmedEmail(booking: ReservationInput): EmailContent {
  return build({
    subject: `Your table is confirmed for ${formatBookingDate(booking.date)} - MyWay Restaurant`,
    heading: "Your Table Is Confirmed",
    paragraphs: [
      `Dear ${booking.name},`,
      "Good news: your table is confirmed. We hold tables for up to 15 minutes after the booked time.",
    ],
    rows: bookingRows(booking),
    preorder: preorderRows(booking),
    footer: SIGN_OFF,
  });
}

/** Sent when staff cancel. The wording depends on whether the table had been promised. */
export function bookingCancelledEmail(booking: ReservationInput, wasConfirmed: boolean): EmailContent {
  return build({
    subject: wasConfirmed
      ? "Your booking has been cancelled - MyWay Restaurant"
      : "We couldn't confirm your table - MyWay Restaurant",
    heading: wasConfirmed ? "Booking Cancelled" : "Table Not Available",
    paragraphs: [
      `Dear ${booking.name},`,
      wasConfirmed
        ? "Your booking below has been cancelled."
        : "We are sorry, but we cannot offer you a table for the request below.",
      `If this is unexpected, or you would like another day or time, please call ${RESTAURANT_INFO.phone} or book again on our website.`,
    ],
    rows: bookingRows(booking),
    link: { label: "Choose another time", url: `${SITE_URL}/reservations` },
    footer: `MyWay Restaurant, ${RESTAURANT_INFO.address}`,
  });
}

/** Tells the restaurant that a booking is waiting for an answer. */
export function bookingAlertEmail(booking: ReservationInput): EmailContent {
  return build({
    subject: `New table request - ${booking.name}, ${formatBookingDate(booking.date)}`,
    heading: "New Table Request",
    paragraphs: ["This booking is waiting for you to confirm or cancel it in the admin page."],
    rows: [["Email", booking.email], ...bookingRows(booking)],
    preorder: preorderRows(booking),
    link: { label: "Open the admin page", url: `${SITE_URL}/admin` },
    footer: "Replying to this email writes to the customer.",
  });
}

export function contactAlertEmail(message: ContactInput): EmailContent {
  return build({
    subject: `Website message from ${message.name}`,
    heading: "New Website Message",
    paragraphs: [message.message],
    rows: [
      ["From", message.name],
      ["Email", message.email],
    ],
    footer: "Replying to this email writes to the sender.",
  });
}
