import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Lang } from './i18n';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

/** Central African CFA francs, written the way prices are shown in Cameroon. */
export function formatPrice(amount: number, lang: Lang = "en"): string {
  return `${amount.toLocaleString(lang === "fr" ? "fr-FR" : "en-US")} FCFA`;
}

/** A dish's price. Dishes saved without one are priced when ordered. */
export const dishPrice = (price: number, lang: Lang): string =>
  price > 0 ? formatPrice(price, lang) : lang === "fr" ? "Prix sur demande" : "Price on request";
