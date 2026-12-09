"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";
import { Button } from "@/components/ui/Button";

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
        setStatus({
          type: "error",
          message: data.error || "Something went wrong.",
        });
        return;
      }
      setName("");
      setEmail("");
      setMessage("");
      setStatus({ type: "success", message: data.message });
    } catch {
      setStatus({
        type: "error",
        message: "Network error. Please try again.",
      });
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
          <label
            htmlFor="contact-name"
            className="block text-sm font-semibold text-foreground"
          >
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
            className="mt-1.5 min-h-[48px] w-full rounded-[8px] border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted"
          />
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="block text-sm font-semibold text-foreground"
          >
            Email <span className="text-danger">*</span>
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 min-h-[48px] w-full rounded-[8px] border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block text-sm font-semibold text-foreground"
        >
          Message <span className="text-danger">*</span>
        </label>
        <textarea
          id="contact-message"
          required
          minLength={10}
          maxLength={2000}
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Write your question, feedback, or inquiry..."
          className="mt-1.5 min-h-[120px] w-full rounded-[8px] border border-border bg-background p-3.5 text-sm text-foreground placeholder:text-muted"
        />
        <p className="mt-1 text-right text-sm text-muted">
          {message.length}/2000
        </p>
      </div>

      <TurnstileWidget onVerify={setTurnstileToken} />

      {status.type === "success" && (
        <p className="flex items-center gap-2 rounded-[8px] border border-success/30 bg-success-soft px-3.5 py-2.5 text-sm font-medium text-success">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{status.message}</span>
        </p>
      )}
      {status.type === "error" && (
        <p className="flex items-center gap-2 rounded-[8px] border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-sm font-medium text-danger">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{status.message}</span>
        </p>
      )}

      <Button type="submit" loading={status.type === "loading"}>
        {status.type === "loading" ? "Sending..." : "Send Message"}
      </Button>
    </form>
  );
}
