"use client";

import { useState } from "react";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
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
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website, turnstileToken }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "error", message: data.error || "Something went wrong." });
        return;
      }
      setEmail("");
      setStatus({ type: "success", message: data.message });
    } catch {
      setStatus({ type: "error", message: "Network error. Please try again." });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-3">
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

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address..."
          className="min-h-[44px] flex-1 rounded-[8px] border border-border bg-surface px-3.5 text-sm text-foreground placeholder:text-muted"
        />
        <button
          type="submit"
          disabled={status.type === "loading"}
          className="min-h-[44px] rounded-[8px] bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover transition-colors cursor-pointer disabled:opacity-50"
        >
          {status.type === "loading" ? "Wait..." : "Subscribe"}
        </button>
      </div>

      <TurnstileWidget onVerify={setTurnstileToken} />

      {status.type === "success" && (
        <p className="text-sm font-medium text-success">{status.message}</p>
      )}
      {status.type === "error" && (
        <p className="text-sm font-medium text-danger">{status.message}</p>
      )}
    </form>
  );
}

