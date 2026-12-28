"use client";

import React, { useState } from "react";
import { adminApi, errorText } from "@/lib/admin-session";
import { Button, Field, Notice } from "./ui";

const EMPTY = { current: "", next: "", repeat: "" };

export function ChangePasscode() {
  const [form, setForm] = useState(EMPTY);
  const [show, setShow] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaved(false);
    setError("");
    if (form.next !== form.repeat) {
      setError("The two new passcodes do not match.");
      return;
    }

    setIsSaving(true);
    try {
      await adminApi("/api/admin/passcode", "PUT", { current: form.current, next: form.next });
      setForm(EMPTY);
      setSaved(true);
    } catch (reason) {
      setError(errorText(reason));
    } finally {
      setIsSaving(false);
    }
  };

  const input = (label: string, field: keyof typeof EMPTY, autoComplete: string, hint?: string) => (
    <Field label={label} hint={hint}>
      {(props) => (
        <input
          {...props}
          type={show ? "text" : "password"}
          value={form[field]}
          onChange={(event) => setForm({ ...form, [field]: event.target.value })}
          autoComplete={autoComplete}
          minLength={field === "current" ? undefined : 12}
          required
        />
      )}
    </Field>
  );

  return (
    <section className="mt-12 border-t border-rule pt-8">
      <h2 className="font-serif text-2xl">Change the admin passcode</h2>
      <form onSubmit={handleSubmit} className="mt-5 space-y-5">
        {input("Current passcode", "current", "current-password")}
        {input("New passcode", "next", "new-password", "At least 12 characters, with letters and numbers. Save it somewhere safe.")}
        {input("Repeat the new passcode", "repeat", "new-password")}
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" checked={show} onChange={(event) => setShow(event.target.checked)} className="h-5 w-5 accent-gold-500" />
          Show passcodes
        </label>
        {error && <Notice>{error}</Notice>}
        {saved && <Notice ok>Passcode changed. Every other device has been logged out.</Notice>}
        <Button type="submit" kind="primary" disabled={isSaving}>
          {isSaving ? "Changing..." : "Change passcode"}
        </Button>
      </form>
    </section>
  );
}
