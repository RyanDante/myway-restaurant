"use client";

import React, { useState } from "react";
import { SuccessDialog } from "@/components/ui/SuccessDialog";
import { contactSchema, type ContactInput } from "@/lib/validations";

const EMPTY: ContactInput = { name: "", email: "", message: "" };

const FIELD =
  "w-full bg-black/50 border border-neutral-800 focus:border-gold-500 text-white rounded px-4 py-2.5 outline-none transition-colors text-sm";
const LABEL = "block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1";

export function ContactForm() {
  const [formData, setFormData] = useState(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof ContactInput, string>>>({});
  const [errorMessage, setErrorMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const contactUrl = new FormData(e.currentTarget).get("contactUrl");
    setErrorMessage("");

    const result = contactSchema.safeParse(formData);
    if (!result.success) {
      const { fieldErrors } = result.error.flatten();
      setErrors({
        name: fieldErrors.name?.[0],
        email: fieldErrors.email?.[0],
        message: fieldErrors.message?.[0],
      });
      return;
    }

    setIsSending(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...result.data, contactUrl }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setErrorMessage(data?.error || "Sorry, we could not send your message. Please try again.");
        return;
      }
      setSentTo(result.data.email);
      setShowSuccess(true);
      setFormData(EMPTY);
    } catch {
      setErrorMessage("We could not reach the website. Check your connection and try again.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Bot trap: hidden from people and screen readers, must stay empty */}
        <div className="hidden" aria-hidden="true">
          <input type="text" name="contactUrl" tabIndex={-1} autoComplete="off" />
        </div>

        <div>
          <label htmlFor="contact-name" className={LABEL}>
            Your Name
          </label>
          <input
            type="text"
            id="contact-name"
            name="name"
            autoComplete="name"
            value={formData.name}
            onChange={handleChange}
            className={FIELD}
            placeholder="John Doe"
            required
          />
          {errors.name && <p className="text-xs text-rose-400 mt-1">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="contact-email" className={LABEL}>
            Email Address
          </label>
          <input
            type="email"
            id="contact-email"
            name="email"
            autoComplete="email"
            value={formData.email}
            onChange={handleChange}
            className={FIELD}
            placeholder="johndoe@example.com"
            required
          />
          {errors.email && <p className="text-xs text-rose-400 mt-1">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="contact-message" className={LABEL}>
            Message
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={4}
            value={formData.message}
            onChange={handleChange}
            className={`${FIELD} resize-none`}
            placeholder="Write your message here..."
            required
          />
          {errors.message && <p className="text-xs text-rose-400 mt-1">{errors.message}</p>}
        </div>

        {errorMessage && (
          <p
            role="alert"
            className="p-3 bg-rose-950/50 border border-rose-500/30 text-rose-300 rounded text-sm text-center"
          >
            {errorMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={isSending}
          className="w-full bg-gold-500 hover:bg-gold-600 disabled:bg-neutral-800 disabled:text-neutral-400 text-black py-3 rounded font-semibold text-xs tracking-widest uppercase transition-colors cursor-pointer"
        >
          {isSending ? "Sending..." : "Send Inquiry"}
        </button>
      </form>

      <SuccessDialog
        open={showSuccess}
        onClose={() => setShowSuccess(false)}
        badge="Message sent"
        title="Message Received"
        description={
          <>
            Thank you for writing to MyWay. We will reply to{" "}
            <span className="font-semibold text-white wrap-break-word">{sentTo}</span>.
          </>
        }
      />
    </>
  );
}
