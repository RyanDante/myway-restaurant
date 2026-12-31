"use client";

import { useEffect, type RefObject } from "react";

const STAGGER_MS = 130;

/**
 * Elements marked `data-reveal` inside `container` arrive as the visitor scrolls to them, one after
 * another. How they arrive is in globals.css. What is on screen when the page opens stays put, and
 * without JavaScript everything simply shows.
 */
export function useReveal(container: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const items = container.current?.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!items || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let order = 0;
        for (const { target, isIntersecting } of entries) {
          const item = target as HTMLElement;
          if (!isIntersecting) {
            item.dataset.revealed = "waiting";
            continue;
          }
          observer.unobserve(item);
          if (item.dataset.revealed !== "waiting") continue;
          item.style.setProperty("--reveal-delay", `${order++ * STAGGER_MS}ms`);
          item.dataset.revealed = "shown";
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [container]);
}
