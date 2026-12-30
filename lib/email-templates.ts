import { ADDRESS, RESTAURANT_INFO, SITE_URL } from "./constants";
import { formatBookingDate, formatSlot } from "./hours";
import { defineCopy, localePath, type Lang } from "./i18n";
import { preorderLines } from "./preorder";
import { dishPrice } from "./utils";
import type { ContactInput, ReservationInput } from "./validations";
import type { PreorderLine } from "@/types";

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

const LABELS = defineCopy({
  en: {
    preorder: "Pre-order",
    total: "Pre-order total",
    guest: (guest: number, dish: string) => `Guest ${guest}: ${dish}`,
    colon: ": ",
    name: "Name",
    phone: "Phone",
    date: "Date",
    time: "Time",
    guests: "Guests",
    requests: "Special requests",
    signOff: `To change or cancel, call ${RESTAURANT_INFO.phone} or reply to this email.`,
  },
  fr: {
    preorder: "Précommande",
    total: "Total de la précommande",
    guest: (guest: number, dish: string) => `Convive ${guest} : ${dish}`,
    colon: " : ",
    name: "Nom",
    phone: "Téléphone",
    date: "Date",
    time: "Heure",
    guests: "Convives",
    requests: "Demandes particulières",
    signOff: `Pour modifier ou annuler, appelez le ${RESTAURANT_INFO.phone} ou répondez à cet e-mail.`,
  },
});

/** What the emails need from a booking. The saved dishes and language are missing on older ones. */
export type EmailBooking = ReservationInput & { preorder?: PreorderLine[] };

/** Pre-ordered dishes as plain rows, ending with the total. */
export function preorderRows(booking: EmailBooking, lang: Lang = "en"): Row[] {
  const t = LABELS[lang];
  const lines = preorderLines(booking);
  if (lines.length === 0) return [];
  return [
    ...lines.map(({ guest, amount, nameEn, nameFr, price }): Row => {
      const dish = lang === "fr" ? nameFr : nameEn;
      return [guest === null ? `${dish} x${amount}` : t.guest(guest, dish), dishPrice(price * amount, lang)];
    }),
    [t.total, dishPrice(lines.reduce((sum, { price, amount }) => sum + price * amount, 0), lang)],
  ];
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
  lang = "en",
}: {
  subject: string;
  heading: string;
  paragraphs: string[];
  rows?: Row[];
  preorder?: Row[];
  link?: { label: string; url: string };
  footer?: string;
  lang?: Lang;
}): EmailContent {
  const t = LABELS[lang];
  const toText = (items: Row[]) => items.map(([label, value]) => `${label}${t.colon}${value}`).join("\n");

  return {
    subject,
    text: [
      ...paragraphs,
      toText(rows),
      preorder.length ? `${t.preorder}\n${toText(preorder)}` : "",
      link ? `${link.label}${t.colon}${link.url}` : "",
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
      ${preorder.length ? `<h2 style="color: #c5a837; font-size: 14px; margin: 0 0 5px;">${t.preorder}</h2>${table(preorder)}` : ""}
      ${link ? `<p style="text-align: center; margin: 10px 0 25px;"><a href="${escapeHtml(link.url)}" style="background-color: #c5a837; color: #000; padding: 12px 24px; border-radius: 8px; font-size: 13px; font-weight: bold; text-decoration: none;">${escapeHtml(link.label)}</a></p>` : ""}
      ${footer ? `<p style="border-top: 1px solid #222; padding-top: 20px; margin: 0; font-size: 12px; color: #888; line-height: 1.6; text-align: center; white-space: pre-line;">${escapeHtml(footer)}</p>` : ""}
    </div>
  </div>`,
  };
}

const signature = (lang: Lang) => `MyWay Restaurant, ${ADDRESS[lang]}`;

function bookingRows(booking: EmailBooking, lang: Lang): Row[] {
  const t = LABELS[lang];
  const rows: Row[] = [
    [t.name, booking.name],
    [t.phone, booking.phone],
    [t.date, formatBookingDate(booking.date, lang)],
    [t.time, formatSlot(booking.time, lang)],
    [t.guests, String(booking.guests)],
  ];
  if (booking.specialRequests) rows.push([t.requests, booking.specialRequests]);
  return rows;
}

const CUSTOMER = defineCopy({
  en: {
    dear: (name: string) => `Dear ${name},`,
    received: {
      subject: "We've received your table request - MyWay Restaurant",
      heading: "Request Received",
      paragraphs: [
        "Thank you for choosing MyWay Restaurant. We have received your table request and our team is checking it now.",
        "Your table is not confirmed yet. We will email you again as soon as it is.",
      ],
    },
    confirmed: {
      subject: (date: string) => `Your table is confirmed for ${date} - MyWay Restaurant`,
      heading: "Your Table Is Confirmed",
      paragraphs: ["Good news: your table is confirmed. We hold tables for up to 15 minutes after the booked time."],
    },
    cancelled: {
      subject: "Your booking has been cancelled - MyWay Restaurant",
      heading: "Booking Cancelled",
      text: "Your booking below has been cancelled.",
    },
    refused: {
      subject: "We couldn't confirm your table - MyWay Restaurant",
      heading: "Table Not Available",
      text: "We are sorry, but we cannot offer you a table for the request below.",
    },
    callUs: `If this is unexpected, or you would like another day or time, please call ${RESTAURANT_INFO.phone} or book again on our website.`,
    again: "Choose another time",
  },
  fr: {
    dear: (name: string) => `Bonjour ${name},`,
    received: {
      subject: "Nous avons bien reçu votre demande de réservation - MyWay Restaurant",
      heading: "Demande reçue",
      paragraphs: [
        "Merci d’avoir choisi MyWay Restaurant. Nous avons bien reçu votre demande de réservation et notre équipe la vérifie.",
        "Votre table n’est pas encore confirmée. Nous vous écrirons dès qu’elle le sera.",
      ],
    },
    confirmed: {
      subject: (date: string) => `Votre table est confirmée pour le ${date} - MyWay Restaurant`,
      heading: "Votre table est confirmée",
      paragraphs: [
        "Bonne nouvelle : votre table est confirmée. Nous la gardons jusqu’à 15 minutes après l’heure réservée.",
      ],
    },
    cancelled: {
      subject: "Votre réservation a été annulée - MyWay Restaurant",
      heading: "Réservation annulée",
      text: "Votre réservation ci-dessous a été annulée.",
    },
    refused: {
      subject: "Nous n’avons pas pu confirmer votre table - MyWay Restaurant",
      heading: "Table non disponible",
      text: "Nous sommes désolés, mais nous ne pouvons pas vous proposer de table pour la demande ci-dessous.",
    },
    callUs: `Si vous ne vous y attendiez pas, ou si vous souhaitez un autre jour ou une autre heure, appelez le ${RESTAURANT_INFO.phone} ou réservez de nouveau sur notre site.`,
    again: "Choisir une autre heure",
  },
});

/** Sent as soon as the booking is saved. It must not promise a table: nobody has looked at it yet. */
export function bookingReceivedEmail(booking: EmailBooking): EmailContent {
  const lang = booking.lang ?? "en";
  const { dear, received } = CUSTOMER[lang];
  return build({
    lang,
    subject: received.subject,
    heading: received.heading,
    paragraphs: [dear(booking.name), ...received.paragraphs],
    rows: bookingRows(booking, lang),
    preorder: preorderRows(booking, lang),
    footer: `${LABELS[lang].signOff}\n${signature(lang)}`,
  });
}

/** Sent when staff confirm the booking in the admin page. */
export function bookingConfirmedEmail(booking: EmailBooking): EmailContent {
  const lang = booking.lang ?? "en";
  const { dear, confirmed } = CUSTOMER[lang];
  return build({
    lang,
    subject: confirmed.subject(formatBookingDate(booking.date, lang)),
    heading: confirmed.heading,
    paragraphs: [dear(booking.name), ...confirmed.paragraphs],
    rows: bookingRows(booking, lang),
    preorder: preorderRows(booking, lang),
    footer: `${LABELS[lang].signOff}\n${signature(lang)}`,
  });
}

/** Sent when staff cancel. The wording depends on whether the table had been promised. */
export function bookingCancelledEmail(booking: EmailBooking, wasConfirmed: boolean): EmailContent {
  const lang = booking.lang ?? "en";
  const t = CUSTOMER[lang];
  const answer = wasConfirmed ? t.cancelled : t.refused;
  return build({
    lang,
    subject: answer.subject,
    heading: answer.heading,
    paragraphs: [t.dear(booking.name), answer.text, t.callUs],
    rows: bookingRows(booking, lang),
    link: { label: t.again, url: `${SITE_URL}${localePath(lang, "/reservations")}` },
    footer: signature(lang),
  });
}

/** Tells the restaurant that a booking is waiting for an answer. Always in English, like the admin page. */
export function bookingAlertEmail(booking: EmailBooking): EmailContent {
  return build({
    subject: `New table request - ${booking.name}, ${formatBookingDate(booking.date)}`,
    heading: "New Table Request",
    paragraphs: ["This booking is waiting for you to confirm or cancel it in the admin page."],
    rows: [
      ["Email", booking.email],
      ...bookingRows(booking, "en"),
      ...(booking.lang === "fr" ? [["Language", "French"] satisfies Row] : []),
    ],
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
