"use client";

import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

function centreOpenTab(element: HTMLElement, behavior: ScrollBehavior) {
  const tab = element.querySelector<HTMLElement>("[aria-current=page]");
  if (!tab) return;
  element.scrollTo({
    left: tab.offsetLeft - (element.clientWidth - tab.offsetWidth) / 2,
    top: tab.offsetTop - (element.clientHeight - tab.offsetHeight) / 2,
    behavior,
  });
}

/**
 * Tabs that scroll sideways on phones and downwards on short computer screens. The scroll bar is hidden:
 * the edges fade where there is more to see, and the open tab glides into view.
 */
export function ScrollTabs({ active, className, children }: { active: string; className?: string; children: React.ReactNode }) {
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = scroller.current;
    if (!element) return;
    const showEdges = () => {
      const { scrollLeft, scrollTop, scrollWidth, scrollHeight, clientWidth, clientHeight } = element;
      const before = scrollLeft > 1 || scrollTop > 1;
      const after = scrollWidth - clientWidth - scrollLeft > 1 || scrollHeight - clientHeight - scrollTop > 1;
      element.style.setProperty("--fade-start", before ? "2rem" : "0px");
      element.style.setProperty("--fade-end", after ? "2rem" : "0px");
    };
    showEdges();
    element.addEventListener("scroll", showEdges, { passive: true });
    const observer = new ResizeObserver(() => {
      centreOpenTab(element, "auto");
      showEdges();
    });
    observer.observe(element);
    return () => {
      element.removeEventListener("scroll", showEdges);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const element = scroller.current;
    if (!element) return;
    const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    centreOpenTab(element, isCalm ? "auto" : "smooth");
  }, [active]);

  return (
    <div
      ref={scroller}
      className={cn(
        "no-scrollbar relative flex overflow-x-auto overscroll-contain",
        "mask-[linear-gradient(to_right,transparent,#000_var(--fade-start,0px),#000_calc(100%-var(--fade-end,0px)),transparent)]",
        "lg:h-full lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto lg:mask-[linear-gradient(to_bottom,transparent,#000_var(--fade-start,0px),#000_calc(100%-var(--fade-end,0px)),transparent)]",
        className,
      )}
    >
      {children}
    </div>
  );
}
