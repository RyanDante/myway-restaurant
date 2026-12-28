import { z } from "zod";
import { RESERVATION_SLOTS } from "./constants";
import { dateError, slotHasPassed } from "./hours";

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

export const reservationStatusSchema = z.enum(["pending", "confirmed", "cancelled"]);
export type ReservationStatus = z.infer<typeof reservationStatusSchema>;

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
      message: "Enter the full WhatsApp number with its country code, for example +237 6 51 37 18 00",
    }),
  /** Empty means the address set on the server (ADMIN_NOTIFY_EMAIL). */
  alertEmail: z.union([z.literal(""), z.string().trim().email("Please enter a valid alert email address")]),
});

export type SiteSettings = z.infer<typeof settingsSchema>;
