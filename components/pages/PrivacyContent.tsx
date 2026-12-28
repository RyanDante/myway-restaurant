"use client";

import { RESTAURANT_INFO } from "@/lib/constants";
import { defineCopy } from "@/lib/i18n";
import { LegalPage, type LegalText } from "./LegalPage";

const COPY = defineCopy<LegalText>({
  en: {
    label: "Legal",
    title: "Privacy Policy",
    sections: [
      {
        title: "Information We Collect",
        text: "At MyWay Restaurant, we collect information when you reserve a table, contact us, order items on WhatsApp, or join our newsletter list. This includes:",
        points: [
          "Personal details: Name, email address, telephone number.",
          "Reservation details: Dining date, timeslot, guests count, pre-ordered food/drink requests.",
          "Technical data: IP addresses, cookie logs, device browser settings.",
          "Page visits: which pages are viewed and how many are open right now, counted without your name or contact details.",
        ],
      },
      {
        title: "How We Use Your Information",
        text: "We use the collected information for booking operations and marketing communication:",
        points: [
          "To secure, confirm, and manage your dining table reservations.",
          "To optimize your pre-ordered food and drinks selections.",
          "To send promotional emails, newsletters, or dining event invites (which you can opt-out of at any time).",
        ],
      },
      {
        title: "Data Storage & Security",
        text: "Your information is stored securely on servers compliant with modern standards (including Google Firebase databases). We implement various security protocols to keep your personal data protected from unauthorized leaks.",
      },
      {
        title: "Third-Party Sharing",
        text: "We do not sell, lease, or distribute your private information to third parties. We may share data with secure service providers (e.g. databases, email hosts) solely to operate the platform.",
      },
      {
        title: "Contact Us",
        text: "If you have questions regarding this Privacy Policy or wish to request data removal, please contact us at:",
      },
    ],
  },
  fr: {
    label: "Mentions légales",
    title: "Politique de confidentialité",
    sections: [
      {
        title: "Les informations que nous recueillons",
        text: "Le restaurant MyWay recueille des informations lorsque vous réservez une table, nous contactez, commandez sur WhatsApp ou vous inscrivez à notre newsletter. Il s’agit de :",
        points: [
          "Coordonnées : nom, adresse e-mail, numéro de téléphone.",
          "Réservation : date, heure, nombre de convives, plats et boissons précommandés.",
          "Données techniques : adresses IP, journaux de cookies, réglages de l’appareil et du navigateur.",
          "Pages consultées : quelles pages sont vues et combien sont ouvertes en ce moment, comptées sans votre nom ni vos coordonnées.",
        ],
      },
      {
        title: "L’utilisation de vos informations",
        text: "Nous utilisons ces informations pour gérer les réservations et pour notre communication :",
        points: [
          "Enregistrer, confirmer et gérer vos réservations de table.",
          "Préparer au mieux les plats et boissons que vous précommandez.",
          "Envoyer des e-mails promotionnels, des newsletters ou des invitations (vous pouvez vous désinscrire à tout moment).",
        ],
      },
      {
        title: "Stockage et sécurité des données",
        text: "Vos informations sont conservées de manière sécurisée sur des serveurs conformes aux normes actuelles (notamment des bases de données Google Firebase). Nous appliquons plusieurs mesures de sécurité pour protéger vos données personnelles contre toute fuite.",
      },
      {
        title: "Partage avec des tiers",
        text: "Nous ne vendons, ne louons et ne distribuons pas vos informations personnelles à des tiers. Nous pouvons partager des données avec des prestataires sécurisés (bases de données, hébergeurs d’e-mails), uniquement pour faire fonctionner le site.",
      },
      {
        title: "Nous contacter",
        text: "Pour toute question sur cette politique de confidentialité, ou pour demander la suppression de vos données, contactez-nous :",
      },
    ],
  },
});

export const PrivacyContent = () => <LegalPage copy={COPY} email={RESTAURANT_INFO.privacyEmail} />;
