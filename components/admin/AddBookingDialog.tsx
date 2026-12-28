"use client";

import React, { useState } from "react";
import { AdminError, adminApi, errorText } from "@/lib/admin-session";
import { slotMinutes } from "@/lib/bookings";
import { STAFF_SLOTS } from "@/lib/constants";
import { dateError, restaurantNow } from "@/lib/hours";
import type { StaffBookingInput } from "@/lib/validations";
import type { Reservation } from "@/types";
import { Button, Dialog, Field, Notice } from "./ui";

/** The half hour that has just started, for someone standing at the door. */
function currentSlot(minutes: number): string {
  return STAFF_SLOTS.filter((slot) => slotMinutes(slot) <= minutes).at(-1) ?? STAFF_SLOTS[0];
}

/** Today, or the next open day when the restaurant is closed today. */
function firstOpenDay(today: string): string {
  let day = new Date(`${today}T00:00:00Z`);
  while (dateError(day.toISOString().slice(0, 10))) day = new Date(day.getTime() + 24 * 60 * 60 * 1000);
  return day.toISOString().slice(0, 10);
}

export function AddBookingDialog({
  onClose,
  onAdded,
}: {
  onClose: () => void;
  onAdded: (booking: Reservation, customerEmail: string) => void;
}) {
  const [form, setForm] = useState<Omit<StaffBookingInput, "guests"> & { guests: string }>(() => {
    const { date, minutes } = restaurantNow();
    return {
      name: "",
      phone: "",
      email: "",
      guests: "2",
      date: firstOpenDay(date),
      time: currentSlot(minutes),
      specialRequests: "",
      staffNote: "",
      emailCustomer: false,
    };
  });
  const [error, setError] = useState<{ text: string; field?: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const change = (next: Partial<typeof form>) => {
    setForm((previous) => ({ ...previous, ...next }));
    setError(null);
  };
  const errorFor = (field: string) => error?.field === field && error.text;
  const closedDay = form.date ? dateError(form.date) : null;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      const { data, customerEmail } = await adminApi<{ data: Reservation; customerEmail: string }>(
        "/api/admin/reservations",
        "POST",
        { ...form, guests: Number(form.guests), emailCustomer: form.emailCustomer && form.email !== "" },
      );
      onAdded(data, customerEmail);
    } catch (reason) {
      setError({ text: errorText(reason), field: reason instanceof AdminError ? reason.field : undefined });
      setIsSaving(false);
    }
  };

  return (
    <Dialog title="Add a booking" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Guest's name" error={errorFor("name")}>
          {(props) => (
            <input {...props} value={form.name} onChange={(event) => change({ name: event.target.value })} autoComplete="off" required />
          )}
        </Field>
        <div className="grid gap-4 sm:grid-cols-[1fr_1fr_6rem]">
          <Field label="Day" error={errorFor("date") || closedDay || false}>
            {(props) => (
              <input
                {...props}
                type="date"
                value={form.date}
                min={restaurantNow().date}
                onChange={(event) => change({ date: event.target.value })}
                required
              />
            )}
          </Field>
          <Field label="Time" error={errorFor("time")}>
            {(props) => (
              <select {...props} value={form.time} onChange={(event) => change({ time: event.target.value })}>
                {STAFF_SLOTS.map((slot) => (
                  <option key={slot}>{slot}</option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Guests" error={errorFor("guests")}>
            {(props) => (
              <input
                {...props}
                type="number"
                inputMode="numeric"
                min={1}
                max={200}
                value={form.guests}
                onChange={(event) => change({ guests: event.target.value })}
                required
              />
            )}
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Phone (optional)" error={errorFor("phone")}>
            {(props) => (
              <input {...props} type="tel" value={form.phone} onChange={(event) => change({ phone: event.target.value })} autoComplete="off" />
            )}
          </Field>
          <Field label="Email (optional)" error={errorFor("email")}>
            {(props) => (
              <input {...props} type="email" value={form.email} onChange={(event) => change({ email: event.target.value })} autoComplete="off" />
            )}
          </Field>
        </div>
        {form.email && (
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={form.emailCustomer}
              onChange={(event) => change({ emailCustomer: event.target.checked })}
              className="h-5 w-5 accent-gold-500"
            />
            Email the guest a confirmation
          </label>
        )}
        <Field label="Special request (optional)" error={errorFor("specialRequests")}>
          {(props) => (
            <textarea {...props} rows={2} maxLength={1000} value={form.specialRequests} onChange={(event) => change({ specialRequests: event.target.value })} />
          )}
        </Field>
        <Field label="Staff note (optional)" hint="Never shown to the customer." error={errorFor("staffNote")}>
          {(props) => (
            <textarea {...props} rows={2} maxLength={1000} value={form.staffNote} onChange={(event) => change({ staffNote: event.target.value })} />
          )}
        </Field>
        {error && !error.field && <Notice>{error.text}</Notice>}
        <Button type="submit" kind="primary" className="w-full" disabled={isSaving || closedDay !== null}>
          {isSaving ? "Adding..." : "Add booking"}
        </Button>
      </form>
    </Dialog>
  );
}
