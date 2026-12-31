"use client";

import React, { Suspense, useCallback, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { RESERVATION_SLOTS, RESTAURANT_INFO } from "@/lib/constants";
import { dateError, formatBookingDate, formatSlot, restaurantNow, slotHasPassed } from "@/lib/hours";
import { dishPrice, formatPrice } from "@/lib/utils";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import { SuccessDialog } from "@/components/ui/SuccessDialog";
import { useCopy, useLang, useLocalePath } from "@/components/use-lang";
import { CATEGORIES, DRINK_CATEGORIES } from "@/lib/categories";
import { errorText } from "@/lib/french-errors";
import { defineCopy, type Lang } from "@/lib/i18n";
import { reservationSchema, type ReservationInput } from "@/lib/validations";
import type { BookableDish } from "@/types";
import { useSearchParams } from "next/navigation";
import { Utensils, GlassWater, Receipt, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const COPY = defineCopy({
  en: {
    title: "Table Reservation & Pre-ordering",
    closed: "We are not taking online bookings at the moment. Please call",
    name: "Full Name",
    namePlaceholder: "John Doe",
    email: "Email Address",
    phone: "Phone Number",
    guests: "Guests Count",
    date: "Date",
    time: "Time Slot",
    preorder: "Pre-order Options",
    none: "No Pre-order",
    same: "Same for all",
    different: "Custom Choices",
    selectItem: "Select Food / Drink item",
    soldOut: "sold out",
    customize: "Customize Guest Selections",
    guest: "Guest",
    food: "Food",
    drink: "Drink",
    selectFood: "-- Select Food --",
    selectDrink: "-- Select Drink --",
    receipt: "Pre-order Receipt",
    total: "Grand Total",
    requests: "Special Requests (Optional)",
    requestsPlaceholder: "E.g., vegetarian diet, window table, anniversary celebrations...",
    sending: "Sending...",
    submit: "Request Reservation",
    badge: "Table requested",
    received: "Request Received",
    thanks: "Thank you",
    pending: "Your table is not confirmed yet: our team will check it and email",
    viewMenu: "View Menu",
    dateRow: "Date",
    timeRow: "Time",
    guestsRow: "Guests",
  },
  fr: {
    title: "Réservation et précommande",
    closed: "Nous ne prenons pas de réservations en ligne pour le moment. Appelez le",
    name: "Nom complet",
    namePlaceholder: "Jean Dupont",
    email: "Adresse e-mail",
    phone: "Téléphone",
    guests: "Convives",
    date: "Date",
    time: "Heure",
    preorder: "Précommande",
    none: "Sans précommande",
    same: "Même plat pour tous",
    different: "Au choix",
    selectItem: "Choisissez un plat ou une boisson",
    soldOut: "épuisé",
    customize: "Le choix de chaque convive",
    guest: "Convive",
    food: "Plat",
    drink: "Boisson",
    selectFood: "-- Choisir un plat --",
    selectDrink: "-- Choisir une boisson --",
    receipt: "Votre précommande",
    total: "Total",
    requests: "Demandes particulières (facultatif)",
    requestsPlaceholder: "Ex. : repas végétarien, table près de la fenêtre, anniversaire...",
    sending: "Envoi en cours...",
    submit: "Demander une réservation",
    badge: "Table demandée",
    received: "Demande reçue",
    thanks: "Merci",
    pending: "Votre table n’est pas encore confirmée : notre équipe vérifie et vous écrira à",
    viewMenu: "Voir le menu",
    dateRow: "Date",
    timeRow: "Heure",
    guestsRow: "Convives",
  },
});

interface GuestOrder {
  foodId: string;
  drinkId: string;
}

/** Dishes for a dropdown, grouped like the menu page. */
function DishOptions({ dishes, lang, soldOutText }: { dishes: BookableDish[]; lang: Lang; soldOutText: string }) {
  return Object.entries(CATEGORIES).map(([category, label]) => {
    const inCategory = dishes.filter((dish) => dish.category === category);
    if (inCategory.length === 0) return null;
    return (
      <optgroup key={category} label={label[lang]}>
        {inCategory.map((dish) => (
          <option key={dish.id} value={dish.id} disabled={dish.soldOut}>
            {(lang === "fr" && dish.nameFr) || dish.nameEn} ({dish.soldOut ? soldOutText : dishPrice(dish.price, lang)})
          </option>
        ))}
      </optgroup>
    );
  });
}

/** Alone, because reading the address would keep the whole form out of the page until its code has loaded. */
function PreorderFromAddress({ onDish }: { onDish: (id: string) => void }) {
  const id = useSearchParams().get("preorder");
  useEffect(() => {
    if (id) onDish(id);
  }, [id, onDish]);
  return null;
}

const never = () => () => {};
/** Unknown while the page is built, which can be days before a visitor opens it. */
const useToday = () => useSyncExternalStore(never, () => restaurantNow().date, () => undefined);

export function ReservationForm({ menu }: { menu: BookableDish[] }) {
  const t = useCopy(COPY);
  const lang = useLang();
  const href = useLocalePath();
  const nameOf = (item: BookableDish) => (lang === "fr" ? item.nameFr || item.nameEn : item.nameEn);
  const today = useToday();
  const { bookingsOpen } = useSiteSettings();
  // Replaced when the server says that a dish has gone since the page loaded
  const [dishes, setDishes] = useState(menu);
  const findDish = (id: string | undefined) => dishes.find((dish) => dish.id === id);

  const [formData, setFormData] = useState<ReservationInput>({
    name: "",
    email: "",
    phone: "",
    guests: 2,
    date: "",
    time: RESERVATION_SLOTS[0],
    specialRequests: "",
    preorderedFood: "",
    preorderType: "none", // 'none' | 'same' | 'different'
    guestOrders: "", // Stringified JSON mapping
  });

  const [guestOrders, setGuestOrders] = useState<Record<number, GuestOrder>>(
    {},
  );
  const [errors, setErrors] = useState<
    Partial<Record<keyof ReservationInput, string>>
  >({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  // Kept after the dialog closes, so its text does not vanish during the closing animation
  const [sentBooking, setSentBooking] = useState<ReservationInput | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const foodItems = dishes.filter((item) => !DRINK_CATEGORIES.includes(item.category));
  const drinkItems = dishes.filter((item) => DRINK_CATEGORIES.includes(item.category));

  /** The visitor came from a dish on the menu page. */
  const startWithDish = useCallback(
    (id: string) => {
      if (!menu.some((dish) => dish.id === id && !dish.soldOut)) return;
      setFormData((prev) => ({ ...prev, preorderedFood: id, preorderType: "same" }));
    },
    [menu],
  );

  /** Shows the menu as it is now, and clears choices that can no longer be ordered. */
  const replaceDishes = (current: BookableDish[]) => {
    const keep = (id = "") => (current.some((dish) => dish.id === id && !dish.soldOut) ? id : "");
    setDishes(current);
    setFormData((prev) => ({ ...prev, preorderedFood: keep(prev.preorderedFood) }));
    setGuestOrders((prev) =>
      Object.fromEntries(
        Object.entries(prev).map(([guest, { foodId, drinkId }]) => [
          guest,
          { foodId: keep(foodId), drinkId: keep(drinkId) },
        ]),
      ),
    );
  };

  // Only the guests still in the party: lowering the count drops the extra choices
  const activeGuestOrders = Object.fromEntries(
    Object.entries(guestOrders).filter(([guest]) => Number(guest) <= formData.guests),
  );

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "guests" ? parseInt(value, 10) || 1 : value,
    }));
    setErrors((prev) => ({
      ...prev,
      [name]: undefined,
      // Say straight away when the day is closed or has passed
      ...(name === "date" && value ? { date: dateError(value) ?? undefined, time: undefined } : {}),
    }));
  };

  const handlePreorderTypeChange = (type: "none" | "same" | "different") => {
    setFormData((prev) => ({
      ...prev,
      preorderType: type,
      preorderedFood:
        type === "same" ? prev.preorderedFood || dishes.find((item) => !item.soldOut)?.id || "" : "",
    }));
  };

  const handleGuestOrderChange = (
    guestIndex: number,
    field: keyof GuestOrder,
    itemId: string,
  ) => {
    setGuestOrders((prev) => ({
      ...prev,
      [guestIndex]: {
        ...(prev[guestIndex] ?? { foodId: "", drinkId: "" }),
        [field]: itemId,
      },
    }));
  };

  // Calculate pricing
  const calculateTotal = () => {
    if (formData.preorderType === "none") return 0;

    if (formData.preorderType === "same") {
      const selectedItem = findDish(formData.preorderedFood);
      if (!selectedItem) return 0;
      return selectedItem.price * formData.guests;
    }

    // Different orders sum
    let total = 0;
    Object.values(activeGuestOrders).forEach((order) => {
      if (order.foodId) {
        const food = findDish(order.foodId);
        if (food) total += food.price;
      }
      if (order.drinkId) {
        const drink = findDish(order.drinkId);
        if (drink) total += drink.price;
      }
    });
    return total;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const contactUrl = new FormData(e.currentTarget).get("contactUrl");
    setIsSubmitting(true);
    setErrorMessage("");
    setErrors({});

    // Attach stringified guest orders and prepend Cameroon country code (+237)
    const payload = {
      ...formData,
      phone: `+237 ${formData.phone}`.trim(),
      guestOrders:
        formData.preorderType === "different"
          ? JSON.stringify(activeGuestOrders)
          : "",
    };

    const result = reservationSchema.safeParse(payload);
    if (!result.success) {
      const fieldErrors: Partial<Record<keyof ReservationInput, string>> = {};
      result.error.issues.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0] as keyof ReservationInput] = err.message;
        }
      });
      setErrors(fieldErrors);
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...result.data, lang, contactUrl }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        if (errData?.menu) replaceDishes(errData.menu);
        throw new Error(
          errData?.error ||
            "Sorry, we could not save your booking. Please call +237 676 61 48 93 to reserve your table.",
        );
      }

      setSentBooking(result.data);
      setShowSuccess(true);
      setFormData({
        name: "",
        email: "",
        phone: "",
        guests: 2,
        date: "",
        time: RESERVATION_SLOTS[0],
        specialRequests: "",
        preorderedFood: "",
        preorderType: "none",
        guestOrders: "",
      });
      setGuestOrders({});

      // Clear preorder param from browser URL after successful booking
      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", window.location.pathname);
      }
    } catch (err) {
      // fetch throws a TypeError when the network fails
      setErrorMessage(
        err instanceof Error && !(err instanceof TypeError)
          ? err.message
          : "We could not reach the website. Check your connection and try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalCost = calculateTotal();

  return (
    <div className="max-w-2xl mx-auto bg-neutral-900 border border-neutral-800 p-8 rounded-2xl shadow-2xl relative">
      <Suspense>
        <PreorderFromAddress onDish={startWithDish} />
      </Suspense>
      <h2 className="text-xl font-bold tracking-wider text-center text-gold-500 mb-8 uppercase font-serif">
        {t.title}
      </h2>

      {!bookingsOpen && (
        <p className="mb-6 p-4 bg-gold-500/10 border border-gold-500/30 text-gold-300 rounded-xl text-sm text-center">
          {t.closed}{" "}
          {RESTAURANT_INFO.phone}.
        </p>
      )}

      <form onSubmit={handleSubmit}>
        {/* Locked until the code has loaded. Before that, what guests type would be lost, or sent in the page address. */}
        <fieldset disabled={!today} className="min-w-0 space-y-6">
          {/* Bot trap: hidden from people and screen readers, must stay empty */}
          <div className="hidden" aria-hidden="true">
            <input type="text" name="contactUrl" tabIndex={-1} autoComplete="off" />
          </div>

          {/* Name */}
          <div>
            <label
              htmlFor="name"
              className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-1.5"
            >
              {t.name}
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full bg-black/50 border border-neutral-800 focus:border-gold-500/50 text-white rounded-lg px-4 py-2.5 outline-none transition-colors text-sm"
              placeholder={t.namePlaceholder}
              required
            />
            {errors.name && (
              <p className="text-xs text-rose-400 mt-1">{errorText(errors.name, lang)}</p>
            )}
          </div>

          {/* Email & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-1.5"
              >
                {t.email}
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-black/50 border border-neutral-800 focus:border-gold-500/50 text-white rounded-lg px-4 py-2.5 outline-none transition-colors text-sm"
                placeholder="johndoe@example.com"
                required
              />
              {errors.email && (
                <p className="text-xs text-rose-400 mt-1">{errorText(errors.email, lang)}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-1.5"
              >
                {t.phone}
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-sm font-semibold text-neutral-400 select-none border-r border-neutral-800 pr-3 mr-2">
                  +237
                </span>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  className="w-full bg-black/50 border border-neutral-800 focus:border-gold-500/50 text-white rounded-lg pl-18 pr-4 py-2.5 outline-none transition-colors text-sm"
                  placeholder="6 12 34 56 78"
                  required
                />
              </div>
              {errors.phone && (
                <p className="text-xs text-rose-400 mt-1">{errorText(errors.phone, lang)}</p>
              )}
            </div>
          </div>

          {/* Guests, Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="guests"
                className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-1.5"
              >
                {t.guests}
              </label>
              <input
                type="number"
                id="guests"
                name="guests"
                min="1"
                max="20"
                value={formData.guests}
                onChange={handleChange}
                className="w-full bg-black/50 border border-neutral-800 focus:border-gold-500/50 text-white rounded-lg px-4 py-2.5 outline-none transition-colors text-sm"
                required
              />
              {errors.guests && (
                <p className="text-xs text-rose-400 mt-1">{errorText(errors.guests, lang)}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="date"
                className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-1.5"
              >
                {t.date}
              </label>
              <input
                type="date"
                id="date"
                name="date"
                min={today}
                value={formData.date}
                onChange={handleChange}
                className="w-full bg-black/50 border border-neutral-800 focus:border-gold-500/50 text-white rounded-lg px-4 py-2.5 outline-none transition-colors text-sm"
                required
              />
              {errors.date && (
                <p className="text-xs text-rose-400 mt-1">{errorText(errors.date, lang)}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="time"
                className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-1.5"
              >
                {t.time}
              </label>
              <div className="relative">
                <select
                  id="time"
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  className="w-full bg-black/50 border border-neutral-800 focus:border-gold-500/50 text-white rounded-lg px-4 py-2.5 outline-none transition-colors text-sm appearance-none cursor-pointer"
                  required
                >
                  {RESERVATION_SLOTS.map((slot) => (
                    <option
                      key={slot}
                      value={slot}
                      disabled={!!formData.date && slotHasPassed(formData.date, slot)}
                    >
                      {formatSlot(slot, lang)}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3.5 top-3.5 w-4 h-4 text-neutral-600 pointer-events-none" />
              </div>
              {errors.time && (
                <p className="text-xs text-rose-400 mt-1">{errorText(errors.time, lang)}</p>
              )}
            </div>
          </div>

          {/* Pre-order selection toggle buttons */}
          <div className="border-t border-neutral-800/80 pt-6">
            <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-3">
              {t.preorder}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(["none", "same", "different"] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handlePreorderTypeChange(type)}
                  className={`py-3 rounded-xl border text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                    formData.preorderType === type
                      ? "bg-gold-500 border-gold-500 text-black shadow-lg"
                      : "bg-black/50 border-neutral-800 text-neutral-400 hover:border-neutral-700 hover:text-white"
                  }`}
                >
                  {t[type]}
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Fields Section */}
          <AnimatePresence mode="wait">
            {formData.preorderType === "same" && (
              <motion.div
                key="same-preorder"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden space-y-2.5"
              >
                <label
                  htmlFor="preorderedFood"
                  className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-1"
                >
                  {t.selectItem}
                </label>
                <div className="relative">
                  <select
                    id="preorderedFood"
                    name="preorderedFood"
                    value={formData.preorderedFood || ""}
                    onChange={handleChange}
                    className="w-full bg-black/50 border border-neutral-800 focus:border-gold-500/50 text-white rounded-lg px-4 py-2.5 outline-none transition-colors text-sm appearance-none cursor-pointer"
                    required
                  >
                    <option value="" disabled>
                      {t.selectItem}
                    </option>
                    <DishOptions dishes={dishes} lang={lang} soldOutText={t.soldOut} />
                  </select>
                  <ChevronDown className="absolute right-3.5 top-3.5 w-4 h-4 text-neutral-600 pointer-events-none" />
                </div>
              </motion.div>
            )}

            {formData.preorderType === "different" && (
              <motion.div
                key="different-preorder"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="overflow-hidden space-y-4"
              >
                <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-1.5">
                  {t.customize}
                </label>

                {/* Dynamic spreadsheet-like table grid */}
                <div className="border border-neutral-800 rounded-xl overflow-hidden bg-black/30">
                  <table className="block w-full text-left border-collapse text-xs sm:table sm:table-fixed">
                    <thead className="sr-only sm:not-sr-only sm:table-header-group">
                      <tr className="bg-black/80 border-b border-neutral-800 text-neutral-500 font-bold uppercase tracking-wider text-[10px]">
                        <th className="p-4 w-1/4">{t.guest}</th>
                        <th className="p-4 w-3/8">
                          <Utensils className="mr-1.5 inline w-3.5 h-3.5" /> {t.food}
                        </th>
                        <th className="p-4 w-3/8">
                          <GlassWater className="mr-1.5 inline w-3.5 h-3.5" /> {t.drink}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="block sm:table-row-group">
                      {Array.from({ length: formData.guests }).map((_, idx) => {
                        const guestIdx = idx + 1;
                        const order = guestOrders[guestIdx] || {
                          foodId: "",
                          drinkId: "",
                        };
                        return (
                          <tr
                            key={guestIdx}
                            className="grid gap-3 p-4 border-b border-neutral-800/60 hover:bg-neutral-900/10 transition-colors sm:table-row sm:p-0"
                          >
                            <td className="sm:p-4 font-bold text-neutral-300">
                              {t.guest} {guestIdx}
                            </td>
                            <td className="sm:p-4">
                              <div className="relative">
                                <select
                                  aria-label={`${t.guest} ${guestIdx}: ${t.food}`}
                                  value={order.foodId}
                                  onChange={(e) =>
                                    handleGuestOrderChange(
                                      guestIdx,
                                      "foodId",
                                      e.target.value,
                                    )
                                  }
                                  className="w-full bg-neutral-950/80 border border-neutral-850 text-neutral-200 rounded px-2.5 py-1.5 outline-none text-xs appearance-none cursor-pointer"
                                >
                                  <option value="">{t.selectFood}</option>
                                  <DishOptions dishes={foodItems} lang={lang} soldOutText={t.soldOut} />
                                </select>
                                <ChevronDown className="absolute right-2 top-2.5 w-3.5 h-3.5 text-neutral-600 pointer-events-none" />
                              </div>
                            </td>
                            <td className="sm:p-4">
                              <div className="relative">
                                <select
                                  aria-label={`${t.guest} ${guestIdx}: ${t.drink}`}
                                  value={order.drinkId}
                                  onChange={(e) =>
                                    handleGuestOrderChange(
                                      guestIdx,
                                      "drinkId",
                                      e.target.value,
                                    )
                                  }
                                  className="w-full bg-neutral-950/80 border border-neutral-850 text-neutral-200 rounded px-2.5 py-1.5 outline-none text-xs appearance-none cursor-pointer"
                                >
                                  <option value="">{t.selectDrink}</option>
                                  <DishOptions dishes={drinkItems} lang={lang} soldOutText={t.soldOut} />
                                </select>
                                <ChevronDown className="absolute right-2 top-2.5 w-3.5 h-3.5 text-neutral-600 pointer-events-none" />
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Pricing Summary Sheet */}
          <AnimatePresence>
            {formData.preorderType !== "none" && totalCost > 0 && (
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="bg-black/50 border border-gold-500/20 rounded-2xl p-6 shadow-xl relative overflow-hidden font-serif"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gold-500/20" />

                {/* Receipt title */}
                <div className="flex items-center justify-between text-neutral-500 uppercase tracking-widest text-[10px] border-b border-neutral-800 pb-3 mb-4 font-sans font-bold">
                  <span className="flex items-center gap-1.5">
                    <Receipt className="w-4 h-4 text-gold-500" /> {t.receipt}
                  </span>
                  <span>MyWay Restaurant</span>
                </div>

                {/* Items list */}
                <div className="space-y-2.5 text-sm font-sans">
                  {formData.preorderType === "same"
                    ? (() => {
                        const match = findDish(formData.preorderedFood);
                        return match ? (
                          <div className="flex justify-between items-baseline gap-4">
                            <span className="text-neutral-350">
                              {nameOf(match)} (x{formData.guests})
                            </span>
                            <div className="border-b border-dotted border-neutral-850 grow h-px" />
                            <span className="text-white font-mono">
                              {formatPrice(match.price * formData.guests, lang)}
                            </span>
                          </div>
                        ) : null;
                      })()
                    : Object.entries(activeGuestOrders).map(([guestKey, order]) => {
                        const food = findDish(order.foodId);
                        const drink = findDish(order.drinkId);
                        if (!food && !drink) return null;

                        return (
                          <div key={guestKey} className="space-y-1">
                            <div className="text-[10px] text-gold-500 font-bold uppercase tracking-wider">
                              {t.guest} {guestKey}
                            </div>
                            {food && (
                              <div className="flex justify-between items-baseline gap-4 pl-3">
                                <span className="text-neutral-300 text-xs">
                                  {nameOf(food)}
                                </span>
                                <div className="border-b border-dotted border-neutral-850 grow h-px" />
                                <span className="text-neutral-400 font-mono text-xs">
                                  {formatPrice(food.price, lang)}
                                </span>
                              </div>
                            )}
                            {drink && (
                              <div className="flex justify-between items-baseline gap-4 pl-3">
                                <span className="text-neutral-300 text-xs">
                                  {nameOf(drink)}
                                </span>
                                <div className="border-b border-dotted border-neutral-850 grow h-px" />
                                <span className="text-neutral-400 font-mono text-xs">
                                  {formatPrice(drink.price, lang)}
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                </div>

                {/* Grand Total */}
                <div className="border-t border-double border-gold-500/30 mt-6 pt-4 flex justify-between items-center">
                  <span className="font-serif italic text-neutral-300 text-base">
                    {t.total}
                  </span>
                  <span className="text-gold-500 text-xl font-bold font-mono tracking-wide">
                    {formatPrice(totalCost, lang)}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Special Requests */}
          <div>
            <label
              htmlFor="specialRequests"
              className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-1.5"
            >
              {t.requests}
            </label>
            <textarea
              id="specialRequests"
              name="specialRequests"
              rows={3}
              value={formData.specialRequests}
              onChange={handleChange}
              className="w-full bg-black/50 border border-neutral-800 focus:border-gold-500/50 text-white rounded-lg px-4 py-2.5 outline-none transition-colors text-sm resize-none"
              placeholder={t.requestsPlaceholder}
            />
          </div>

          {/* Shown beside the button, where the visitor is looking */}
          {errorMessage && (
            <p
              role="alert"
              className="p-4 bg-rose-950/50 border border-rose-500/30 text-rose-300 rounded-xl text-sm text-center"
            >
              {errorText(errorMessage, lang)}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting || !bookingsOpen}
            className="w-full bg-gold-500 hover:bg-gold-600 disabled:bg-neutral-800 disabled:text-neutral-400 disabled:cursor-not-allowed text-black py-3.5 rounded-xl font-bold text-xs tracking-widest uppercase transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer shadow-lg"
          >
            {isSubmitting ? t.sending : t.submit}
          </button>
        </fieldset>
      </form>

      <SuccessDialog
        open={showSuccess}
        onClose={() => setShowSuccess(false)}
        badge={t.badge}
        title={t.received}
        description={
          <>
            {t.thanks}, {sentBooking?.name}. {t.pending}{" "}
            <span className="font-semibold text-white wrap-break-word">{sentBooking?.email}</span>.
          </>
        }
        action={
          <Link
            href={href("/menu")}
            className="flex-1 rounded-xl border border-neutral-700 py-3.5 text-xs font-bold uppercase tracking-widest text-neutral-200 transition-colors hover:border-gold-500 hover:text-gold-400"
          >
            {t.viewMenu}
          </Link>
        }
      >
        {sentBooking && (
          <dl className="divide-y divide-dashed divide-gold-500/20 border-y border-dashed border-gold-500/30 text-left text-sm">
            {[
              [t.dateRow, formatBookingDate(sentBooking.date, lang)],
              [t.timeRow, formatSlot(sentBooking.time, lang)],
              [t.guestsRow, sentBooking.guests],
            ].map(([label, value]) => (
              <div key={label} className="flex items-baseline justify-between gap-4 py-2.5">
                <dt className="text-xs uppercase tracking-widest text-neutral-400">{label}</dt>
                <dd className="text-right font-serif text-base text-white">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </SuccessDialog>
    </div>
  );
}
export default ReservationForm;
