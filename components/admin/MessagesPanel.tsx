"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Mail, RefreshCw, Trash2 } from "lucide-react";
import { adminFetch } from "@/lib/admin-session";
import type { ContactMessage } from "@/types";

export function MessagesPanel() {
  const [messages, setMessages] = useState<ContactMessage[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await adminFetch("/api/contact");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMessages(data.data);
      setError("");
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Could not load the messages.");
    }
  }, []);

  useEffect(() => {
    // The state changes only after the request finishes
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const handleDelete = async (message: ContactMessage) => {
    if (!confirm(`Permanently delete the message from ${message.name}?`)) return;
    try {
      const res = await adminFetch(`/api/contact/${message.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error((await res.json()).error);
      setMessages((prev) => prev && prev.filter(({ id }) => id !== message.id));
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Could not delete the message.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-bold uppercase tracking-wider text-white">
          Contact Form Messages
        </h3>
        <button
          onClick={load}
          className="flex items-center gap-1.5 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 text-xs px-3.5 py-2 rounded-xl transition-all cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>

      {error && (
        <p role="alert" className="bg-red-950/20 border border-red-900/50 text-red-400 text-xs py-3 px-4 rounded-xl">
          {error}
        </p>
      )}

      {!messages ? (
        !error && <p className="py-20 text-center text-sm text-neutral-500">Loading messages...</p>
      ) : messages.length === 0 ? (
        <p className="py-20 text-center text-neutral-500 bg-neutral-950/80 border border-neutral-900 rounded-2xl">
          No messages yet. Anything sent from the Contact page appears here.
        </p>
      ) : (
        <ul className="space-y-4">
          {messages.map((message) => (
            <li key={message.id} className="bg-neutral-950/80 border border-neutral-900 rounded-2xl p-6">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <p className="font-semibold text-white">{message.name}</p>
                  <p className="text-xs text-neutral-400 mt-0.5 break-all">{message.email}</p>
                </div>
                <time dateTime={message.createdAt} className="text-xs text-neutral-500">
                  {new Date(message.createdAt).toLocaleString("en-GB", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </time>
              </div>
              <p className="text-sm text-neutral-300 leading-relaxed whitespace-pre-line wrap-break-word mt-4">
                {message.message}
              </p>
              <div className="flex gap-2 mt-5">
                <a
                  href={`mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent("Your message to MyWay Restaurant")}`}
                  className="flex items-center gap-1.5 bg-gold-500 hover:bg-gold-400 text-black text-xs font-bold px-4 py-2 rounded-xl transition-all"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Reply
                </a>
                <button
                  onClick={() => handleDelete(message)}
                  className="flex items-center gap-1.5 bg-neutral-900 hover:bg-red-600 text-neutral-300 hover:text-white text-xs px-4 py-2 rounded-xl transition-all cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
