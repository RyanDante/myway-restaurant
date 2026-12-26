import { z } from 'zod';

export const reservationSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name is too long'),
  email: z.string().email('Please enter a valid email address').max(254, 'Email address is too long'),
  phone: z.string().min(10, 'Please enter a valid phone number').max(30, 'Phone number is too long'),
  guests: z.number().int().min(1, 'At least 1 guest required').max(20, 'For groups larger than 20, please contact us directly'),
  date: z.string().min(1, 'Please select a date').max(40),
  time: z.string().min(1, 'Please select a time slot').max(40),
  specialRequests: z.string().max(1000, 'Please keep special requests under 1000 characters').optional(),
  preorderedFood: z.string().max(100).optional(),
  preorderType: z.string().max(20).optional(), // 'none' | 'same' | 'different'
  guestOrders: z.string().max(10000).optional(),  // JSON stringified array of guest items
});

export type ReservationInput = z.infer<typeof reservationSchema>;

export const newsletterSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

export type NewsletterInput = z.infer<typeof newsletterSchema>;

export const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  subject: z.string().min(3, 'Subject must be at least 3 characters'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

export type ContactInput = z.infer<typeof contactSchema>;
