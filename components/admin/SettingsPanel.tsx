"use client";

import React, { useCallback, useEffect, useState } from "react";
import { adminApi, errorText } from "@/lib/admin-session";
import type { SiteSettings } from "@/lib/validations";
import { ChangePasscode } from "./ChangePasscode";
import { Button, Field, Loading, Notice, PageTitle } from "./ui";

export function SettingsPanel() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [defaultAlertEmail, setDefaultAlertEmail] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const answer = await adminApi<{ data: SiteSettings; defaultAlertEmail: string }>("/api/admin/settings");
      setSettings(answer.data);
      setDefaultAlertEmail(answer.defaultAlertEmail);
      setError("");
    } catch (reason) {
      setError(errorText(reason));
    }
  }, []);

  useEffect(() => {
    // The state changes only after the request finishes
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const update = (change: Partial<SiteSettings>) => {
    setSaved(false);
    setSettings((previous) => previous && { ...previous, ...change });
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    setSaved(false);
    setError("");
    try {
      const { data } = await adminApi<{ data: SiteSettings }>("/api/admin/settings", "PUT", settings);
      setSettings(data);
      setSaved(true);
    } catch (reason) {
      setError(errorText(reason));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-xl">
      <PageTitle>Settings</PageTitle>

      {!settings && !error && <Loading>Loading settings...</Loading>}
      {!settings && error && (
        <div className="mt-6">
          <Notice action={<Button onClick={load}>Try again</Button>}>{error}</Notice>
        </div>
      )}
      {settings && (
        <form onSubmit={handleSave} className="mt-6 space-y-5">
          <Field
            label="Online bookings"
            hint="When closed, the booking page asks visitors to call instead. The rest of the site stays up."
          >
            {(props) => (
              <select
                {...props}
                value={settings.bookingsOpen ? "open" : "closed"}
                onChange={(event) => update({ bookingsOpen: event.target.value === "open" })}
              >
                <option value="open">Open</option>
                <option value="closed">Closed</option>
              </select>
            )}
          </Field>
          <div>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={settings.sendCustomerEmails}
                onChange={(event) => update({ sendCustomerEmails: event.target.checked })}
                className="h-5 w-5 shrink-0 accent-gold-500"
              />
              Email customers when they book, and when you confirm or cancel
            </label>
            <p className="text-sm text-dusk">Your own booking alerts are always sent.</p>
          </div>
          <Field label="WhatsApp number" hint="Used by the WhatsApp button and menu orders. Start with the country code, 237.">
            {(props) => (
              <input {...props} type="tel" value={settings.whatsappNumber} onChange={(event) => update({ whatsappNumber: event.target.value })} required />
            )}
          </Field>
          <Field
            label="Send booking and message alerts to"
            hint={
              defaultAlertEmail
                ? `Leave empty to use ${defaultAlertEmail}. Customers' replies also go here.`
                : "No default address is set, so alerts are not sent while this is empty."
            }
          >
            {(props) => (
              <input
                {...props}
                type="email"
                value={settings.alertEmail}
                onChange={(event) => update({ alertEmail: event.target.value })}
                placeholder={defaultAlertEmail}
              />
            )}
          </Field>
          {error && <Notice>{error}</Notice>}
          {saved && <Notice ok>Settings saved. The website now uses them.</Notice>}
          <Button type="submit" kind="primary" disabled={isSaving}>
            {isSaving ? "Saving..." : "Save settings"}
          </Button>
        </form>
      )}

      <ChangePasscode />
    </div>
  );
}
