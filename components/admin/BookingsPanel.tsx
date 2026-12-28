"use client";

import React, { useState } from "react";
import { DEFAULT_FILTER, filterBookings, type BookingFilter } from "@/lib/bookings";
import type { MenuItem } from "@/lib/constants";
import type { Reservation } from "@/types";
import { BookingEntry, type BookingActions } from "./BookingEntry";
import { Button, Field, PageTitle } from "./ui";

const PAGE_SIZE = 10;

export function BookingsPanel({
  bookings,
  menu,
  now,
  addButton,
  startWith,
  ...actions
}: BookingActions & {
  bookings: Reservation[];
  menu: MenuItem[];
  now: Date;
  addButton: React.ReactNode;
  /** Filters set by the link that opened this tab. */
  startWith?: Partial<BookingFilter>;
}) {
  const [filter, setFilter] = useState<BookingFilter>({ ...DEFAULT_FILTER, ...startWith });
  const [page, setPage] = useState(1);

  const change = (next: Partial<BookingFilter>) => {
    setFilter((previous) => ({ ...previous, ...next }));
    setPage(1);
  };

  const found = filterBookings(bookings, filter, now);
  const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  // The list can get shorter while someone is on the last page
  const current = Math.min(page, pages);
  const first = (current - 1) * PAGE_SIZE;
  const shown = found.slice(first, first + PAGE_SIZE);

  const goTo = (next: number) => {
    setPage(next);
    window.scrollTo({ top: 0 });
  };

  return (
    <div>
      <PageTitle action={addButton}>Bookings</PageTitle>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="col-span-2 lg:col-span-1">
          <Field label="Search">
            {(props) => (
              <input
                {...props}
                type="search"
                value={filter.search}
                onChange={(event) => change({ search: event.target.value })}
                placeholder="Name, phone or email"
              />
            )}
          </Field>
        </div>
        <Field label="Visit">
          {(props) => (
            <select
              {...props}
              value={filter.when}
              onChange={(event) => change({ when: event.target.value as BookingFilter["when"] })}
            >
              <option value="upcoming">Today onwards</option>
              <option value="past">Past</option>
              <option value="all">Any day</option>
              <option value="date">One day</option>
            </select>
          )}
        </Field>
        <Field label="Status">
          {(props) => (
            <select
              {...props}
              value={filter.status}
              onChange={(event) => change({ status: event.target.value as BookingFilter["status"] })}
            >
              <option value="all">Any status</option>
              <option value="pending">Needs an answer</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
              <option value="no_show">No-show</option>
            </select>
          )}
        </Field>
        <div className="col-span-2 lg:col-span-1">
          <Field label="Order">
            {(props) => (
              <select
                {...props}
                value={filter.sort}
                onChange={(event) => change({ sort: event.target.value as BookingFilter["sort"] })}
              >
                <option value="visit">By visit time</option>
                <option value="received">Newest booking first</option>
              </select>
            )}
          </Field>
        </div>
        {filter.when === "date" && (
          <div className="col-span-2 lg:col-span-1">
            <Field label="Day">
              {(props) => (
                <input {...props} type="date" value={filter.date} onChange={(event) => change({ date: event.target.value })} />
              )}
            </Field>
          </div>
        )}
      </div>

      {found.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-dusk">
            {bookings.length === 0 ? "No bookings yet. New ones appear here by themselves." : "No bookings match these filters."}
          </p>
          {bookings.length > 0 && (
            <Button className="mt-4" onClick={() => change(DEFAULT_FILTER)}>
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <>
          <p role="status" className="mt-6 text-sm text-dusk">
            Showing {first + 1} to {first + shown.length} of {found.length}
          </p>
          <ol className="mt-3 border-t border-rule">
            {shown.map((booking) => (
              <BookingEntry key={booking.id} booking={booking} menu={menu} now={now} showDate {...actions} />
            ))}
          </ol>
        </>
      )}

      {pages > 1 && (
        <nav aria-label="Pages of bookings" className="mt-6 flex items-center justify-between gap-3">
          <Button disabled={current === 1} onClick={() => goTo(current - 1)}>
            Previous
          </Button>
          <span className="text-sm tabular-nums text-dusk">
            Page {current} of {pages}
          </span>
          <Button disabled={current === pages} onClick={() => goTo(current + 1)}>
            Next
          </Button>
        </nav>
      )}
    </div>
  );
}
