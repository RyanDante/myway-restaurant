"use client";

import React, { startTransition, useEffect, useState } from "react";
import { type MenuItem } from "@/lib/constants";
import { currentTrip } from "@/components/layout/page-trip";
import { MenuControls } from "@/components/menu/MenuControls";
import { CategoryBar } from "@/components/menu/CategoryBar";
import { FilterDrawer } from "@/components/menu/FilterDrawer";
import { MenuList } from "@/components/menu/MenuList";
import { useCopy, useLang } from "@/components/use-lang";
import { CATEGORIES } from "@/lib/categories";
import { MENU_COPY } from "./copy";

/** About a dozen dishes, so nobody scrolls to the end before the rest of the menu follows. */
const FIRST_SECTIONS = 4;
/** By then the dome has lifted. See ServingDome.tsx */
const REST_AFTER_MS = 700;

/** The dishes come with the page, so search engines and slow phones see them without waiting. */
export function MenuBrowser({ menu }: { menu: MenuItem[] }) {
  const t = useCopy(MENU_COPY);
  const currentLang = useLang();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("starters");

  // Building all the dishes at once keeps a slow phone waiting, so when coming from another page the
  // first sections go first. A page opened directly has the whole menu from the start.
  const [isWhole, setIsWhole] = useState(() => !currentTrip());
  useEffect(() => {
    if (isWhole) return;
    const timer = setTimeout(() => startTransition(() => setIsWhole(true)), REST_AFTER_MS);
    return () => clearTimeout(timer);
  }, [isWhole]);

  // Filters state
  /** Null until a visitor sets a limit, so every dish shows at first, whatever it costs. */
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [selectedDietary, setSelectedDietary] = useState<string[]>([]);

  // Intersection Observer for scroll spy functionality
  useEffect(() => {
    if (menu.length === 0) return;

    const observerOptions = {
      root: null,
      rootMargin: "-180px 0px -50% 0px", // Offset for sticky menu header
      threshold: 0,
    };

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const catId = entry.target.id.replace("category-", "");
          setActiveCategory(catId);
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);
    const categoriesList = Object.keys(CATEGORIES);

    categoriesList.forEach((catId) => {
      const element = document.getElementById(`category-${catId}`);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, [menu, isWhole]);

  // Fuzzy matching check
  const fuzzyMatch = (text: string, query: string) => {
    if (!query) return true;
    const cleanText = text.toLowerCase();
    const cleanQuery = query.toLowerCase();

    if (cleanText.includes(cleanQuery)) return true;

    let queryIdx = 0;
    for (let textIdx = 0; textIdx < cleanText.length; textIdx++) {
      if (cleanText[textIdx] === cleanQuery[queryIdx]) {
        queryIdx++;
        if (queryIdx === cleanQuery.length) return true;
      }
    }
    return false;
  };

  // Autocomplete Suggestions
  const suggestions = searchQuery
    ? menu.filter(
        (item) =>
          fuzzyMatch(item.nameEn, searchQuery) ||
          fuzzyMatch(item.nameFr, searchQuery) ||
          fuzzyMatch(item.descriptionEn, searchQuery) ||
          fuzzyMatch(item.descriptionFr, searchQuery),
      )
    : [];

  const handleSuggestionClick = (item: MenuItem) => {
    setSearchQuery(currentLang === "en" ? item.nameEn : item.nameFr);
    setShowSuggestions(false);
  };

  // Filter Menu catalog list
  const filteredMenu = menu.filter((item) => {
    const nameMatch = currentLang === "en" ? item.nameEn : item.nameFr;
    const descMatch =
      currentLang === "en" ? item.descriptionEn : item.descriptionFr;
    const textMatch =
      fuzzyMatch(nameMatch, searchQuery) || fuzzyMatch(descMatch, searchQuery);

    const priceMatch = maxPrice === null || item.price <= maxPrice;

    const dietaryMatch =
      selectedDietary.length === 0 ||
      (item.dietary &&
        selectedDietary.every((tag) => item.dietary?.includes(tag)));

    return textMatch && priceMatch && dietaryMatch;
  });

  const toggleDietaryFilter = (tag: string) => {
    setSelectedDietary((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleCategoryScroll = (catId: string) => {
    const element = document.getElementById(`category-${catId}`);
    if (element) {
      const offset = 160; // Offset spacing for sticky headers
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  const categories = Object.keys(CATEGORIES);

  return (
    <div className="min-h-screen bg-black text-white relative pt-24 pb-16">
      {/* Sticky Header Nav Controls */}
      <div className="sticky top-[72px] z-30 w-full bg-black/95 border-b border-neutral-900 py-4 shadow-2xl">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Title */}
            <h1 className="text-xl font-serif font-black tracking-widest text-white uppercase">
              MyWay <span className="text-gold-500 font-sans font-bold">Menu</span>
            </h1>

            {/* Layout view controls and Search inputs */}
            <MenuControls
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              showSuggestions={showSuggestions}
              setShowSuggestions={setShowSuggestions}
              suggestions={suggestions}
              handleSuggestionClick={handleSuggestionClick}
              viewMode={viewMode}
              setViewMode={setViewMode}
              setFilterOpen={setFilterOpen}
              currentLang={currentLang}
            />
          </div>

          {/* Horizontal food Category scroll Bar */}
          <CategoryBar
            categories={categories}
            categoryLabels={CATEGORIES}
            currentLang={currentLang}
            activeCategory={activeCategory}
            onCategoryClick={handleCategoryScroll}
          />
        </div>
      </div>

      {/* Main List Body */}
      <div className="max-w-7xl mx-auto px-6 mt-12 w-full">
        <MenuList
          filteredMenu={filteredMenu}
          categories={isWhole ? categories : categories.slice(0, FIRST_SECTIONS)}
          categoryLabels={CATEGORIES}
          currentLang={currentLang}
          viewMode={viewMode}
          noItemsText={t.noItems}
        />
      </div>

      {/* Slide-out Filters Drawer Panel */}
      <FilterDrawer
        filterOpen={filterOpen}
        setFilterOpen={setFilterOpen}
        maxPrice={maxPrice}
        highestPrice={Math.max(0, ...menu.map((item) => item.price))}
        setMaxPrice={setMaxPrice}
        selectedDietary={selectedDietary}
        toggleDietaryFilter={toggleDietaryFilter}
        clearAllFilters={() => {
          setMaxPrice(null);
          setSelectedDietary([]);
        }}
      />
    </div>
  );
}
