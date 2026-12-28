"use client";

import React from "react";
import { bookingFigures, FIGURE_WEEKS } from "@/lib/bookings";
import { OPENING_HOURS } from "@/lib/hours";
import type { Reservation } from "@/types";
import { PageTitle } from "./ui";

const count = (value: number, one: string) => `${value} ${value === 1 ? one : `${one}s`}`;
const shortDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

export function FiguresPanel({ bookings, now }: { bookings: Reservation[]; now: Date }) {
  const figures = bookingFigures(bookings, now);
  const topWeek = Math.max(1, ...figures.weeks.map((week) => week.bookings));
  const topDay = Math.max(1, ...figures.days.map((day) => day.bookings));

  const totals: [string, string][] = [
    ["Tables kept or still expected", String(figures.expected)],
    ["Guests at those tables", String(figures.guests)],
    ["Cancelled or declined", String(figures.cancelled)],
    ["No-shows", String(figures.noShows)],
    ["Bookings with a pre-order", String(figures.withPreorder)],
  ];

  return (
    <div>
      <PageTitle>Figures</PageTitle>
      <p className="mt-2 max-w-prose text-dusk">
        Counted from your saved bookings, by the day of the visit, for the {FIGURE_WEEKS} weeks since{" "}
        {shortDate(figures.firstDay)}. This week includes the days still to come.
      </p>

      {figures.total === 0 ? (
        <p className="py-16 text-center text-dusk">No bookings in these weeks yet. The figures fill in as bookings arrive.</p>
      ) : (
        <div className="mt-8 grid gap-12 lg:grid-cols-2">
          <section>
            <h2 className="font-serif text-2xl">Tables booked each week</h2>
            <ol className="mt-6 flex h-56 items-stretch gap-0.5 sm:gap-2">
              {figures.weeks.map((week) => (
                <li
                  key={week.start}
                  tabIndex={0}
                  className="group relative flex min-w-0 flex-1 flex-col focus-visible:outline-2 focus-visible:outline-gold-400"
                >
                  <span className="sr-only">
                    Week of {shortDate(week.start)}: {count(week.bookings, "table")}, {count(week.guests, "guest")}
                  </span>
                  <div aria-hidden="true" className="flex flex-1 flex-col items-center justify-end border-b border-dusk/50">
                    <span className="mb-1 text-sm tabular-nums">{week.bookings || ""}</span>
                    <div
                      className="w-full max-w-9 rounded-t bg-gold-500 group-hover:bg-gold-400"
                      style={{ height: `${(week.bookings / topWeek) * 80}%` }}
                    />
                  </div>
                  <span aria-hidden="true" className="mt-2 text-center text-xs leading-tight text-dusk">
                    {shortDate(week.start)}
                  </span>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-0 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-lg border border-rule bg-table px-3 py-1.5 text-xs group-hover:block group-focus:block"
                  >
                    {count(week.guests, "guest")}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h2 className="font-serif text-2xl">Busiest days</h2>
            <ol className="mt-6 space-y-3">
              {figures.days.map(({ day, bookings: total }) => (
                <li key={day} className="grid grid-cols-[6rem_1fr] items-center gap-3 text-sm">
                  <span>{OPENING_HOURS[day].day}</span>
                  <span className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-5 rounded-r bg-gold-500"
                      style={{ width: `${(total / topDay) * 85}%` }}
                    />
                    <span className="tabular-nums">
                      {total}
                      <span className="sr-only"> tables</span>
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section className="lg:col-span-2">
            <h2 className="font-serif text-2xl">Totals</h2>
            <dl className="mt-4 max-w-xl border-t border-rule">
              {totals.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 border-b border-rule py-3">
                  <dt>{label}</dt>
                  <dd className="tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      )}
    </div>
  );
}
