"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";
import { Button } from "@/components/ui/Button";

export function TopicRequestForm() {
  const [expanded, setExpanded] = useState(false);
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
    if (!expanded) {
      setExpanded(true);
      return;
    }

    setStatus({ type: "loading" });

    try {
      const res = await fetch("/api/topic-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, topic, website, turnstileToken }),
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
      setTopic("");
      setStatus({ type: "success", message: data.message });
    } catch {
      setStatus({
        type: "error",
        message: "Network error. Please try again.",
      });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4">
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

      {!expanded ? (
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <label htmlFor="topic-quick-input" className="sr-only">
            Describe your tech issue or topic
          </label>
          <input
            id="topic-quick-input"
            type="text"
            value={topic}
            onFocus={() => setExpanded(true)}
            onChange={(e) => {
              setTopic(e.target.value);
              setExpanded(true);
            }}
            placeholder="Describe your tech issue or topic..."
            className="min-h-[48px] flex-1 rounded-[8px] border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted"
          />
          <Button
            type="button"
            onClick={() => setExpanded(true)}
            className="min-h-[48px] shrink-0"
          >
            Request
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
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
              className="min-h-[48px] w-full rounded-[8px] border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted"
            />
          </div>

          <div>
            <label htmlFor="topic-text" className="sr-only">
              Describe your tech issue or topic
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
              className="min-h-[96px] w-full rounded-[8px] border border-border bg-background p-3.5 text-sm text-foreground placeholder:text-muted"
            />
            <p className="mt-1 text-right text-sm text-muted">
              {topic.length}/500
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

          <div className="flex flex-wrap items-center gap-2.5">
            <Button type="submit" loading={status.type === "loading"}>
              {status.type === "loading" ? "Submitting..." : "Submit Topic Request"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setExpanded(false)}
              className="min-h-[44px]"
            >
              Collapse
            </Button>
          </div>
        </div>
      )}
    </form>
  );
}
