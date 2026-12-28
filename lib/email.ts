import "server-only";
import nodemailer from "nodemailer";
import {
  bookingAlertEmail,
  bookingCancelledEmail,
  bookingConfirmedEmail,
  bookingReceivedEmail,
  contactAlertEmail,
  type EmailContent,
} from "./email-templates";
import type { ContactInput, ReservationInput, SiteSettings } from "./validations";

interface Message extends EmailContent {
  to: string;
  replyTo?: string;
}

interface Provider {
  name: string;
  send: (message: Message) => Promise<void>;
}

/** Gmail over SMTP, or null when it is not configured. */
function gmailProvider(): Provider | null {
  const user = process.env.GMAIL_USER?.trim();
  // Google displays app passwords in groups of four; the spaces are not part of them.
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
  if (!user || !pass) return null;

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user, pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });

  return {
    name: "Gmail",
    send: async ({ to, replyTo, ...content }) => {
      await transporter.sendMail({
        ...content,
        // Gmail only sends as the signed-in account, so the from address must match it.
        from: { name: "MyWay Restaurant", address: user },
        to: { name: "", address: to },
        replyTo: replyTo ? { name: "", address: replyTo } : undefined,
      });
    },
  };
}

/** Resend's API, or null when it is not configured. */
function resendProvider(): Provider | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return null;
  // The default test sender only delivers to the Resend account's own address.
  const from = process.env.RESEND_FROM_EMAIL?.trim() || "onboarding@resend.dev";

  return {
    name: "Resend",
    send: async ({ to, replyTo, subject, text, html }) => {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({ from, to, reply_to: replyTo, subject, text, html }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!response.ok) {
        throw new Error(`Resend returned ${response.status}: ${await response.text()}`);
      }
    },
  };
}

/** Tries each provider in order until one accepts the message. Never throws. */
async function deliver(label: string, message: Message): Promise<boolean> {
  const providers = [gmailProvider(), resendProvider()].filter((provider) => provider !== null);
  if (providers.length === 0) {
    console.warn(`Neither Gmail nor Resend is configured. Skipped the ${label} email.`);
    return false;
  }

  for (const provider of providers) {
    try {
      await provider.send(message);
      console.log(`Sent ${label} email via ${provider.name}`);
      return true;
    } catch (error) {
      console.error(`${provider.name} failed to send ${label} email:`, error);
    }
  }
  console.error(`No email provider could send the ${label} email.`);
  return false;
}

/** Where alerts go when the admin settings do not name an address. */
export function defaultAlertEmail(): string {
  return process.env.ADMIN_NOTIFY_EMAIL?.trim() || process.env.GMAIL_USER?.trim() || "";
}

async function alertRestaurant(
  label: string,
  content: EmailContent,
  replyTo: string,
  settings: SiteSettings,
): Promise<boolean> {
  const to = settings.alertEmail || defaultAlertEmail();
  if (!to) {
    console.error(`No alert address is set. Skipped the ${label} email.`);
    return false;
  }
  return deliver(label, { ...content, to, replyTo });
}

function emailCustomer(label: string, content: EmailContent, to: string, settings: SiteSettings) {
  return deliver(label, {
    ...content,
    to,
    replyTo: settings.alertEmail || defaultAlertEmail() || undefined,
  });
}

/** New booking: alerts the restaurant and tells the customer the request arrived. Never throws. */
export async function sendBookingReceived(booking: ReservationInput, settings: SiteSettings) {
  // Sent independently, so one failing does not stop the other.
  await Promise.all([
    alertRestaurant("restaurant alert", bookingAlertEmail(booking), booking.email, settings),
    settings.sendCustomerEmails &&
      emailCustomer("booking received", bookingReceivedEmail(booking), booking.email, settings),
  ]);
}

/** Staff confirmed or cancelled: tells the customer. Returns whether the email was sent. */
export function sendBookingAnswer(
  booking: ReservationInput,
  answer: "confirmed" | "cancelled",
  wasConfirmed: boolean,
  settings: SiteSettings,
): Promise<boolean> {
  const content =
    answer === "confirmed"
      ? bookingConfirmedEmail(booking)
      : bookingCancelledEmail(booking, wasConfirmed);
  return emailCustomer(`booking ${answer}`, content, booking.email, settings);
}

/** Forwards a contact form message to the restaurant. Returns whether it was sent. */
export function sendContactMessage(message: ContactInput, settings: SiteSettings): Promise<boolean> {
  return alertRestaurant("contact message", contactAlertEmail(message), message.email, settings);
}
