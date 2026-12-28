"use client";

import React from "react";
import { byVisit, isExpected, needsAnswer, slotMinutes } from "@/lib/bookings";
import type { MenuItem } from "@/lib/constants";
import { formatBookingDate, OPENING_HOURS, restaurantNow } from "@/lib/hours";
import type { Reservation } from "@/types";
import { BookingEntry, type BookingActions } from "./BookingEntry";
import { PageTitle } from "./ui";

function NowLine({ minutes }: { minutes: number }) {
  const hour = Math.floor(minutes / 60);
  const time = `${hour % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
  return (
    <li className="flex items-center gap-3 py-2 text-sm font-medium tabular-nums text-gold-400">
      <span>Now, {time}</span>
      <span className="h-0.5 flex-1 bg-gold-500" aria-hidden="true" />
    </li>
  );
}

export function TodayPanel({
  bookings,
  menu,
  now,
  addButton,
  ...actions
}: BookingActions & { bookings: Reservation[]; menu: MenuItem[]; now: Date; addButton: React.ReactNode }) {
  const { date: today, minutes } = restaurantNow(now);
  const isClosed = !OPENING_HOURS[new Date(`${today}T00:00:00Z`).getUTCDay()].open;
  const todays = bookings.filter(({ date }) => date === today).sort(byVisit);
  const expected = todays.filter(isExpected);
  const guests = expected.reduce((sum, booking) => sum + booking.guests, 0);
  // Today's own requests are already in the list below
  const waiting = needsAnswer(bookings, now).filter(({ date }) => date !== today);

  const earlier = todays.filter(({ time }) => slotMinutes(time) <= minutes);
  const later = todays.filter(({ time }) => slotMinutes(time) > minutes);
  const entry = (booking: Reservation, showDate: boolean) => (
    <BookingEntry key={booking.id} booking={booking} menu={menu} now={now} showDate={showDate} {...actions} />
  );

  return (
    <div className="space-y-10">
      <section>
        <PageTitle action={addButton}>{formatBookingDate(today).replace(/ \d{4}$/, "")}</PageTitle>
        <p className="mt-2 text-lg text-dusk">
          {expected.length > 0
            ? `${guests} ${guests === 1 ? "guest" : "guests"} expected at ${expected.length} ${expected.length === 1 ? "table" : "tables"}.`
            : isClosed
              ? "The restaurant is closed today."
              : "No tables booked today yet."}
        </p>
        {todays.length > 0 && (
          <ol className="mt-5 border-t border-rule">
            {earlier.map((booking) => entry(booking, false))}
            <NowLine minutes={minutes} />
            {later.map((booking) => entry(booking, false))}
          </ol>
        )}
      </section>

      {waiting.length > 0 && (
        <section>
          <h2 className="font-serif text-2xl">Other days that need an answer</h2>
          <ol className="mt-4 border-t border-rule">{waiting.map((booking) => entry(booking, true))}</ol>
        </section>
      )}
    </div>
  );
}
