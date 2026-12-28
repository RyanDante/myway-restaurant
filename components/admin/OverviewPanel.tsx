"use client";

import React from "react";
import { ArrowRight, CalendarOff, Check, ChefHat, CircleAlert, Inbox, Mail } from "lucide-react";
import { needsAnswer, type BookingFilter } from "@/lib/bookings";
import type { MenuItem } from "@/lib/constants";
import { formatBookingDate, OPENING_HOURS } from "@/lib/hours";
import { greeting, openStatus, overview, timeUntil } from "@/lib/overview";
import { cn } from "@/lib/utils";
import { percentChange } from "@/lib/visitors";
import type { Reservation } from "@/types";
import { Columns } from "./Columns";
import { RollingNumber } from "./RollingNumber";
import { buttonClass, PageTitle } from "./ui";
import { useChores, type Chores } from "./use-chores";
import type { Visitors } from "./use-visitors";

export type OverviewTarget = "today" | "bookings" | "menu" | "messages" | "analytics" | "settings";
type Open = (tab: OverviewTarget, filter?: Partial<BookingFilter>) => void;

const count = (value: number, one: string, many = `${one}s`) => `${value} ${value === 1 ? one : many}`;
const dayName = (date: string) => OPENING_HOURS[new Date(`${date}T00:00:00Z`).getUTCDay()].day;
const shortDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

function Heading({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-3">
      <h2 className="font-serif text-2xl">{children}</h2>
      {action}
    </div>
  );
}

function More({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={buttonClass("quiet", "-mr-4 shrink-0")}>
      {children}
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

function ToDo({
  bookings,
  menu,
  now,
  chores,
  open,
}: {
  bookings: Reservation[];
  menu: MenuItem[];
  now: Date;
  chores: Chores;
  open: Open;
}) {
  const waiting = needsAnswer(bookings, now);
  const soldOut = menu.filter((item) => item.soldOut);
  const { newMessages, bookingsOpen } = chores;
  const jobs: { key: string; icon: typeof Mail; title: string; detail: string; onClick: () => void }[] = [];

  if (waiting.length > 0)
    jobs.push({
      key: "bookings",
      icon: Inbox,
      title: `${count(waiting.length, "booking")} ${waiting.length === 1 ? "needs" : "need"} an answer`,
      detail: `Soonest: ${waiting[0].name}, ${dayName(waiting[0].date)} at ${waiting[0].time}`,
      onClick: () => open("bookings", { status: "pending" }),
    });
  if (Array.isArray(newMessages) && newMessages.length > 0)
    jobs.push({
      key: "messages",
      icon: Mail,
      title: count(newMessages.length, "new message"),
      detail: `From ${newMessages[0].name}${newMessages.length > 1 ? " and others" : ""}`,
      onClick: () => open("messages"),
    });
  if (bookingsOpen === false)
    jobs.push({
      key: "closed",
      icon: CalendarOff,
      title: "Online bookings are switched off",
      detail: "Visitors are asked to call instead",
      onClick: () => open("settings"),
    });
  if (soldOut.length > 0)
    jobs.push({
      key: "menu",
      icon: ChefHat,
      title: `${count(soldOut.length, "dish", "dishes")} marked sold out`,
      detail: `Back in stock? ${soldOut.slice(0, 2).map((item) => item.nameEn).join(", ")}${soldOut.length > 2 ? " and more" : ""}`,
      onClick: () => open("menu"),
    });

  const unchecked = [newMessages === "failed" && "messages", bookingsOpen === "failed" && "settings"].filter(Boolean);
  const isChecking = newMessages === null || bookingsOpen === null;

  return (
    <section>
      <Heading>To do</Heading>
      {jobs.length > 0 && (
        <ul className="mt-2 border-t border-rule">
          {jobs.map(({ key, icon: Icon, title, detail, onClick }) => (
            <li key={key} className="border-b border-rule">
              <button
                type="button"
                onClick={onClick}
                className="group flex min-h-16 w-full cursor-pointer items-center gap-3 py-3 text-left focus-visible:outline-2 focus-visible:outline-gold-400"
              >
                <Icon className="h-5 w-5 shrink-0 text-gold-400" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block">{title}</span>
                  <span className="line-clamp-2 text-sm text-dusk">{detail}</span>
                </span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-dusk transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
      {jobs.length === 0 && !isChecking && unchecked.length === 0 && (
        <p className="mt-3 flex items-center gap-3 text-herb">
          <Check className="h-5 w-5" aria-hidden="true" />
          All done. Nothing needs you right now.
        </p>
      )}
      {jobs.length === 0 && isChecking && <p className="mt-3 text-dusk">Checking...</p>}
      {unchecked.length > 0 && (
        <p className="mt-3 flex items-center gap-2 text-sm text-wine">
          <CircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
          Could not check your {unchecked.join(" and ")}. This tries again by itself.
        </p>
      )}
    </section>
  );
}

function Goal({ title, value, target, children }: { title: string; value: number; target: number; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-sm text-dusk">{title}</h3>
      <p className="mt-1 text-lg">{children}</p>
      <div aria-hidden="true" className="mt-3 h-2 overflow-hidden rounded-full bg-rule">
        <div
          className="h-full rounded-full bg-gold-500 transition-[width] duration-1000 motion-reduce:transition-none"
          style={{ width: `${Math.min(100, (value / Math.max(1, target)) * 100)}%` }}
        />
      </div>
      <p className="mt-1.5 flex justify-between text-sm tabular-nums text-dusk">
        <span>{count(value, "guest")}</span>
        <span>{target}</span>
      </p>
    </div>
  );
}

function Figure({ value, label, note }: { value: number | null; label: string; note?: string }) {
  return (
    <div>
      <p className="text-4xl font-semibold">{value === null ? "–" : <RollingNumber value={value} />}</p>
      <p className="mt-2 text-sm">{label}</p>
      {note && <p className="text-sm text-dusk">{note}</p>}
    </div>
  );
}

/** The first screen: today, what needs doing, the week ahead, and how the restaurant is getting on. */
export function OverviewPanel({
  bookings,
  menu,
  now,
  visitors,
  addButton,
  open,
}: {
  bookings: Reservation[];
  menu: MenuItem[];
  now: Date;
  visitors: Visitors;
  addButton: React.ReactNode;
  open: Open;
}) {
  const chores = useChores();
  const { today, next, week, received, lookOutFor, record, milestone } = overview(bookings, menu, now);
  const status = openStatus(now);
  const live = visitors.data?.live ?? null;
  const traffic = visitors.data?.traffic ?? null;
  const views = traffic?.hours.reduce((sum, hour) => sum + hour.views, 0) ?? null;
  const change = traffic && views !== null ? percentChange(views, traffic.previousTotal) : null;
  const bookingViews = traffic ? (traffic.pages.find(({ path }) => path === "/reservations")?.views ?? 0) : null;
  const toBeat = record.best ? record.best.guests + 1 - record.thisWeek : 0;
  const weekGuests = week.reduce((sum, day) => sum + day.guests, 0);

  return (
    <div className="space-y-12">
      <div>
        <PageTitle action={addButton}>{greeting(now)}</PageTitle>
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-dusk">
          {formatBookingDate(today.date)}
          <span className={cn("flex items-center gap-2", status.open && "text-herb")}>
            <span aria-hidden="true" className={cn("h-2 w-2 rounded-full", status.open ? "bg-herb" : "bg-dusk/50")} />
            {status.text}
          </span>
        </p>
      </div>

      <div className="grid gap-10 grid-cols-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section className="rounded-2xl border border-rule bg-table p-5 sm:p-7">
          <Heading action={<More onClick={() => open("today")}>Open today</More>}>Today&apos;s tables</Heading>
          {today.tables > 0 ? (
            <>
              <p className="mt-3 flex flex-wrap items-end gap-x-3">
                <span className="text-6xl font-semibold">
                  <RollingNumber value={today.guests} />
                </span>
                <span className="pb-1 text-dusk">
                  {today.guests === 1 ? "guest" : "guests"} at {count(today.tables, "table")}
                </span>
              </p>
              <Columns
                className="mt-6"
                columns={today.hours.map(({ hour, guests, isPast }) => ({
                  key: hour,
                  label: `${hour % 12 || 12}`,
                  value: guests,
                  description: `${hour % 12 || 12} PM: ${count(guests, "guest")}`,
                  tone: isPast ? "quiet" : "strong",
                }))}
              />
              <p className="mt-1 text-sm text-dusk">Guests arriving each hour, PM</p>
            </>
          ) : (
            <p className="mt-3 text-lg text-dusk">
              {week[0].isClosed ? "The restaurant is closed today." : "No tables booked today yet."}
            </p>
          )}
          {next && (
            <p className="mt-5 border-t border-rule pt-4">
              <span className="text-dusk">Next to arrive: </span>
              {next.name}, {count(next.guests, "guest")},{" "}
              {next.date === today.date
                ? `${next.time} (${timeUntil(next.time, now)})`
                : `${dayName(next.date)} ${shortDate(next.date)} at ${next.time}`}
            </p>
          )}
          {today.preorders.length > 0 && (
            <p className="mt-3">
              <span className="text-dusk">For the kitchen: </span>
              {today.preorders.slice(0, 5).map(({ name, amount }) => `${amount} x ${name}`).join(", ")}
              {today.preorders.length > 5 && ` and ${today.preorders.length - 5} more`}
            </p>
          )}
        </section>

        <ToDo bookings={bookings} menu={menu} now={now} chores={chores} open={open} />
      </div>

      <div className="grid gap-10 grid-cols-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section>
          <Heading>Next 7 days</Heading>
          <p className="text-dusk">
            {weekGuests > 0
              ? `${count(weekGuests, "guest")} booked so far. Press a day to see its bookings.`
              : "Nobody is booked yet. Press a day to see its bookings."}
          </p>
          <Columns
            className="mt-5"
            columns={week.map(({ date, guests, tables, isClosed }, index) => ({
              key: date,
              label: index === 0 ? "Today" : dayName(date).slice(0, 3),
              value: guests,
              note: isClosed && guests === 0 ? "Closed" : undefined,
              description: `${dayName(date)} ${shortDate(date)}: ${
                isClosed && guests === 0 ? "closed" : `${count(guests, "guest")} at ${count(tables, "table")}`
              }`,
              onOpen: () => open("bookings", { when: "date", date }),
            }))}
          />
        </section>

        <section>
          <Heading>Goals</Heading>
          <div className="mt-3 space-y-7">
            {record.best ? (
              <Goal title="Best week so far" value={record.thisWeek} target={record.best.guests}>
                {toBeat > 0
                  ? `${count(toBeat, "more guest")} this week beats your record from the week of ${shortDate(record.best.start)}.`
                  : `New record! This week has beaten the ${count(record.best.guests, "guest")} from the week of ${shortDate(record.best.start)}.`}
              </Goal>
            ) : (
              <p className="text-dusk">Your first full week of bookings sets the record to beat.</p>
            )}
            {milestone.next && (
              <Goal title="Guests since your first saved booking" value={milestone.guests} target={milestone.next}>
                {count(milestone.next - milestone.guests, "guest")} to go until your {milestone.next}th.
              </Goal>
            )}
          </div>
        </section>
      </div>

      {lookOutFor.length > 0 && (
        <section>
          <Heading>Guests to look out for</Heading>
          <ul className="mt-2 border-t border-rule">
            {lookOutFor.slice(0, 5).map(({ booking, reasons }) => (
              <li key={booking.id} className="border-b border-rule">
                <button
                  type="button"
                  onClick={() => open("bookings", { when: "date", date: booking.date })}
                  className="grid w-full cursor-pointer gap-x-6 gap-y-1 py-4 text-left focus-visible:outline-2 focus-visible:outline-gold-400 sm:grid-cols-[14rem_1fr]"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-serif text-lg">{booking.name}</span>
                    <span className="text-sm text-dusk">
                      {booking.date === today.date ? "Today" : dayName(booking.date)}, {booking.time}
                    </span>
                  </span>
                  <span className="min-w-0 self-center text-sm">
                    {reasons.map((reason) => (
                      <span key={reason} className="line-clamp-2 wrap-break-word">
                        {reason}
                      </span>
                    ))}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <Heading action={<More onClick={() => open("analytics")}>Open analytics</More>}>How you&apos;re doing</Heading>
        <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
          <Figure
            value={received.count}
            label="new bookings in 7 days"
            note={`${received.previous} the week before`}
          />
          <Figure value={live ? live.total : null} label="on the website right now" note={visitors.data && !live ? "Could not be read" : undefined} />
          <Figure
            value={views}
            label="page views in 7 days"
            note={
              change !== null
                ? `${change >= 0 ? "Up" : "Down"} ${Math.abs(change)}% on the week before`
                : visitors.data?.trafficProblem === "not-connected"
                  ? "Vercel is not connected yet"
                  : visitors.data?.trafficProblem || visitors.error
                    ? "Could not be loaded"
                    : undefined
            }
          />
          <Figure
            value={bookingViews}
            label="views of the booking page"
            note={bookingViews !== null ? `${count(received.online, "online booking")} in the same 7 days` : undefined}
          />
        </div>
      </section>
    </div>
  );
}
