"use client";

import { useState } from "react";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [status, setStatus] = useState<{
    type: "idle" | "loading" | "success" | "error";
    message?: string;
  }>({ type: "idle" });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus({ type: "loading" });

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, website, turnstileToken }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "error", message: data.error || "Something went wrong." });
        return;
      }
      setName("");
      setEmail("");
      setMessage("");
      setStatus({ type: "success", message: data.message });
    } catch {
      setStatus({ type: "error", message: "Network error. Please try again." });
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-[12px] border border-border bg-surface p-6"
    >
      <div className="hidden" aria-hidden="true">
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="block text-sm font-medium text-foreground">
            Name <span className="text-danger">*</span>
          </label>
          <input
            id="contact-name"
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="mt-1.5 min-h-[44px] w-full rounded-[8px] border border-border bg-background px-3.5 text-sm text-foreground"
          />
        </div>

        <div>
          <label htmlFor="contact-email" className="block text-sm font-medium text-foreground">
            Email <span className="text-danger">*</span>
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 min-h-[44px] w-full rounded-[8px] border border-border bg-background px-3.5 text-sm text-foreground"
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-sm font-medium text-foreground">
          Message <span className="text-danger">*</span>
        </label>
        <textarea
          id="contact-message"
          required
          minLength={10}
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Write your question, feedback, or inquiry..."
          className="mt-1.5 w-full rounded-[8px] border border-border bg-background p-3.5 text-sm text-foreground"
        />
      </div>

      <TurnstileWidget onVerify={setTurnstileToken} />

      {status.type === "success" && (
        <p className="rounded-[8px] border border-green-200 bg-green-50 px-3.5 py-2.5 text-sm font-medium text-success">
          {status.message}
        </p>
      )}
      {status.type === "error" && (
        <p className="rounded-[8px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-danger">
          {status.message}
        </p>
      )}

      <button
        type="submit"
        disabled={status.type === "loading"}
        className="min-h-[44px] rounded-[8px] bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover transition-colors cursor-pointer disabled:opacity-50"
      >
        {status.type === "loading" ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}

