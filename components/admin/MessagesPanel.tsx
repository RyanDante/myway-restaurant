"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Mail } from "lucide-react";
import { adminApi, errorText } from "@/lib/admin-session";
import { receivedAt } from "@/lib/bookings";
import type { ContactMessage } from "@/types";
import { Button, buttonClass, Loading, Notice, PageTitle } from "./ui";

export function MessagesPanel() {
  const [messages, setMessages] = useState<ContactMessage[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const { data } = await adminApi<{ data: ContactMessage[] }>("/api/contact");
      setMessages(data);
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

  const remove = async (message: ContactMessage) => {
    if (!confirm(`Permanently delete the message from ${message.name}?`)) return;
    try {
      await adminApi(`/api/contact/${message.id}`, "DELETE");
      setMessages((all) => all && all.filter(({ id }) => id !== message.id));
    } catch (reason) {
      setError(errorText(reason));
    }
  };

  return (
    <div>
      <PageTitle action={<Button onClick={load}>Refresh</Button>}>Messages</PageTitle>
      {error && (
        <div className="mt-6">
          <Notice action={<Button onClick={load}>Try again</Button>}>{error}</Notice>
        </div>
      )}
      {!messages && !error && <Loading>Loading messages...</Loading>}
      {messages?.length === 0 && (
        <p className="py-16 text-center text-dusk">No messages yet. Anything sent from the Contact page appears here.</p>
      )}
      {messages && messages.length > 0 && (
        <ul className="mt-6 border-t border-rule">
          {messages.map((message) => (
            <li key={message.id} className="border-b border-rule py-5">
              <h2 className="font-serif text-xl wrap-break-word">{message.name}</h2>
              <p className="text-sm text-dusk wrap-break-word">
                {message.email}
                <br />
                Sent {receivedAt(message.createdAt)}
              </p>
              <p className="mt-3 max-w-prose whitespace-pre-line wrap-break-word">{message.message}</p>
              <div className="mt-4 flex gap-2">
                <a
                  href={`mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent("Your message to MyWay Restaurant")}`}
                  className={buttonClass("primary")}
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Reply
                </a>
                <Button kind="danger" onClick={() => remove(message)}>
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
