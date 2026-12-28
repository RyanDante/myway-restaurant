"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

/** Zero when the device asks for less movement, so changes happen at once. */
export const seconds = (value: number) =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : value;

function Digit({ digit, delay }: { digit: number; delay: number }) {
  const strip = useRef<HTMLSpanElement>(null);
  useGSAP(() => {
    gsap.to(strip.current, {
      yPercent: -10 * digit,
      duration: seconds(0.7),
      delay: seconds(delay),
      ease: "back.out(1.6)",
      overwrite: true,
    });
  }, [digit]);

  return (
    <span className="inline-block h-[1em] overflow-hidden leading-none">
      <span ref={strip} className="block">
        {Array.from({ length: 10 }, (_, value) => (
          <span key={value} className="block h-[1em]">
            {value}
          </span>
        ))}
      </span>
    </span>
  );
}

export function RollingNumber({ value }: { value: number }) {
  const digits = [...String(value)];
  return (
    <span className="inline-flex tabular-nums">
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="inline-flex">
        {digits.map((digit, index) => {
          const fromRight = digits.length - index;
          // Keyed from the right, so the units stay the units when the number gets longer
          return <Digit key={fromRight} digit={Number(digit)} delay={(fromRight - 1) * 0.05} />;
        })}
      </span>
    </span>
  );
}
