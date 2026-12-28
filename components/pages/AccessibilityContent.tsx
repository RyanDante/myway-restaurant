"use client";

import { RESTAURANT_INFO } from "@/lib/constants";
import { defineCopy } from "@/lib/i18n";
import { LegalPage, type LegalText } from "./LegalPage";

const COPY = defineCopy<LegalText>({
  en: {
    label: "Inclusivity",
    title: "Accessibility Statement",
    sections: [
      {
        title: "Our Commitment",
        text: "At MyWay Restaurant, we believe dining should be an inclusive experience. We are committed to making our digital interface and physical spaces accessible to everyone, including guests with sensory, cognitive, or physical impairments.",
      },
      {
        title: "Web Accessibility Goals",
        text: "We actively design this website to conform to WCAG 2.1 Level AA recommendations, focusing on:",
        points: [
          "High contrast ratios for clean text readability.",
          "Semantic HTML structure to support screen readers.",
          "Keyboard navigation compatibility across desktop menus.",
          "Accessible forms with clear labels and error alerts.",
        ],
      },
      {
        title: "Physical Space Accessibility",
        text: "Our restaurant lounge is equipped with:",
        points: [
          "Wheelchair-friendly entrance ramps and corridors.",
          "Fully accessible bathroom facilities.",
          "Adaptable seating arrangements. Please mention any specific table setup needs in the “Special Requests” field of your table reservation form.",
        ],
      },
      {
        title: "Ongoing Work & Feedback",
        text: "Accessibility is an ongoing process. If you encounter any technical obstacles while accessing our platform, or if you have suggestions for improvement, please share your thoughts:",
      },
    ],
  },
  fr: {
    label: "Inclusion",
    title: "Déclaration d’accessibilité",
    sections: [
      {
        title: "Notre engagement",
        text: "Au restaurant MyWay, nous pensons que tout le monde doit pouvoir profiter d’un bon repas. Nous nous engageons à rendre notre site et nos espaces accessibles à tous, y compris aux personnes ayant un handicap sensoriel, cognitif ou physique.",
      },
      {
        title: "Accessibilité du site",
        text: "Nous concevons ce site en suivant les recommandations WCAG 2.1, niveau AA, avec une attention particulière pour :",
        points: [
          "Des contrastes élevés, pour une lecture confortable.",
          "Une structure HTML claire, adaptée aux lecteurs d’écran.",
          "La navigation au clavier dans les menus.",
          "Des formulaires accessibles, avec des libellés et des messages d’erreur clairs.",
        ],
      },
      {
        title: "Accessibilité du restaurant",
        text: "Notre restaurant dispose :",
        points: [
          "De rampes d’accès et de couloirs adaptés aux fauteuils roulants.",
          "De toilettes entièrement accessibles.",
          "De tables modulables. Précisez vos besoins dans le champ « Demandes particulières » du formulaire de réservation.",
        ],
      },
      {
        title: "Améliorations et retours",
        text: "L’accessibilité est un travail continu. Si vous rencontrez un obstacle sur notre site, ou si vous avez une idée pour l’améliorer, écrivez-nous :",
      },
    ],
  },
});

export const AccessibilityContent = () => <LegalPage copy={COPY} email={RESTAURANT_INFO.accessibilityEmail} />;
