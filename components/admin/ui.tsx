"use client";

import React, { useEffect, useId, useRef } from "react";
import { AlertTriangle, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400";

const BUTTON = {
  primary: "bg-gold-500 text-black hover:bg-gold-400",
  plain: "border border-rule text-linen hover:border-dusk",
  quiet: "text-dusk hover:text-linen",
  danger: "border border-rule text-wine hover:border-wine",
};

/** Shared by buttons and links. 44px tall, so it is easy to press on a phone. */
export function buttonClass(kind: keyof typeof BUTTON = "plain", className?: string) {
  return cn(
    "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
    FOCUS,
    BUTTON[kind],
    className,
  );
}

export function Button({
  kind,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { kind?: keyof typeof BUTTON }) {
  return <button type="button" className={buttonClass(kind, className)} {...props} />;
}

// 16px text: iPhones zoom the page in when a field's text is smaller
export const FIELD = cn(
  "min-h-11 w-full rounded-lg border border-rule bg-table px-3 py-2 text-base text-linen placeholder:text-dusk/70 focus:border-gold-500 sm:text-sm",
  FOCUS,
);

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: React.ReactNode;
  error?: string | false;
  children: (props: { id: string; className: string; "aria-describedby"?: string; "aria-invalid"?: true }) => React.ReactNode;
}) {
  const id = useId();
  const note = error || hint;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm text-linen">
        {label}
      </label>
      {children({
        id,
        className: FIELD,
        "aria-describedby": note ? `${id}-note` : undefined,
        "aria-invalid": error ? true : undefined,
      })}
      {note && (
        <p id={`${id}-note`} className={cn("mt-1.5 text-sm", error ? "text-wine" : "text-dusk")}>
          {note}
        </p>
      )}
    </div>
  );
}

export function Notice({
  ok = false,
  children,
  action,
  onClose,
}: {
  ok?: boolean;
  children: React.ReactNode;
  action?: React.ReactNode;
  onClose?: () => void;
}) {
  const Icon = ok ? Check : AlertTriangle;
  return (
    <div
      role={ok ? "status" : "alert"}
      className={cn(
        "flex items-center gap-3 rounded-lg border bg-table py-2 pl-4 pr-2 text-sm",
        ok ? "border-herb/50" : "border-wine/60",
      )}
    >
      <Icon className={cn("h-4 w-4 shrink-0", ok ? "text-herb" : "text-wine")} aria-hidden="true" />
      <p className="min-w-0 flex-1 py-1.5 wrap-break-word">{children}</p>
      {action}
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Dismiss" className={buttonClass("quiet", "px-2")}>
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

/** A sheet from the bottom on phones and a centred window on larger screens. Mount it to open it. */
export function Dialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    // The browser's own dialog keeps focus inside and closes on Escape
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    // It would otherwise start on the close button
    dialog?.querySelector<HTMLElement>("form input")?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="mx-0 mb-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-y-auto rounded-t-2xl border border-rule bg-bronze-950 p-0 text-linen backdrop:bg-black/70 sm:m-auto sm:max-w-xl sm:rounded-2xl"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-rule bg-bronze-950 py-2 pl-5 pr-2">
        <h2 id={titleId} className="font-serif text-xl">
          {title}
        </h2>
        <button type="button" onClick={onClose} aria-label="Close" className={buttonClass("quiet", "px-3")}>
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
}

export function PageTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="font-serif text-3xl sm:text-4xl">{children}</h1>
      {action}
    </div>
  );
}

export function Loading({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="py-16 text-center text-dusk">
      {children}
    </p>
  );
}
