"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Field, Notice } from "./ui";

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export function LoginForm() {
  const router = useRouter();
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [unlockAt, setUnlockAt] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    // Earlier versions kept the passcode itself here
    localStorage.removeItem("admin_token");
  }, []);

  useEffect(() => {
    if (!unlockAt) return;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((unlockAt - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) {
        setUnlockAt(0);
        setError("");
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [unlockAt]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setIsChecking(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passkey: passcode }),
      });
      if (res.ok) {
        // The server now sends the dashboard instead of this form
        router.refresh();
        return;
      }
      const data = await res.json().catch(() => null);
      setPasscode("");
      setError(data?.error || "Login is not available right now. Please try again.");
      if (data?.retryAfter > 0) {
        setSecondsLeft(data.retryAfter);
        setUnlockAt(Date.now() + data.retryAfter * 1000);
      }
    } catch {
      setError("Could not reach the website. Check your connection and try again.");
    } finally {
      setIsChecking(false);
    }
  };

  const locked = secondsLeft > 0;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-5 py-12">
      <h1 className="font-serif text-4xl text-gold-400">MyWay</h1>
      <p className="mt-2 text-dusk">Log in to see bookings, messages and the menu.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <Field label="Passcode">
          {(props) => (
            <input
              {...props}
              type="password"
              value={passcode}
              onChange={(event) => setPasscode(event.target.value)}
              autoComplete="current-password"
              disabled={locked}
              required
            />
          )}
        </Field>
        {error && <Notice>{error}</Notice>}
        <Button type="submit" kind="primary" className="w-full" disabled={isChecking || locked}>
          {locked ? `Try again in ${clock(secondsLeft)}` : isChecking ? "Checking..." : "Log in"}
        </Button>
      </form>
    </main>
  );
}
