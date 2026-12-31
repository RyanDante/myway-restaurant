"use client";

import React, { useEffect, useRef } from "react";
import {
  Utensils,
  Pizza,
  Flame,
  Coffee,
  Wine,
  UtensilsCrossed,
  Leaf,
} from "lucide-react";
import { useLang } from "@/components/use-lang";

const categories = [
  { en: "BURGER", fr: "BURGER", icon: Utensils },
  { en: "PIZZA", fr: "PIZZA", icon: Pizza },
  { en: "GRILL", fr: "GRILLADES", icon: Flame },
  { en: "CAFE", fr: "CAFÉ", icon: Coffee },
  { en: "WINES", fr: "VINS", icon: Wine },
  { en: "PASTA", fr: "PÂTES", icon: UtensilsCrossed },
  { en: "SALAD", fr: "SALADES", icon: Leaf },
];

/** Repeats of the list, so it stays full on wide screens while looping. */
const COPIES = 4;
const PIXELS_PER_SECOND = 30;
const REST_AFTER_SWIPE_MS = 1500;

/** Drifts sideways by itself. Visitors can also swipe or scroll it, which pauses the drift for a moment. */
export function CategoryBar() {
  const lang = useLang();
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = scroller.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let position = element.scrollLeft;
    let previousTime = performance.now();
    let restUntil = 0;
    let isHovered = false;
    let frame = 0;
    /** Measuring makes the browser lay the page out again, so only when the size can have changed. */
    let loopWidth = 0;

    const drift = (time: number) => {
      const elapsed = Math.min(time - previousTime, 100);
      previousTime = time;
      // Moved by something other than this loop, so the visitor is scrolling
      if (Math.abs(element.scrollLeft - position) > 2) {
        position = element.scrollLeft;
        restUntil = time + REST_AFTER_SWIPE_MS;
      }
      if (!isHovered && time > restUntil && loopWidth > 0) {
        position = (position + (PIXELS_PER_SECOND * elapsed) / 1000) % loopWidth;
        element.scrollLeft = position;
      }
      frame = requestAnimationFrame(drift);
    };
    const enter = (event: PointerEvent) => {
      if (event.pointerType === "mouse") isHovered = true;
    };
    const leave = () => {
      isHovered = false;
    };
    const rest = () => {
      restUntil = performance.now() + REST_AFTER_SWIPE_MS;
    };

    // Still while nobody can see it
    const onScreen = new IntersectionObserver(([{ isIntersecting }]) => {
      cancelAnimationFrame(frame);
      if (!isIntersecting) return;
      previousTime = performance.now();
      frame = requestAnimationFrame(drift);
    });
    const resized = new ResizeObserver(() => {
      loopWidth = element.scrollWidth / COPIES;
    });

    onScreen.observe(element);
    // The first copy grows and shrinks with the words, which differ by language
    resized.observe(element.firstElementChild!);
    element.addEventListener("pointerenter", enter);
    element.addEventListener("pointerleave", leave);
    element.addEventListener("touchstart", rest, { passive: true });
    element.addEventListener("touchmove", rest, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      onScreen.disconnect();
      resized.disconnect();
      element.removeEventListener("pointerenter", enter);
      element.removeEventListener("pointerleave", leave);
      element.removeEventListener("touchstart", rest);
      element.removeEventListener("touchmove", rest);
    };
  }, []);

  return (
    <div
      ref={scroller}
      className="no-scrollbar flex w-full select-none overflow-x-auto overscroll-x-contain border-y border-neutral-800 bg-neutral-950/50 py-5 sm:py-6"
    >
      {Array.from({ length: COPIES }, (_, copy) => (
        <div key={copy} aria-hidden={copy > 0} className="flex shrink-0 items-center gap-10 pr-10 sm:gap-16 sm:pr-16">
          {categories.map(({ icon: Icon, ...name }) => (
            <div key={name.en} className="flex shrink-0 items-center gap-2">
              <Icon className="w-4 h-4 text-neutral-400" />
              <span className="text-sm font-bold uppercase tracking-widest text-neutral-400 italic">{name[lang]}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
