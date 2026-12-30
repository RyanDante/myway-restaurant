import { z } from "zod";
import { RESERVATION_SLOTS, STAFF_SLOTS } from "./constants";
import { dateError, slotHasPassed } from "./hours";
import { LANGS } from "./i18n";
import { PAGE_NAMES, type PagePath } from "./visitors";

export const reservationSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(100, "Name is too long"),
    email: z.string().trim().email("Please enter a valid email address").max(254, "Email address is too long"),
    phone: z.string().min(10, "Please enter a valid phone number").max(30, "Phone number is too long"),
    guests: z
      .number()
      .int()
      .min(1, "At least 1 guest required")
      .max(20, "For groups larger than 20, please contact us directly"),
    date: z.string().min(1, "Please select a date").max(40),
    time: z.string().min(1, "Please select a time slot").max(40),
    specialRequests: z.string().max(1000, "Please keep special requests under 1000 characters").optional(),
    preorderedFood: z.string().max(100).optional(),
    preorderType: z.string().max(20).optional(), // 'none' | 'same' | 'different'
    guestOrders: z.string().max(10000).optional(), // JSON stringified array of guest items
    lang: z.enum(LANGS).optional(),
  })
  // Runs in the browser and again on the server, so closed days cannot be booked by skipping the form.
  .superRefine(({ date, time }, ctx) => {
    const badDate = dateError(date);
    if (badDate) {
      ctx.addIssue({ code: "custom", path: ["date"], message: badDate });
    } else if (!RESERVATION_SLOTS.includes(time)) {
      ctx.addIssue({ code: "custom", path: ["time"], message: "Please choose one of the listed times" });
    } else if (slotHasPassed(date, time)) {
      ctx.addIssue({ code: "custom", path: ["time"], message: "That time has passed. Please choose a later one." });
    }
  });

export type ReservationInput = z.infer<typeof reservationSchema>;

const staffNote = z.string().trim().max(1000, "Please keep the note under 1000 characters");

/** A change staff make to a booking: its status, its private note, or both. */
export const bookingChangeSchema = z
  .object({
    status: z.enum(["pending", "confirmed", "cancelled", "no_show"]).optional(),
    staffNote: staffNote.optional(),
  })
  .refine(({ status, staffNote }) => status !== undefined || staffNote !== undefined, "Nothing to change");

/** A phone call or walk-in added by staff. Contact details are optional and earlier today is allowed. */
export const staffBookingSchema = z
  .object({
    name: z.string().trim().min(2, "Enter the guest's name").max(100, "Name is too long"),
    phone: z.union([
      z.literal(""),
      z.string().trim().min(8, "Enter the full phone number").max(30, "Phone number is too long"),
    ]),
    email: z.union([z.literal(""), z.string().trim().email("Enter a valid email address").max(254)]),
    guests: z.number({ error: "Enter the number of guests" }).int().min(1, "Enter at least 1 guest").max(200, "Enter 200 guests or fewer"),
    date: z.string().max(40),
    time: z.string().max(40),
    specialRequests: z.string().trim().max(1000, "Please keep special requests under 1000 characters"),
    staffNote,
    emailCustomer: z.boolean(),
  })
  .superRefine(({ date, time, email, emailCustomer }, ctx) => {
    const badDate = dateError(date);
    if (badDate) ctx.addIssue({ code: "custom", path: ["date"], message: badDate });
    if (!STAFF_SLOTS.includes(time)) {
      ctx.addIssue({ code: "custom", path: ["time"], message: "Choose one of the listed times" });
    }
    if (emailCustomer && !email) {
      ctx.addIssue({ code: "custom", path: ["email"], message: "Enter an email address to send the confirmation to" });
    }
  });

export type StaffBookingInput = z.infer<typeof staffBookingSchema>;

const menuItemFields = z.object({
  nameEn: z.string().trim().min(1, "Enter the English name").max(150, "Name is too long"),
  nameFr: z.string().trim().max(150, "French name is too long"),
  descriptionEn: z.string().trim().max(1000, "Description is too long"),
  descriptionFr: z.string().trim().max(1000, "French description is too long"),
  price: z.number({ error: "Enter the price" }).int("Enter the price without decimals").positive("Enter a price above 0").max(10_000_000, "That price is too high"),
  category: z.string().trim().min(1, "Choose a category").max(60),
  image: z.string().trim().max(500),
  dietary: z.array(z.string().trim().min(1).max(40)).max(12),
  featured: z.boolean(),
  soldOut: z.boolean(),
});

export const newMenuItemSchema = menuItemFields.extend({
  /** Made from the name when left out. */
  id: z.union([z.literal(""), z.string().trim().regex(/^[a-z0-9-]{1,100}$/, "Use only small letters, numbers and dashes in the dish ID")]).optional(),
});

export const menuItemChangeSchema = menuItemFields.partial();

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100, "Name is too long"),
  email: z.string().trim().email("Please enter a valid email address").max(254, "Email address is too long"),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(3000, "Please keep your message under 3000 characters"),
});

export type ContactInput = z.infer<typeof contactSchema>;

export const settingsSchema = z.object({
  bookingsOpen: z.boolean(),
  sendCustomerEmails: z.boolean(),
  whatsappNumber: z
    .string()
    .transform((value) => value.replace(/\D/g, ""))
    .refine((digits) => digits.length >= 8 && digits.length <= 15, {
      message: "Enter the full WhatsApp number with its country code, for example +237 676 61 48 93",
    }),
  /** Empty means the address set on the server (ADMIN_NOTIFY_EMAIL). */
  alertEmail: z.union([z.literal(""), z.string().trim().email("Please enter a valid alert email address")]),
});

export type SiteSettings = z.infer<typeof settingsSchema>;

export const passcodeSchema = z
  .object({
    current: z.string().min(1, "Please enter the current passcode").max(200),
    next: z
      .string()
      .trim()
      .min(12, "The new passcode must be at least 12 characters")
      .max(200, "The new passcode is too long")
      .regex(/[a-z]/i, "The new passcode must include a letter")
      .regex(/\d/, "The new passcode must include a number"),
  })
  .refine((data) => data.next !== data.current.trim(), "Please choose a different passcode");

export const pingSchema = z.object({
  id: z.uuid(),
  page: z.enum(Object.keys(PAGE_NAMES) as [PagePath, ...PagePath[]]),
});
