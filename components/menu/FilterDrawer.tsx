"use client";

import React, { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { SlidersHorizontal, X, Check } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import "@/lib/i18n";

interface FilterDrawerProps {
  filterOpen: boolean;
  setFilterOpen: (open: boolean) => void;
  /** Null means no limit. */
  maxPrice: number | null;
  setMaxPrice: (price: number | null) => void;
  /** The most expensive dish, which sets how far the slider goes. */
  highestPrice: number;
  selectedDietary: string[];
  toggleDietaryFilter: (tag: string) => void;
  clearAllFilters: () => void;
}

const MIN_PRICE = 1000;
const PRICE_STEP = 500;

export function FilterDrawer({
  filterOpen,
  setFilterOpen,
  maxPrice,
  setMaxPrice,
  highestPrice,
  selectedDietary,
  toggleDietaryFilter,
  clearAllFilters,
}: FilterDrawerProps) {
  const { t } = useTranslation();
  const sliderMax = Math.max(MIN_PRICE + PRICE_STEP, Math.ceil(highestPrice / PRICE_STEP) * PRICE_STEP);
  const shownPrice = maxPrice ?? sliderMax;
  const closeButton = useRef<HTMLButtonElement>(null);

  // While open, the page behind stays still, Escape closes, and focus returns to where it was
  useEffect(() => {
    if (!filterOpen) return;
    const opener = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus({ preventScroll: true });
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFilterOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
      opener?.focus({ preventScroll: true });
    };
  }, [filterOpen, setFilterOpen]);

  return (
    // Above the site header and the WhatsApp button, which would cover its buttons
    <div
      inert={!filterOpen}
      className={`fixed inset-0 z-60 overflow-hidden transition-opacity duration-500 ${
        filterOpen
          ? "opacity-100 pointer-events-auto"
          : "opacity-0 pointer-events-none"
      }`}
    >
      {/* Dim background overlay */}
      <div
        onClick={() => setFilterOpen(false)}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />

      {/* Panel Drawer container */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("menu.filterTitle")}
        className={`absolute top-0 right-0 h-dvh w-full max-w-sm bg-neutral-950 border-l border-neutral-900 shadow-2xl transition-transform duration-500 flex flex-col ${
          filterOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="mx-5 flex shrink-0 items-center justify-between border-b border-neutral-900 py-4 sm:mx-8 sm:pt-8">
          <h3 className="text-lg font-bold tracking-wider uppercase text-white flex items-center gap-2.5">
            <SlidersHorizontal className="w-5 h-5 text-gold-500" />
            {t("menu.filterTitle")}
          </h3>
          <button
            ref={closeButton}
            onClick={() => setFilterOpen(false)}
            aria-label={t("menu.close")}
            className="-mr-3 text-neutral-500 hover:text-white p-3 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Everything between the title and the reset button scrolls. The fade shows there is more. */}
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-8 pt-6 mask-[linear-gradient(to_bottom,#000_calc(100%-2rem),transparent)] sm:px-8">
          {/* Slider Price range */}
          <div className="mb-8 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
              {t("menu.priceRange")}
            </h4>
            <div className="flex justify-between text-xs font-mono text-gold-500 font-semibold">
              <span>{formatPrice(MIN_PRICE)}</span>
              <span>{formatPrice(shownPrice)}</span>
            </div>
            <input
              type="range"
              aria-label={t("menu.priceRange")}
              min={MIN_PRICE}
              max={sliderMax}
              step={PRICE_STEP}
              value={shownPrice}
              onChange={(e) => {
                const price = Number(e.target.value);
                setMaxPrice(price >= sliderMax ? null : price);
              }}
              className="w-full h-1 bg-neutral-900 rounded-lg appearance-none cursor-pointer accent-gold-500"
            />
          </div>

          {/* Tag Selection list */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
              {t("menu.dietaryLabel")}
            </h4>
            <div className="flex flex-col gap-2.5">
              {[
                { tag: "Vegetarian", label: t("menu.vegetarian") },
                { tag: "Vegan", label: t("menu.vegan") },
                { tag: "Gluten-Free", label: t("menu.glutenFree") },
                { tag: "Seafood", label: t("menu.seafood") },
                {
                  tag: "Cameroonian Classic",
                  label: t("menu.cameroonianClassics"),
                },
              ].map((item) => {
                const isChecked = selectedDietary.includes(item.tag);
                return (
                  <button
                    key={item.tag}
                    onClick={() => toggleDietaryFilter(item.tag)}
                    className={`flex items-center justify-between px-4 py-3 rounded-lg border text-xs font-semibold transition-all duration-300 text-left cursor-pointer ${
                      isChecked
                        ? "bg-gold-500/10 border-gold-500/40 text-gold-500"
                        : "bg-neutral-950 border-neutral-900 text-neutral-400 hover:border-neutral-850 hover:text-white"
                    }`}
                  >
                    <span>{item.label}</span>
                    <div
                      className={`w-4.5 h-4.5 rounded border flex items-center justify-center transition-colors ${
                        isChecked
                          ? "bg-gold-500 border-gold-500 text-black"
                          : "border-neutral-800 bg-black/40"
                      }`}
                    >
                      {isChecked && <Check className="w-3 h-3 stroke-3" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Reset buttons */}
        <div className="mx-5 shrink-0 border-t border-neutral-900 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 sm:mx-8 sm:pb-8">
          <button
            onClick={clearAllFilters}
            className="w-full py-3 bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white font-bold uppercase tracking-widest text-xs rounded-lg transition-colors cursor-pointer"
          >
            {t("menu.clearFilters")}
          </button>
        </div>
      </div>
    </div>
  );
}
export default FilterDrawer;
