"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, ChartColumn, Clock, LayoutDashboard, LogOut, Mail, Plus, RefreshCw, Settings, UtensilsCrossed } from "lucide-react";
import { adminApi, errorText, LOGGED_OUT_EVENT } from "@/lib/admin-session";
import { needsAnswer, type BookingFilter } from "@/lib/bookings";
import type { MenuItem } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { AddBookingDialog } from "./AddBookingDialog";
import { AnalyticsPanel } from "./AnalyticsPanel";
import { BookingsPanel } from "./BookingsPanel";
import { MenuPanel } from "./MenuPanel";
import { MessagesPanel } from "./MessagesPanel";
import { OverviewPanel } from "./OverviewPanel";
import { ScrollTabs } from "./ScrollTabs";
import { SettingsPanel } from "./SettingsPanel";
import { TodayPanel } from "./TodayPanel";
import { Button, buttonClass, Loading, Notice } from "./ui";
import { useBookings } from "./use-bookings";
import { markMessagesSeen } from "./use-chores";
import { useVisitors } from "./use-visitors";

const TABS = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "today", label: "Today", icon: Clock },
  { key: "bookings", label: "Bookings", icon: BookOpen },
  { key: "menu", label: "Menu", icon: UtensilsCrossed },
  { key: "messages", label: "Messages", icon: Mail },
  { key: "analytics", label: "Analytics", icon: ChartColumn },
  { key: "settings", label: "Settings", icon: Settings },
] as const;
type Tab = (typeof TABS)[number]["key"];

export function Dashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  /** Filters to start the Bookings tab with, when another tab links to it. */
  const [bookingFilter, setBookingFilter] = useState<Partial<BookingFilter>>();
  const visitors = useVisitors(tab === "overview" || tab === "analytics");
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [menu, setMenu] = useState<MenuItem[] | null>(null);
  const [menuError, setMenuError] = useState("");
  const { bookings, error, isLoading, now, arrivals, clearArrivals, refresh, put, drop } = useBookings();

  const notify = useCallback((ok: boolean, text: string) => setNotice({ ok, text }), []);

  const loadMenu = useCallback(async () => {
    try {
      const { source, data } = await adminApi<{ source: string; data: MenuItem[] }>("/api/menu");
      // The website falls back to its built-in menu, which staff would be editing by mistake
      if (source !== "firebase") throw new Error(source);
      setMenu(data.sort((a, b) => a.nameEn.localeCompare(b.nameEn)));
      setMenuError("");
    } catch {
      setMenuError("The saved menu could not be loaded, so it cannot be edited right now.");
    }
  }, []);

  useEffect(() => {
    // The state changes only after the request finishes
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadMenu();
    // The server sends the login form once the login has ended
    const showLogin = () => router.refresh();
    window.addEventListener(LOGGED_OUT_EVENT, showLogin);
    return () => window.removeEventListener(LOGGED_OUT_EVENT, showLogin);
  }, [loadMenu, router]);

  const waiting = bookings ? needsAnswer(bookings, now).length : 0;
  useEffect(() => {
    document.title = waiting ? `(${waiting}) MyWay admin` : "MyWay admin";
  }, [waiting]);

  const openTab = (next: Tab, filter?: Partial<BookingFilter>) => {
    if (next === "messages") markMessagesSeen();
    setBookingFilter(filter);
    setTab(next);
    setNotice(null);
    window.scrollTo({ top: 0 });
  };

  const logOut = async () => {
    try {
      await adminApi("/api/admin/auth", "DELETE");
      router.refresh();
    } catch (reason) {
      notify(false, errorText(reason));
    }
  };

  const addButton = (
    <div className="flex gap-2">
      <Button onClick={refresh} disabled={isLoading} aria-label="Refresh bookings" title="Refresh bookings" className="px-3">
        <RefreshCw className={cn("h-4 w-4", isLoading && "motion-safe:animate-spin")} />
      </Button>
      <Button kind="primary" onClick={() => setIsAdding(true)}>
        <Plus className="h-4 w-4" aria-hidden="true" />
        Add booking
      </Button>
    </div>
  );

  const bookingProps = { menu: menu ?? [], now, put, drop, notify, addButton };
  const usesBookings = tab === "overview" || tab === "today" || tab === "bookings" || tab === "analytics";

  return (
    <div className="lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]">
      <header className="flex items-center justify-between border-b border-rule px-4 py-2 lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:items-stretch lg:justify-start lg:border-b-0 lg:border-r lg:p-5">
        <p className="font-serif text-2xl text-gold-400 lg:px-3">MyWay</p>
        {/* A bar along the bottom on phones, where thumbs reach, and a side list on computers */}
        <nav
          aria-label="Admin"
          className="fixed inset-x-0 bottom-0 z-20 border-t border-rule bg-bronze-950 pb-[env(safe-area-inset-bottom)] lg:static lg:mt-8 lg:min-h-0 lg:flex-1 lg:border-0 lg:pb-0"
        >
          <ScrollTabs active={tab} className="lg:gap-1">
            {TABS.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                aria-current={tab === key ? "page" : undefined}
                onClick={() => openTab(key)}
                className={cn(
                  "relative flex min-h-14 min-w-19 flex-1 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 text-xs transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-400 lg:min-h-11 lg:flex-none lg:flex-row lg:justify-start lg:gap-3 lg:rounded-lg lg:px-3 lg:text-sm",
                  tab === key ? "text-gold-400 lg:bg-table" : "text-dusk hover:text-linen",
                )}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                {label}
                {key === "bookings" && waiting > 0 && (
                  <span className="absolute right-2 top-1 rounded-full bg-gold-500 px-1.5 text-xs font-semibold leading-5 text-black lg:static lg:ml-auto">
                    {waiting}
                    <span className="sr-only"> need an answer</span>
                  </span>
                )}
              </button>
            ))}
          </ScrollTabs>
        </nav>
        <div className="flex lg:flex-col">
          <Link href="/en" className={buttonClass("quiet", "px-3 lg:justify-start")}>
            View website
          </Link>
          <button type="button" onClick={logOut} className={buttonClass("quiet", "px-3 lg:justify-start")}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Log out
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 pb-28 pt-6 sm:px-8 lg:pb-16 lg:pt-10">
        <div className="sticky top-2 z-10 space-y-2 not-empty:mb-6">
          {arrivals.length > 0 && (
            <Notice
              ok
              onClose={clearArrivals}
              action={
                <Button
                  onClick={() => {
                    clearArrivals();
                    openTab("today");
                  }}
                >
                  See it
                </Button>
              }
            >
              {arrivals.length === 1
                ? `New booking from ${arrivals[0].name}, ${arrivals[0].guests} ${arrivals[0].guests === 1 ? "guest" : "guests"}.`
                : `${arrivals.length} new bookings.`}
            </Notice>
          )}
          {notice && (
            <Notice ok={notice.ok} onClose={() => setNotice(null)}>
              {notice.text}
            </Notice>
          )}
          {usesBookings && error && (
            <Notice action={<Button onClick={refresh}>Try again</Button>}>
              {error} {bookings && "The bookings below may be out of date."}
            </Notice>
          )}
        </div>

        {usesBookings && tab !== "analytics" && !bookings && !error && <Loading>Loading bookings...</Loading>}
        {bookings && tab === "overview" && (
          <OverviewPanel
            bookings={bookings}
            menu={menu ?? []}
            now={now}
            visitors={visitors}
            addButton={addButton}
            open={openTab}
          />
        )}
        {bookings && tab === "today" && <TodayPanel bookings={bookings} {...bookingProps} />}
        {bookings && tab === "bookings" && <BookingsPanel bookings={bookings} startWith={bookingFilter} {...bookingProps} />}
        {tab === "analytics" && (
          <AnalyticsPanel bookings={bookings} hasError={Boolean(error)} now={now} visitors={visitors} />
        )}
        {tab === "menu" && (
          <MenuPanel
            items={menu}
            error={menuError}
            reload={loadMenu}
            change={(update) => setMenu((items) => items && update(items))}
            notify={notify}
          />
        )}
        {tab === "messages" && <MessagesPanel />}
        {tab === "settings" && <SettingsPanel />}
      </main>

      {isAdding && (
        <AddBookingDialog
          onClose={() => setIsAdding(false)}
          onAdded={(booking, customerEmail) => {
            put(booking);
            setIsAdding(false);
            const result = `${booking.name}'s booking was added and confirmed.`;
            if (customerEmail === "failed") notify(false, `${result} The email could not be sent.`);
            else notify(true, customerEmail === "sent" ? `${result} We emailed ${booking.email}.` : result);
          }}
        />
      )}
    </div>
  );
}
