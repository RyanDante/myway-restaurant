"use client";

import React, { useState } from "react";
import { MessageSquareWarning, Phone, StickyNote, Utensils } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { AdminError, adminApi, errorText } from "@/lib/admin-session";
import { canBeNoShow, isPending, receivedAt, whatsappDigits } from "@/lib/bookings";
import type { MenuItem } from "@/lib/constants";
import { formatBookingDate } from "@/lib/hours";
import { preorderLines } from "@/lib/preorder";
import { cn } from "@/lib/utils";
import type { Reservation } from "@/types";
import { Button, buttonClass, FIELD } from "./ui";

export interface BookingActions {
  put: (booking: Reservation) => void;
  drop: (id: string) => void;
  notify: (ok: boolean, text: string) => void;
}

const STATUS = {
  pending: { label: "Needs an answer", className: "bg-gold-500 text-black" },
  confirmed: { label: "Confirmed", className: "border border-herb/60 text-herb" },
  cancelled: { label: "Cancelled", className: "border border-rule text-dusk" },
  no_show: { label: "No-show", className: "border border-wine/60 text-wine" },
};

const RESULT = {
  pending: "is waiting for an answer again",
  confirmed: "is confirmed",
  cancelled: "is cancelled",
  no_show: "is marked as a no-show",
};

/** One line for each guest, or a single one when everyone has the same. */
function preorderText(booking: Reservation, menu: MenuItem[]): string[] {
  const lines = preorderLines(booking, menu);
  const guests = [...new Set(lines.map(({ guest }) => guest))];
  return guests.map((guest) => {
    const theirs = lines.filter((line) => line.guest === guest);
    return guest === null
      ? theirs.map(({ amount, nameEn }) => `${amount} x ${nameEn}`).join(", ")
      : `Guest ${guest}: ${theirs.map(({ nameEn }) => nameEn).join(" and ")}`;
  });
}

function Line({ icon: Icon, label, children }: { icon: typeof Phone; label: string; children: React.ReactNode }) {
  return (
    <div className="mt-3 flex gap-2.5 text-sm">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
      <div className="min-w-0 whitespace-pre-line wrap-break-word">
        <span className="text-dusk">{label}: </span>
        {children}
      </div>
    </div>
  );
}

/** One line in the reservation book, with everything staff can do about it. */
export function BookingEntry({
  booking,
  menu,
  now,
  showDate,
  put,
  drop,
  notify,
}: BookingActions & { booking: Reservation; menu: MenuItem[]; now: Date; showDate: boolean }) {
  const [isBusy, setIsBusy] = useState(false);
  const [showMore, setShowMore] = useState(false);
  /** The note being written, or null when it is not being edited. */
  const [draft, setDraft] = useState<string | null>(null);

  const status = STATUS[booking.status] ?? STATUS.pending;
  const preorder = preorderText(booking, menu);
  const whatsapp = whatsappDigits(booking.phone);
  const [clock, period] = booking.time.split(" ");

  const run = async (task: () => Promise<void>) => {
    setIsBusy(true);
    try {
      await task();
    } catch (error) {
      if (error instanceof AdminError && error.status === 404) drop(booking.id);
      notify(false, `${booking.name}: ${errorText(error)}`);
    } finally {
      setIsBusy(false);
    }
  };

  const answer = (next: Reservation["status"]) => {
    if (
      next === "cancelled" &&
      !confirm(`Cancel ${booking.name}'s booking? If customer emails are on, they will be told by email.`)
    )
      return;
    void run(async () => {
      const { data, customerEmail } = await adminApi<{ data: Reservation; customerEmail: string }>(
        `/api/reservations/${booking.id}`,
        "PUT",
        { status: next },
      );
      put(data);
      const result = `${booking.name}'s booking ${RESULT[next]}.`;
      if (customerEmail === "sent") notify(true, `${result} We emailed ${booking.email}.`);
      else if (customerEmail === "failed")
        notify(false, `${result} The email could not be sent, so please call ${booking.phone}.`);
      else notify(true, `${result} No email was sent.`);
    });
  };

  const saveNote = () =>
    run(async () => {
      const { data } = await adminApi<{ data: Reservation }>(`/api/reservations/${booking.id}`, "PUT", {
        staffNote: draft ?? "",
      });
      put(data);
      setDraft(null);
    });

  const remove = () => {
    if (!confirm(`Permanently delete ${booking.name}'s booking? The customer is not told. To let them know, cancel it first.`))
      return;
    void run(async () => {
      await adminApi(`/api/reservations/${booking.id}`, "DELETE");
      drop(booking.id);
      notify(true, `${booking.name}'s booking was deleted.`);
    });
  };

  return (
    <li className="grid grid-cols-[4rem_minmax(0,1fr)] gap-x-3 sm:gap-x-4 border-b border-rule py-5 sm:grid-cols-[5.5rem_minmax(0,1fr)]">
      <p className="tabular-nums leading-tight">
        <span className="block text-2xl sm:text-3xl">{clock}</span>
        <span className="text-sm text-dusk">{period}</span>
      </p>

      <div className="min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <div className="min-w-0">
            <h3
              className={cn(
                "font-serif text-xl wrap-break-word",
                booking.status === "cancelled" && "text-dusk line-through decoration-1",
              )}
            >
              {booking.name}
            </h3>
            {showDate && <p className="text-sm">{formatBookingDate(booking.date)}</p>}
            <p className="text-sm">
              {booking.guests} {booking.guests === 1 ? "guest" : "guests"}
            </p>
            <p className="text-sm text-dusk">
              {booking.source === "staff" ? "Added by staff" : "Booked online"} {receivedAt(booking.createdAt)}
            </p>
          </div>
          <span className={cn("rounded-full px-3 py-1 text-xs font-medium", status.className)}>{status.label}</span>
        </div>

        {booking.specialRequests && (
          <Line icon={MessageSquareWarning} label="Special request">
            <strong className="font-semibold text-gold-300">{booking.specialRequests}</strong>
          </Line>
        )}
        {preorder.length > 0 && (
          <Line icon={Utensils} label="Pre-order">
            {preorder.join("\n")}
          </Line>
        )}
        {booking.staffNote && draft === null && (
          <Line icon={StickyNote} label="Staff note">
            {booking.staffNote}
          </Line>
        )}

        {draft !== null && (
          <form
            className="mt-3 space-y-2"
            onSubmit={(event) => {
              event.preventDefault();
              void saveNote();
            }}
          >
            <label className="block text-sm">
              <span className="mb-1.5 block">Staff note, never shown to the customer</span>
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                maxLength={1000}
                rows={3}
                autoFocus
                placeholder="Regular guest, likes table 5"
                className={FIELD}
              />
            </label>
            <div className="flex gap-2">
              <Button type="submit" kind="primary" disabled={isBusy}>
                Save note
              </Button>
              <Button kind="quiet" onClick={() => setDraft(null)}>
                Cancel
              </Button>
            </div>
          </form>
        )}

        <div className="mt-4 flex flex-wrap gap-1.5 *:px-3 sm:gap-2 sm:*:px-4">
          {isPending(booking) && (
            <>
              <Button kind="primary" disabled={isBusy} onClick={() => answer("confirmed")}>
                Confirm
              </Button>
              <Button kind="danger" disabled={isBusy} onClick={() => answer("cancelled")}>
                Decline
              </Button>
            </>
          )}
          {canBeNoShow(booking, now) && (
            <Button disabled={isBusy} onClick={() => answer("no_show")}>
              No-show
            </Button>
          )}
          {booking.status === "no_show" && (
            <Button disabled={isBusy} onClick={() => answer("confirmed")}>
              Undo no-show
            </Button>
          )}
          {booking.phone && (
            <a href={`tel:${booking.phone.replace(/[^\d+]/g, "")}`} className={buttonClass()} aria-label={`Call ${booking.name}`}>
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call
            </a>
          )}
          {whatsapp && (
            <a
              href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hello ${booking.name}, this is MyWay Restaurant about your booking on ${formatBookingDate(booking.date)} at ${booking.time}.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass()}
              aria-label={`WhatsApp ${booking.name}`}
            >
              <FaWhatsapp className="h-4 w-4" aria-hidden="true" />
              WhatsApp
            </a>
          )}
          <Button kind="quiet" aria-expanded={showMore} onClick={() => setShowMore(!showMore)}>
            {showMore ? "Less" : "More"}
          </Button>
        </div>

        {showMore && (
          <div className="mt-3 space-y-3 text-sm">
            <p className="wrap-break-word">
              <span className="text-dusk">Phone: </span>
              {booking.phone || "not given"}
              <br />
              <span className="text-dusk">Email: </span>
              {booking.email || "not given"}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setDraft(booking.staffNote ?? "")}>
                {booking.staffNote ? "Edit staff note" : "Add staff note"}
              </Button>
              {booking.status === "confirmed" && (
                <Button kind="danger" disabled={isBusy} onClick={() => answer("cancelled")}>
                  Cancel booking
                </Button>
              )}
              {booking.status === "cancelled" && (
                <Button disabled={isBusy} onClick={() => answer("confirmed")}>
                  Confirm after all
                </Button>
              )}
              <Button kind="danger" disabled={isBusy} onClick={remove}>
                Delete
              </Button>
            </div>
          </div>
        )}
      </div>
    </li>
  );
}
