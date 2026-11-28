"use client";

import { useEffect, useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";

interface HelpfulFeedbackProps {
  slug: string;
}

export function HelpfulFeedback({ slug }: HelpfulFeedbackProps) {
  const storageKey = `bytefixer_helpful_${slug}`;
  const [voted, setVoted] = useState<"yes" | "no" | null>(null);
  const [counts, setCounts] = useState<{ yes: number; no: number }>({
    yes: 0,
    no: 0,
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const saved = localStorage.getItem(storageKey);
        if (active && (saved === "yes" || saved === "no")) {
          setVoted(saved);
        }
      } catch {
        // Ignore storage errors
      }

      try {
        const res = await fetch(`/api/helpful?slug=${encodeURIComponent(slug)}`);
        const data = res.ok ? await res.json() : null;
        if (
          active &&
          data &&
          typeof data.yes === "number" &&
          typeof data.no === "number"
        ) {
          setCounts({ yes: data.yes, no: data.no });
        }
      } catch {
        // API may not be configured yet in local preview
      }
    }

    void init();
    return () => {
      active = false;
    };
  }, [slug, storageKey]);

  async function handleVote(choice: "yes" | "no") {
    if (voted || submitting) return;
    setSubmitting(true);
    setVoted(choice);
    setCounts((prev) => ({
      ...prev,
      [choice]: prev[choice] + 1,
    }));

    try {
      localStorage.setItem(storageKey, choice);
      await fetch("/api/helpful", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, vote: choice }),
      });
    } catch {
      // Keep optimistic local vote if offline
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-[12px] border border-border bg-background p-5 sm:flex-row sm:items-center">
      <div>
        <p className="font-heading text-base font-bold text-foreground">
          Was this guide helpful?
        </p>
        <p className="text-sm text-muted">
          {voted
            ? "Thank you! Your feedback has been saved."
            : "Your 1-click feedback helps us write better troubleshooting guides."}
        </p>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          disabled={Boolean(voted) || submitting}
          onClick={() => handleVote("yes")}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-[8px] border px-4 text-sm font-semibold transition-colors cursor-pointer disabled:cursor-default ${
            voted === "yes"
              ? "border-success bg-success/10 text-success"
              : "border-border bg-surface text-foreground hover:border-success hover:text-success"
          }`}
        >
          <ThumbsUp className="h-4 w-4" aria-hidden="true" />
          <span>Yes ({counts.yes})</span>
        </button>

        <button
          type="button"
          disabled={Boolean(voted) || submitting}
          onClick={() => handleVote("no")}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-[8px] border px-4 text-sm font-semibold transition-colors cursor-pointer disabled:cursor-default ${
            voted === "no"
              ? "border-danger bg-danger/10 text-danger"
              : "border-border bg-surface text-foreground hover:border-danger hover:text-danger"
          }`}
        >
          <ThumbsDown className="h-4 w-4" aria-hidden="true" />
          <span>No ({counts.no})</span>
        </button>
      </div>
    </div>
  );
}

