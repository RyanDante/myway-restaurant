import { OPENING_HOURS, dayName } from "./hours";
import type { Lang } from "./i18n";

/** Everything the forms and the server can answer a visitor with. The checks themselves stay in English. */
const FRENCH: Record<string, string> = {
  "Name must be at least 2 characters": "Le nom doit contenir au moins 2 caractères",
  "Name is too long": "Le nom est trop long",
  "Please enter a valid email address": "Saisissez une adresse e-mail valide",
  "Email address is too long": "L’adresse e-mail est trop longue",
  "Please enter a valid phone number": "Saisissez un numéro de téléphone valide",
  "Phone number is too long": "Le numéro de téléphone est trop long",
  "At least 1 guest required": "Indiquez au moins 1 convive",
  "For groups larger than 20, please contact us directly": "Pour plus de 20 personnes, contactez-nous directement",
  "Please select a date": "Choisissez une date",
  "Please select a valid date": "Choisissez une date valide",
  "Please select a time slot": "Choisissez une heure",
  "Please keep special requests under 1000 characters": "Limitez vos demandes à 1000 caractères",
  "Please choose one of the listed times": "Choisissez une des heures proposées",
  "That time has passed. Please choose a later one.": "Cette heure est passée. Choisissez-en une plus tardive.",
  "That date has passed. Please choose another day.": "Cette date est passée. Choisissez un autre jour.",
  "Message must be at least 10 characters": "Le message doit contenir au moins 10 caractères",
  "Please keep your message under 3000 characters": "Limitez votre message à 3000 caractères",
  "Too many booking requests. Please try again in an hour or call +237 676 61 48 93.":
    "Trop de demandes de réservation. Réessayez dans une heure ou appelez le +237 676 61 48 93.",
  "We could not submit your booking. Please call +237 676 61 48 93.":
    "Nous n’avons pas pu envoyer votre réservation. Appelez le +237 676 61 48 93.",
  "We are not taking online bookings at the moment. Please call +237 676 61 48 93.":
    "Nous ne prenons pas de réservations en ligne pour le moment. Appelez le +237 676 61 48 93.",
  "Sorry, we could not save your booking. Please call +237 676 61 48 93 to reserve your table.":
    "Désolé, nous n’avons pas pu enregistrer votre réservation. Appelez le +237 676 61 48 93 pour réserver votre table.",
  "Sorry, we could not save your booking. Please try again, or call +237 676 61 48 93 to reserve your table.":
    "Désolé, nous n’avons pas pu enregistrer votre réservation. Réessayez ou appelez le +237 676 61 48 93 pour réserver votre table.",
  "We could not send your message. Please call +237 676 61 48 93.":
    "Nous n’avons pas pu envoyer votre message. Appelez le +237 676 61 48 93.",
  "A dish you chose is no longer available. Please check your pre-order.":
    "Un plat choisi n’est plus disponible. Vérifiez votre précommande.",
  "Too many messages. Please try again in an hour or call +237 676 61 48 93.":
    "Trop de messages. Réessayez dans une heure ou appelez le +237 676 61 48 93.",
  "Sorry, we could not send your message. Please try again, or call +237 676 61 48 93.":
    "Désolé, nous n’avons pas pu envoyer votre message. Réessayez ou appelez le +237 676 61 48 93.",
  "Sorry, we could not send your message. Please try again.":
    "Désolé, nous n’avons pas pu envoyer votre message. Réessayez.",
  "We could not reach the website. Check your connection and try again.":
    "Impossible de joindre le site. Vérifiez votre connexion et réessayez.",
};
for (const { day } of OPENING_HOURS) {
  FRENCH[`We are closed on ${day}s. Please choose another day.`] =
    `Nous sommes fermés le ${dayName(day, "fr").toLowerCase()}. Choisissez un autre jour.`;
}

export const errorText = (message: string, lang: Lang): string => (lang === "fr" && FRENCH[message]) || message;
