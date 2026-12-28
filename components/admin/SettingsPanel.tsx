"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Check, RefreshCw } from "lucide-react";
import { adminFetch } from "@/lib/admin-session";
import type { SiteSettings } from "@/lib/validations";

const LABEL = "block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2";
const FIELD =
  "w-full bg-neutral-900 border border-neutral-800 text-white px-4 py-3 rounded-xl focus:border-gold-500 outline-none text-sm";
const HINT = "text-xs text-neutral-500 mt-2";

export function SettingsPanel() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [defaultAlertEmail, setDefaultAlertEmail] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await adminFetch("/api/admin/settings");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSettings(data.data);
      setDefaultAlertEmail(data.defaultAlertEmail);
      setError("");
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Could not load the settings.");
    }
  }, []);

  useEffect(() => {
    // The state changes only after the request finishes
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const update = (change: Partial<SiteSettings>) => {
    setSaved(false);
    setSettings((prev) => prev && { ...prev, ...change });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaved(false);
    setError("");
    try {
      const res = await adminFetch("/api/admin/settings", {
        method: "PUT",
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSettings(data.data);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Could not save the settings.");
    } finally {
      setIsSaving(false);
    }
  };

  const errorBox = error && (
    <div
      role="alert"
      className="flex items-center gap-2 bg-red-950/20 border border-red-900/50 text-red-400 text-xs py-3 px-4 rounded-xl"
    >
      <AlertTriangle className="w-4 h-4 shrink-0" />
      <span>{error}</span>
    </div>
  );

  return (
    <div className="max-w-2xl bg-neutral-950/80 border border-neutral-900 p-8 rounded-2xl shadow-md">
      <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-6 pb-2 border-b border-neutral-900">
        Site Settings
      </h3>

      {!settings ? (
        errorBox ? (
          <div className="space-y-4">
            {errorBox}
            <button
              onClick={load}
              className="flex items-center gap-1.5 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 text-xs px-3.5 py-2 rounded-xl cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Try again
            </button>
          </div>
        ) : (
          <p className="text-sm text-neutral-500">Loading settings...</p>
        )
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          <div>
            <label htmlFor="bookings-open" className={LABEL}>
              Online bookings
            </label>
            <select
              id="bookings-open"
              value={settings.bookingsOpen ? "open" : "closed"}
              onChange={(e) => update({ bookingsOpen: e.target.value === "open" })}
              className={`${FIELD} cursor-pointer`}
            >
              <option value="open">Open - accepting bookings</option>
              <option value="closed">Closed - not accepting bookings</option>
            </select>
            <p className={HINT}>
              When closed, the booking page asks visitors to call instead. The rest of the site stays up.
            </p>
          </div>

          <div>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.sendCustomerEmails}
                onChange={(e) => update({ sendCustomerEmails: e.target.checked })}
                className="w-4 h-4 mt-0.5 accent-gold-500 cursor-pointer"
              />
              <span className="text-sm text-neutral-300">
                Email customers when they book, and when you confirm or cancel
              </span>
            </label>
            <p className={HINT}>Your own booking alerts are always sent.</p>
          </div>

          <div>
            <label htmlFor="whatsapp-number" className={LABEL}>
              WhatsApp number
            </label>
            <input
              id="whatsapp-number"
              type="tel"
              value={settings.whatsappNumber}
              onChange={(e) => update({ whatsappNumber: e.target.value })}
              className={`${FIELD} font-mono`}
              required
            />
            <p className={HINT}>
              Used by the WhatsApp button and menu orders. Start with the country code, 237.
            </p>
          </div>

          <div>
            <label htmlFor="alert-email" className={LABEL}>
              Send booking and message alerts to
            </label>
            <input
              id="alert-email"
              type="email"
              value={settings.alertEmail}
              onChange={(e) => update({ alertEmail: e.target.value })}
              placeholder={defaultAlertEmail}
              className={`${FIELD} font-mono`}
            />
            <p className={HINT}>
              {defaultAlertEmail
                ? `Leave empty to use ${defaultAlertEmail}. Customers' replies also go here.`
                : "No default address is set, so alerts are not sent while this is empty."}
            </p>
          </div>

          {errorBox}
          {saved && (
            <div
              role="status"
              className="flex items-center gap-2 bg-emerald-950/20 border border-emerald-900/50 text-emerald-500 text-xs py-3 px-4 rounded-xl"
            >
              <Check className="w-4 h-4" />
              <span>Settings saved. The website now uses them.</span>
            </div>
          )}

          <div className="pt-4 border-t border-neutral-900">
            <button
              type="submit"
              disabled={isSaving}
              className="bg-gold-500 hover:bg-gold-400 disabled:bg-neutral-800 disabled:text-neutral-400 text-black font-bold uppercase tracking-wider text-xs py-3.5 px-6 rounded-xl transition-all cursor-pointer"
            >
              {isSaving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
