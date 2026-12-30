import type { Lang } from "@/lib/i18n";

/** A dish ordered ahead, as it was named and priced when the booking was made. */
export interface PreorderLine {
  /** The guest's number, or null when everyone has the same. */
  guest: number | null;
  amount: number;
  nameEn: string;
  nameFr: string;
  /** For one. 0 when the dish is priced on request. */
  price: number;
}

export interface Reservation {
  id: string;
  name: string;
  email: string;
  phone: string;
  guests: number;
  date: string;
  time: string;
  preorderedFood?: string;
  preorderType?: string;
  guestOrders?: string;
  /** Missing on bookings made before this was added. */
  preorder?: PreorderLine[];
  /** The language the customer booked in, for their emails. English when missing. */
  lang?: Lang;
  specialRequests?: string;
  /** When the booking was made. */
  createdAt: string;
  /** Missing on bookings that have not changed since this was added. */
  updatedAt?: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'no_show';
  /** For staff only. Never put this in anything a customer receives. */
  staffNote?: string;
  /** 'staff' when it was added in the admin page. */
  source?: 'website' | 'staff';
}

export interface MenuItem {
  id: string;
  nameEn: string;
  nameFr: string;
  descriptionEn: string;
  descriptionFr: string;
  price: number;
  category: string;
  image?: string;
  dietary?: string[];
  featured?: boolean;
  soldOut?: boolean;
}

/** What the booking form needs to know about a dish. */
export type BookableDish = Pick<MenuItem, "id" | "nameEn" | "nameFr" | "price" | "category" | "soldOut">;

export interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
  approved: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

export interface NewsletterSubscription {
  id: string;
  email: string;
  subscribedAt: string;
}
