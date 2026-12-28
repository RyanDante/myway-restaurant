"use client";

import React, { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { lastDayBars, pageName, percentChange, weekBars, type Bar } from "@/lib/visitors";
import { RollingNumber, seconds } from "./RollingNumber";
import { Button } from "./ui";
import type { Visitors } from "./use-visitors";

// Design after "Live visitors chart" from Animorio (https://animorio.com/en/license/), rebuilt for this dashboard.

const TOP_PAGES = 4;
const ROW_HEIGHT = 44;

const views = (count: number) => `${count} ${count === 1 ? "view" : "views"}`;

function ViewsChart({ bars, title }: { bars: Bar[]; title: string }) {
  const row = useRef<HTMLDivElement>(null);
  const lastAt = useRef<number | null>(null);
  const [reading, setReading] = useState<number | null>(null);
  const top = Math.max(1, ...bars.map((bar) => bar.views));
  const average = bars.reduce((total, bar) => total + bar.views, 0) / bars.length;
  const newest = bars.length - 1;
  const shown = bars[Math.min(reading ?? newest, newest)];

  useGSAP(
    () => {
      const columns = gsap.utils.toArray<HTMLElement>("[data-bar]");
      const previous = lastAt.current;
      lastAt.current = bars[newest].at;
      if (previous === null) {
        gsap.from(columns, { scaleY: 0, duration: seconds(0.6), stagger: seconds(0.02), ease: "back.out(1.6)" });
      } else if (previous !== lastAt.current) {
        // A new hour or day: the row slides one place and the newest bar rises
        gsap.fromTo(row.current, { xPercent: 100 / bars.length }, { xPercent: 0, duration: seconds(0.8), ease: "power3.out" });
        gsap.from(columns[newest], { scaleY: 0, duration: seconds(0.9), ease: "back.out(1.6)" });
      }
    },
    { dependencies: [bars[newest].at], scope: row },
  );

  const read = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const column = Math.floor(((event.clientX - box.left) / box.width) * bars.length);
    setReading(Math.max(0, Math.min(newest, column)));
  };
  const readWithKeys = (event: React.KeyboardEvent) => {
    const step = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (!step) return;
    event.preventDefault();
    setReading((current) => Math.max(0, Math.min(newest, (current ?? newest) + step)));
  };

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm">
        <h3 className="text-dusk">{title}</h3>
        <p aria-live={reading === null ? "off" : "polite"} className="tabular-nums">
          <span className="text-dusk">{shown.label}</span> · {views(shown.views)}
        </p>
      </div>
      <div
        role="group"
        tabIndex={0}
        aria-label={`${title}. ${views(bars.reduce((total, bar) => total + bar.views, 0))} in all. Use the left and right arrow keys to read each bar.`}
        onPointerMove={read}
        onPointerDown={read}
        onPointerLeave={() => setReading(null)}
        onKeyDown={readWithKeys}
        onBlur={() => setReading(null)}
        className="relative mt-3 h-32 touch-pan-y overflow-hidden border-b border-dusk/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400"
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 border-t border-dashed border-rule"
          style={{ bottom: `${(average / top) * 90}%` }}
        />
        <div ref={row} aria-hidden="true" className="absolute inset-0 flex items-end">
          {bars.map((bar, index) => (
            <div key={bar.at} className="flex h-full flex-1 items-end justify-center px-px sm:px-0.5">
              <div
                data-bar
                className={cn(
                  "min-h-0.5 w-full max-w-10 origin-bottom rounded-t transition-[height,background-color] duration-500 motion-reduce:transition-none",
                  index === newest ? "bg-gold-400 shadow-[0_0_16px_var(--gold-500)]" : "bg-gold-700",
                  index === reading && "bg-linen",
                )}
                style={{ height: `${(bar.views / top) * 90}%` }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TopPages({ pages, live }: { pages: { path: string; views: number }[]; live: Record<string, number> }) {
  const list = useRef<HTMLUListElement>(null);
  const placed = useRef(new Map<string, number>());
  const most = Math.max(1, pages[0]?.views ?? 1);
  const order = pages.map(({ path }) => path).join(" ");

  useGSAP(
    () => {
      const before = placed.current;
      placed.current = new Map();
      gsap.utils.toArray<HTMLElement>("[data-page]").forEach((item) => {
        const path = item.dataset.page!;
        const rank = Number(item.dataset.rank);
        const oldRank = before.get(path);
        placed.current.set(path, rank);
        if (oldRank === undefined) {
          gsap.set(item, { y: rank * ROW_HEIGHT });
          gsap.from(item, { autoAlpha: 0, duration: seconds(0.5), delay: seconds(rank * 0.08) });
          return;
        }
        // The page that climbs passes over the other
        gsap.set(item, { zIndex: rank < oldRank ? 1 : 0 });
        gsap.to(item, { y: rank * ROW_HEIGHT, duration: seconds(0.8), ease: "back.out(1.4)" });
      });
    },
    { dependencies: [order], scope: list },
  );

  return (
    <div>
      <div className="flex justify-between text-sm text-dusk">
        <h3>Top pages</h3>
        <span>Views in 7 days</span>
      </div>
      <ul ref={list} className="relative mt-2" style={{ height: pages.length * ROW_HEIGHT }}>
        {pages.map(({ path, views: total }, rank) => (
          <li
            key={path}
            data-page={path}
            data-rank={rank}
            className="absolute inset-x-0 top-0 flex h-11 flex-col justify-center gap-1.5 bg-table text-sm"
          >
            <span className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 truncate">
                {pageName(path)}
                {live[path] > 0 && <span className="ml-2 text-herb">{live[path]} here now</span>}
              </span>
              <span>
                <RollingNumber value={total} />
              </span>
            </span>
            <span aria-hidden="true" className="h-0.5 rounded bg-rule">
              <span
                className="block h-full rounded bg-gold-500 transition-[width] duration-700 motion-reduce:transition-none"
                style={{ width: `${(total / most) * 100}%` }}
              />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A thin light on the card's edge that walks slowly round it, or follows the pointer. */
function EdgeLight() {
  const light = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const element = light.current;
    const card = element?.parentElement;
    if (!element || !card || !seconds(1)) return;

    const walk = gsap
      .timeline({ repeat: -1, defaults: { duration: 5, ease: "none" } })
      .to(element, { "--mx": "100%", "--my": "0%" })
      .to(element, { "--mx": "100%", "--my": "100%" })
      .to(element, { "--mx": "0%", "--my": "100%" })
      .to(element, { "--mx": "0%", "--my": "0%" });
    const follow = (event: PointerEvent) => {
      walk.pause();
      const box = card.getBoundingClientRect();
      element.style.setProperty("--mx", `${((event.clientX - box.left) / box.width) * 100}%`);
      element.style.setProperty("--my", `${((event.clientY - box.top) / box.height) * 100}%`);
    };
    const leave = () => void walk.resume();
    card.addEventListener("pointermove", follow);
    card.addEventListener("pointerleave", leave);
    return () => {
      card.removeEventListener("pointermove", follow);
      card.removeEventListener("pointerleave", leave);
    };
  });

  return (
    <div
      ref={light}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-2xl p-px"
      style={
        {
          "--mx": "0%",
          "--my": "0%",
          background: "radial-gradient(16rem circle at var(--mx) var(--my), var(--gold-400), transparent 70%)",
          mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
        } as React.CSSProperties
      }
    />
  );
}

const RANGES = [
  { key: "day", label: "24 hours", title: "Page views each hour" },
  { key: "week", label: "7 days", title: "Page views each day" },
] as const;

export function VisitorsCard({ visitors: { data, error, reload } }: { visitors: Visitors }) {
  const [range, setRange] = useState<(typeof RANGES)[number]["key"]>("week");

  const live = data?.live ?? null;
  const traffic = data?.traffic ?? null;
  const total = traffic?.hours.reduce((sum, hour) => sum + hour.views, 0) ?? 0;
  const change = traffic && percentChange(total, traffic.previousTotal);
  const bars = traffic ? (range === "day" ? lastDayBars(traffic.hours) : weekBars(traffic.hours)) : [];
  const { title } = RANGES.find(({ key }) => key === range)!;

  return (
    <section aria-labelledby="visitors-title" className="relative rounded-2xl border border-rule bg-table p-5 sm:p-7">
      <EdgeLight />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="visitors-title" className="flex items-center gap-2.5 font-serif text-2xl">
          <span
            aria-hidden="true"
            className={cn("h-2 w-2 rounded-full", live && !error ? "bg-herb motion-safe:animate-pulse" : "bg-dusk/50")}
          />
          Website visitors
        </h2>
        {traffic && (
          <div role="group" aria-label="Period shown" className="flex rounded-lg border border-rule">
            {RANGES.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                aria-pressed={range === key}
                onClick={() => setRange(key)}
                className={cn(
                  "min-h-11 cursor-pointer rounded-lg px-4 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-gold-400",
                  range === key ? "bg-bronze-950 text-gold-400" : "text-dusk hover:text-linen",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 text-sm text-wine">
          {error} {data && "These figures may be out of date."}
          <Button onClick={reload}>Try again</Button>
        </div>
      )}
      {!data && !error && (
        <p role="status" className="py-12 text-center text-dusk">
          Loading visitors...
        </p>
      )}

      {data && (
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <div className="space-y-8">
            <div className="flex flex-wrap gap-x-10 gap-y-5">
              <div>
                <p className="text-5xl font-semibold">{live ? <RollingNumber value={live.total} /> : "–"}</p>
                <p className="mt-2 text-sm text-dusk">
                  {live ? "on the website right now" : "The live count could not be read"}
                </p>
              </div>
              {traffic && (
                <div>
                  <p className="flex items-center gap-3 text-5xl font-semibold">
                    <RollingNumber value={total} />
                    {change !== null && (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-sm font-medium",
                          change >= 0 ? "border-herb/50 text-herb" : "border-wine/60 text-wine",
                        )}
                      >
                        {change >= 0 ? (
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span className="sr-only">{change >= 0 ? "Up" : "Down"}</span>
                        {Math.abs(change)}%<span className="sr-only"> on the week before</span>
                      </span>
                    )}
                  </p>
                  <p className="mt-2 text-sm text-dusk">
                    page views in 7 days{change !== null && `, ${traffic.previousTotal} the week before`}
                  </p>
                </div>
              )}
            </div>
            {/* A new chart for each period, so its bars grow in */}
            {bars.length > 0 && <ViewsChart key={range} bars={bars} title={title} />}
          </div>

          {traffic && traffic.pages.length > 0 && (
            <TopPages pages={traffic.pages.slice(0, TOP_PAGES)} live={live?.pages ?? {}} />
          )}
          {data.trafficProblem && (
            <p className="self-center text-sm text-dusk">
              {data.trafficProblem === "not-connected"
                ? "Page views are not connected yet. Add VERCEL_ANALYTICS_TOKEN to the website's settings on Vercel, then redeploy."
                : "Vercel's page views could not be loaded. This tries again by itself."}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
