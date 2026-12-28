import { FALLBACK_MENU } from "./fallback-menu";

/** Change this once mywayrestaurant.org points at the site. Used for links, search engines and emails. */
export const SITE_URL = "https://myway-restaurant.vercel.app";

export const RESTAURANT_INFO = {
  name: "MyWay",
  tagline: "A Symphony of Luxury and Taste",
  address: "Molyko, UB Junction, Lacave Building, Buea, Cameroon",
  phone: "+237 676 61 48 93",
  email: "emperordante123@gmail.com",
  privacyEmail: "privacy@mywayrestaurant.org",
  accessibilityEmail: "accessibility@mywayrestaurant.org",
  /** Digits only, with the country code. The admin settings page can override it. */
  whatsappNumber: "237676614893",
  socials: {
    instagram: "https://instagram.com/myway_restaurant",
    facebook: "https://facebook.com/myway_restaurant",
    tiktok: "https://www.tiktok.com/@myway.restaurant",
    tripadvisor:
      "https://www.tripadvisor.com/Restaurant_Review-g482837-d27762051-Reviews-Myway_Restaurant_Buea-Buea_Southwest_Region.html",
  },
};

export const ADDRESS = {
  en: RESTAURANT_INFO.address,
  fr: "Molyko, UB Junction, immeuble Lacave, Buea, Cameroun",
};

export const SERVICES = {
  en: ["Dine in", "Takeaway", "Delivery", "Birthdays and events", "Accessible toilets"],
  fr: ["Repas sur place", "Vente à emporter", "Livraison", "Anniversaires et événements", "Toilettes accessibles"],
};

export const TAGLINE = {
  en: RESTAURANT_INFO.tagline,
  fr: "Une symphonie de luxe et de saveurs",
};

export const RESERVATION_SLOTS = [
  "12:00 PM",
  "12:30 PM",
  "1:00 PM",
  "1:30 PM",
  "2:00 PM",
  "6:00 PM",
  "6:30 PM",
  "7:00 PM",
  "7:30 PM",
  "8:00 PM",
  "8:30 PM",
  "9:00 PM",
  "9:30 PM",
  "10:00 PM",
];

/** Staff can also write down walk-ins and calls for any half hour while the restaurant is open. */
export const STAFF_SLOTS = Array.from({ length: 24 }, (_, index) => {
  const hour = Math.floor(index / 2);
  return `${hour || 12}:${index % 2 ? "30" : "00"} PM`;
});

export interface MenuItem {
  id: string;
  nameEn: string;
  nameFr: string;
  descriptionEn: string;
  descriptionFr: string;
  price: number;
  category: string;
  image?: string; // Cloudinary public ID
  dietary?: string[];
  featured?: boolean;
  soldOut?: boolean;
}

export { FALLBACK_MENU };
