"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { adminApi, errorText } from "@/lib/admin-session";
import { mergeBookings } from "@/lib/bookings";
import type { Reservation } from "@/types";

const CHECK_EVERY_MS = 30_000;
/** Asks again for the last two minutes each time, in case the servers' clocks differ. */
const OVERLAP_MS = 120_000;

interface BookingsAnswer {
  data: Reservation[];
  serverTime: string;
}

/** Loads the bookings, then checks for new and changed ones while the page is on screen. */
export function useBookings() {
  /** Null until the first load succeeds, so a failure never looks like an empty book. */
  const [bookings, setBookings] = useState<Reservation[] | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [now, setNow] = useState(() => new Date());
  const [arrivals, setArrivals] = useState<Reservation[]>([]);
  const checkedAt = useRef<string | null>(null);
  const knownIds = useRef(new Set<string>());
  const isChecking = useRef(false);

  const load = useCallback(async (everything: boolean) => {
    if (isChecking.current) return;
    isChecking.current = true;
    const since = everything ? null : checkedAt.current;
    try {
      const query = since
        ? `?since=${encodeURIComponent(new Date(Date.parse(since) - OVERLAP_MS).toISOString())}`
        : "";
      const { data, serverTime } = await adminApi<BookingsAnswer>(`/api/reservations${query}`);
      if (checkedAt.current) {
        const fresh = data.filter(({ id, source }) => !knownIds.current.has(id) && source !== "staff");
        if (fresh.length) setArrivals((previous) => [...fresh, ...previous]);
      }
      data.forEach(({ id }) => knownIds.current.add(id));
      checkedAt.current = serverTime;
      setBookings((current) => (since && current ? mergeBookings(current, data) : data));
      setError("");
    } catch (reason) {
      setError(errorText(reason));
    } finally {
      isChecking.current = false;
      setIsLoading(false);
      setNow(new Date());
    }
  }, []);

  useEffect(() => {
    void load(true);
    const check = () => {
      if (document.visibilityState === "visible") void load(false);
    };
    const timer = setInterval(check, CHECK_EVERY_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [load]);

  const refresh = useCallback(() => {
    setIsLoading(true);
    void load(true);
  }, [load]);

  const put = useCallback((booking: Reservation) => {
    knownIds.current.add(booking.id);
    setBookings((current) => mergeBookings(current ?? [], [booking]));
  }, []);

  const drop = useCallback((id: string) => {
    setBookings((current) => current && current.filter((booking) => booking.id !== id));
  }, []);

  const clearArrivals = useCallback(() => setArrivals([]), []);

  return { bookings, error, isLoading, now, arrivals, clearArrivals, refresh, put, drop };
}
