"use client";

import { defineCopy } from "@/lib/i18n";
import { LegalPage, type LegalText } from "./LegalPage";

const COPY = defineCopy<LegalText>({
  en: {
    label: "Legal",
    title: "Terms & Conditions",
    sections: [
      {
        title: "Table Reservations & Pre-orders",
        text: "By booking a table at MyWay Restaurant through our website, you agree to:",
        points: [
          "Provide accurate details (Full Name, Phone number, Email, Guests count).",
          "Arrive on time. We hold reservations for a maximum of 15 minutes past the slot time.",
          "Pre-orders selected during reservations are requests and remain subject to kitchen availability.",
        ],
      },
      {
        title: "Cancellation Policy",
        text: "If you need to cancel or modify your reservation details, please notify us at least 2 hours before your timeslot. This allows our team to reallocate the table and manage kitchen prep.",
      },
      {
        title: "Menu Items & Pricing",
        text: "Prices for food items and drinks are displayed in Central African CFA francs (FCFA, currency code XAF) on the Menu. We make every effort to keep details updated, but we reserve the right to alter menu lists, pricing, and availability without prior warning.",
      },
      {
        title: "Limitation of Liability",
        text: "MyWay Restaurant is not liable for technical delays, link issues, or booking omissions arising from external network failures or incorrect user inputs.",
      },
      {
        title: "Governing Law",
        text: "These terms are governed and construed in accordance with local regulations in Cameroon.",
      },
    ],
  },
  fr: {
    label: "Mentions légales",
    title: "Conditions générales",
    sections: [
      {
        title: "Réservations et précommandes",
        text: "En réservant une table au restaurant MyWay sur notre site, vous acceptez de :",
        points: [
          "Fournir des informations exactes (nom complet, téléphone, e-mail, nombre de convives).",
          "Arriver à l’heure. Nous gardons votre table 15 minutes au maximum après l’heure réservée.",
          "Considérer les précommandes comme des demandes, qui dépendent des disponibilités de la cuisine.",
        ],
      },
      {
        title: "Annulation",
        text: "Pour annuler ou modifier votre réservation, prévenez-nous au moins 2 heures avant l’heure prévue. Notre équipe pourra ainsi réattribuer la table et organiser la cuisine.",
      },
      {
        title: "Plats et prix",
        text: "Les prix des plats et des boissons sont affichés sur le menu en francs CFA d’Afrique centrale (FCFA, code XAF). Nous faisons tout pour les tenir à jour, mais nous pouvons modifier la carte, les prix et les disponibilités sans préavis.",
      },
      {
        title: "Limitation de responsabilité",
        text: "Le restaurant MyWay n’est pas responsable des retards techniques, des problèmes de liens ou des réservations manquées dus à une panne de réseau externe ou à des informations erronées saisies par l’utilisateur.",
      },
      {
        title: "Droit applicable",
        text: "Ces conditions sont régies et interprétées selon la réglementation en vigueur au Cameroun.",
      },
    ],
  },
});

export const TermsContent = () => <LegalPage copy={COPY} />;
