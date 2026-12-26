import "server-only";
import nodemailer from "nodemailer";
import { FALLBACK_MENU } from "./constants";

interface EmailParams {
  name: string;
  email: string;
  phone: string;
  guests: number;
  date: string;
  time: string;
  specialRequests?: string;
  preorderType?: string;
  preorderedFood?: string;
  guestOrders?: string;
}

interface Message {
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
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
async function deliver(label: string, message: Message, providers: Provider[]) {
  for (const provider of providers) {
    try {
      await provider.send(message);
      console.log(`Sent ${label} email via ${provider.name}`);
      return;
    } catch (error) {
      console.error(`${provider.name} failed to send ${label} email:`, error);
    }
  }
  console.error(`No email provider could send the ${label} email.`);
}

/** Booking details come from the public form, so escape them before putting them in HTML. */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Sends the customer confirmation and the restaurant alert: Gmail first, Resend as backup. Never throws. */
export async function sendReservationEmail(booking: EmailParams) {
  const providers = [gmailProvider(), resendProvider()].filter((provider) => provider !== null);
  if (providers.length === 0) {
    console.warn("Neither Gmail nor Resend is configured. Reservation emails skipped.");
    return;
  }

  // HTML-safe copy for the templates below. guestOrders is JSON and is only used for menu lookups.
  const params = {
    ...booking,
    name: escapeHtml(booking.name),
    email: escapeHtml(booking.email),
    phone: escapeHtml(booking.phone),
    date: escapeHtml(booking.date),
    time: escapeHtml(booking.time),
    specialRequests: booking.specialRequests && escapeHtml(booking.specialRequests),
    preorderType: booking.preorderType && escapeHtml(booking.preorderType),
  };

  // Build the preorder HTML detail block
  let preorderHTML = "";
  if (params.preorderType === "same" && params.preorderedFood) {
    const item = FALLBACK_MENU.find((i) => i.id === params.preorderedFood);
    if (item) {
      preorderHTML = `
        <div style="background-color: #0d0d0d; border: 1px dashed rgba(212, 175, 55, 0.3); padding: 20px; border-radius: 8px; margin-top: 20px; text-align: left;">
          <h3 style="color: #d4af37; margin-top: 0; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; font-family: sans-serif;">Pre-ordered Dish (All Guests)</h3>
          <p style="margin: 5px 0 0; color: #fff; font-size: 15px; font-family: sans-serif;">${item.nameEn} - <span style="color: #888; font-size: 13px;">${item.price.toLocaleString()} XOF</span></p>
        </div>
      `;
    }
  } else if (params.preorderType === "different" && params.guestOrders) {
    try {
      const orders = JSON.parse(params.guestOrders);
      let orderLines = "";
      let total = 0;

      Object.entries(orders).forEach(([guestKey, order]: [string, any]) => {
        const guestIndex = escapeHtml(guestKey);
        let guestChoice = "";
        if (order.foodId) {
          const food = FALLBACK_MENU.find((i) => i.id === order.foodId);
          if (food) {
            guestChoice += `<div style="margin-bottom: 4px;">Food: <strong>${food.nameEn}</strong> (${food.price.toLocaleString()} XOF)</div>`;
            total += food.price;
          }
        }
        if (order.drinkId) {
          const drink = FALLBACK_MENU.find((i) => i.id === order.drinkId);
          if (drink) {
            guestChoice += `<div style="margin-bottom: 4px;">Drink: <strong>${drink.nameEn}</strong> (${drink.price.toLocaleString()} XOF)</div>`;
            total += drink.price;
          }
        }

        if (guestChoice) {
          orderLines += `
            <div style="margin-bottom: 15px; border-bottom: 1px solid #1a1a1a; padding-bottom: 10px; font-family: sans-serif;">
              <div style="color: #d4af37; font-size: 11px; text-transform: uppercase; font-weight: bold; margin-bottom: 6px; letter-spacing: 0.5px;">Guest ${guestIndex}</div>
              <div style="color: #ccc; font-size: 13px; line-height: 1.4;">${guestChoice}</div>
            </div>
          `;
        }
      });

      if (orderLines) {
        preorderHTML = `
          <div style="background-color: #0d0d0d; border: 1px dashed rgba(212, 175, 55, 0.3); padding: 20px; border-radius: 8px; margin-top: 20px; text-align: left;">
            <h3 style="color: #d4af37; margin-top: 0; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 15px; font-family: sans-serif;">Guest Pre-order Selections</h3>
            ${orderLines}
            <div style="text-align: right; color: #d4af37; font-size: 15px; font-weight: bold; margin-top: 10px; padding-top: 10px; border-top: 1px double rgba(212, 175, 55, 0.3); font-family: sans-serif;">
              Pre-order Total: ${total.toLocaleString()} XOF
            </div>
          </div>
        `;
      }
    } catch (e) {
      console.error("Failed to parse guest orders for email", e);
    }
  }

  // Construct Email Body HTML for Customer
  const customerEmailHtml = `
    <div style="background-color: #0a0a0a; color: #e5e5e5; font-family: 'Georgia', serif; padding: 40px 20px; text-align: center;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #121212; border: 1px solid #1a1a1a; padding: 40px; border-radius: 12px; text-align: left;">
        <h1 style="color: #d4af37; font-size: 24px; font-weight: bold; letter-spacing: 2px; margin-top: 0; margin-bottom: 20px; text-transform: uppercase; text-align: center;">
          Reservation Confirmed
        </h1>
        <div style="width: 80px; height: 1px; background-color: #d4af37; margin: 0 auto 30px;"></div>
        
        <p style="font-size: 15px; font-weight: 300; line-height: 1.6; color: #cccccc; margin-bottom: 30px; font-family: sans-serif;">
          Dear ${params.name},<br><br>
          Thank you for choosing MyWay Restaurant. We are pleased to confirm your table reservation. A summary of your booking is listed below:
        </p>
        
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px; text-align: left; font-size: 13px; font-family: sans-serif;">
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #222; color: #888;">Name</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #222; font-weight: bold; text-align: right; color: #fff;">${params.name}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #222; color: #888;">Phone</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #222; font-weight: bold; text-align: right; color: #fff;">${params.phone}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #222; color: #888;">Date</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #222; font-weight: bold; text-align: right; color: #fff;">${params.date}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #222; color: #888;">Time Slot</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #222; font-weight: bold; text-align: right; color: #fff;">${params.time}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #222; color: #888;">Guests</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #222; font-weight: bold; text-align: right; color: #fff;">${params.guests}</td>
          </tr>
          ${
            params.specialRequests
              ? `<tr>
                  <td style="padding: 10px 0; border-bottom: 1px solid #222; color: #888;">Special Requests</td>
                  <td style="padding: 10px 0; border-bottom: 1px solid #222; font-weight: bold; text-align: right; color: #fff;">${params.specialRequests}</td>
                </tr>`
              : ""
          }
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #222; color: #888;">Pre-order Plan</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #222; font-weight: bold; text-align: right; color: #d4af37; text-transform: uppercase;">${
              params.preorderType === "different" ? "custom selections" : params.preorderType || "none"
            }</td>
          </tr>
        </table>
        
        ${preorderHTML}
        
        <div style="border-top: 1px solid #1a1a1a; padding-top: 25px; margin-top: 30px; font-size: 11px; color: #666; line-height: 1.6; font-family: sans-serif; text-align: center;">
          <p style="margin-bottom: 6px;">If you need to change your reservation details, please contact us directly at +237 6 51 37 18 00.</p>
          <p style="margin-bottom: 0;">MyWay Restaurant, Douala, Cameroon</p>
        </div>
      </div>
    </div>
  `;

  // Construct Email Body HTML for Restaurant Owner
  const adminEmailHtml = `
    <div style="background-color: #0a0a0a; color: #e5e5e5; font-family: sans-serif; padding: 40px 20px;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #121212; border: 1px solid #1a1a1a; padding: 40px; border-radius: 12px;">
        <h2 style="color: #d4af37; font-size: 20px; font-weight: bold; text-transform: uppercase; margin-top: 0; margin-bottom: 20px; border-bottom: 1px solid #222; pb-3;">
          New Booking Notification
        </h2>
        <p style="font-size: 14px; color: #ccc; margin-bottom: 20px;">
          A new table booking has been placed on the website. Details are listed below:
        </p>
        
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 25px; text-align: left; font-size: 13px;">
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #222; color: #888;">Customer</td>
            <td style="padding: 8px 0; border-bottom: 1px solid #222; font-weight: bold; color: #fff;">${params.name}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #222; color: #888;">Email</td>
            <td style="padding: 8px 0; border-bottom: 1px solid #222; font-weight: bold; color: #fff;">${params.email}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #222; color: #888;">Phone</td>
            <td style="padding: 8px 0; border-bottom: 1px solid #222; font-weight: bold; color: #fff;">${params.phone}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #222; color: #888;">Guests</td>
            <td style="padding: 8px 0; border-bottom: 1px solid #222; font-weight: bold; color: #fff;">${params.guests}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #222; color: #888;">Date / Time</td>
            <td style="padding: 8px 0; border-bottom: 1px solid #222; font-weight: bold; color: #fff;">${params.date} at ${params.time}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #222; color: #888;">Special Requests</td>
            <td style="padding: 8px 0; border-bottom: 1px solid #222; color: #fff;">${params.specialRequests || "None"}</td>
          </tr>
        </table>
        
        ${preorderHTML}
      </div>
    </div>
  `;

  // A plain-text version alongside the HTML helps with spam filtering.
  const summary = [
    `Name: ${booking.name}`,
    `Phone: ${booking.phone}`,
    `Date: ${booking.date}`,
    `Time: ${booking.time}`,
    `Guests: ${booking.guests}`,
    `Special requests: ${booking.specialRequests || "None"}`,
  ].join("\n");

  const restaurantInbox =
    process.env.ADMIN_NOTIFY_EMAIL?.trim() ||
    process.env.GMAIL_USER?.trim() ||
    "reservations@myway-restaurant.com";

  // Sent independently, so one failing does not stop the other.
  await Promise.all([
    deliver(
      "restaurant alert",
      {
        to: restaurantInbox,
        // Replying to the alert writes to the customer.
        replyTo: booking.email,
        subject: `New Reservation Request - ${booking.name}`,
        text: `A new table booking has been placed on the website.\n\nEmail: ${booking.email}\n${summary}`,
        html: adminEmailHtml,
      },
      providers,
    ),
    deliver(
      "customer confirmation",
      {
        to: booking.email,
        replyTo: restaurantInbox,
        subject: "Reservation Confirmed - MyWay Restaurant",
        text: `Thank you for choosing MyWay Restaurant. Your table reservation is confirmed.\n\n${summary}\n\nTo change your reservation, call +237 6 51 37 18 00.\nMyWay Restaurant, Douala, Cameroon`,
        html: customerEmailHtml,
      },
      providers,
    ),
  ]);
}
