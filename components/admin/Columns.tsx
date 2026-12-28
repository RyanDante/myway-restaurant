"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";
import { seconds } from "./RollingNumber";

export interface Column {
  key: string | number;
  label: string;
  value: number;
  /** Read out instead of the label and value, and shown on hover. */
  description: string;
  tone?: "strong" | "quiet";
  /** Shown in place of a bar, such as "Closed". */
  note?: string;
  onOpen?: () => void;
}

/** A small bar chart with each value written above its bar. Bars with onOpen are buttons. */
export function Columns({ columns, className }: { columns: Column[]; className?: string }) {
  const list = useRef<HTMLOListElement>(null);
  const top = Math.max(1, ...columns.map(({ value }) => value));

  useGSAP(
    () => {
      gsap.from("[data-column]", { scaleY: 0, duration: seconds(0.6), stagger: seconds(0.03), ease: "back.out(1.6)" });
    },
    { scope: list },
  );

  return (
    <ol ref={list} className={cn("flex h-40 items-stretch gap-0.5 sm:gap-1.5", className)}>
      {columns.map(({ key, label, value, description, tone = "strong", note, onOpen }) => {
        const content = (
          <>
            <span className="sr-only">{description}</span>
            <span
              aria-hidden="true"
              className="flex flex-1 flex-col items-center justify-end self-stretch border-b border-dusk/50"
            >
              <span className={cn("mb-1 tabular-nums", note ? "text-xs text-dusk" : "text-sm")}>{note ?? (value || "")}</span>
              <span
                data-column
                className={cn(
                  "w-full max-w-9 origin-bottom rounded-t transition-[height,background-color] duration-500 motion-reduce:transition-none",
                  tone === "strong" ? "bg-gold-500" : "bg-gold-700",
                  onOpen && "group-hover:bg-gold-400",
                )}
                style={{ height: `${(value / top) * 78}%` }}
              />
            </span>
            <span aria-hidden="true" className="mt-2 h-4 whitespace-nowrap text-center text-xs text-dusk">
              {label}
            </span>
          </>
        );
        return (
          <li key={key} title={description} className="flex min-w-0 flex-1">
            {onOpen ? (
              <button
                type="button"
                onClick={onOpen}
                className="group flex min-w-0 flex-1 cursor-pointer flex-col items-center rounded focus-visible:outline-2 focus-visible:outline-gold-400"
              >
                {content}
              </button>
            ) : (
              <div className="flex min-w-0 flex-1 flex-col items-center">{content}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
