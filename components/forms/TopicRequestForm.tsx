"use client";

import { useState } from "react";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";

export function TopicRequestForm() {
  const [name, setName] = useState("");
  const [topic, setTopic] = useState("");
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
      const res = await fetch("/api/topic-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, topic, website, turnstileToken }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "error", message: data.error || "Something went wrong." });
        return;
      }
      setName("");
      setTopic("");
      setStatus({ type: "success", message: data.message });
    } catch {
      setStatus({ type: "error", message: "Network error. Please try again." });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-3">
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

      <div>
        <label htmlFor="topic-name" className="sr-only">
          Name (optional)
        </label>
        <input
          id="topic-name"
          type="text"
          maxLength={60}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name (optional)"
          className="min-h-[44px] w-full rounded-[8px] border border-border bg-surface px-3.5 text-sm text-foreground placeholder:text-muted"
        />
      </div>

      <div>
        <label htmlFor="topic-text" className="sr-only">
          Topic ya tech problem likhein
        </label>
        <textarea
          id="topic-text"
          required
          minLength={5}
          maxLength={500}
          rows={3}
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Describe your tech issue or topic (e.g. Laptop Wi-Fi keeps disconnecting)..."
          className="w-full rounded-[8px] border border-border bg-surface p-3.5 text-sm text-foreground placeholder:text-muted"
        />
      </div>

      <TurnstileWidget onVerify={setTurnstileToken} />

      {status.type === "success" && (
        <p className="text-sm font-medium text-success">{status.message}</p>
      )}
      {status.type === "error" && (
        <p className="text-sm font-medium text-danger">{status.message}</p>
      )}

      <button
        type="submit"
        disabled={status.type === "loading"}
        className="min-h-[44px] rounded-[8px] bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover transition-colors cursor-pointer disabled:opacity-50"
      >
        {status.type === "loading" ? "Submitting..." : "Submit Topic Request"}
      </button>
    </form>
  );
}

