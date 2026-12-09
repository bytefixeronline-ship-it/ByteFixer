"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ThumbsDown, ThumbsUp } from "lucide-react";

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
        // Ignore offline errors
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
    <div className="mt-8 rounded-[12px] border border-border bg-surface p-6 text-center">
      <p className="font-heading text-lg font-bold text-foreground">
        Was this guide helpful?
      </p>

      {voted ? (
        <p className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-full bg-success-soft px-3.5 py-1 text-sm font-medium text-success">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          Thank you! Your feedback has been saved.
        </p>
      ) : (
        <p className="mt-1 text-sm text-muted">
          Let us know if this solved your problem.
        </p>
      )}

      <div className="mt-4 flex items-center justify-center gap-3">
        <button
          type="button"
          disabled={Boolean(voted) || submitting}
          onClick={() => handleVote("yes")}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-[8px] border px-5 text-sm font-semibold transition-colors duration-150 cursor-pointer disabled:cursor-default ${
            voted === "yes"
              ? "border-success bg-success-soft text-success"
              : "border-border bg-background text-foreground hover:border-success hover:bg-success-soft hover:text-success"
          }`}
        >
          <ThumbsUp className="h-4 w-4" aria-hidden="true" />
          <span>Yes ({counts.yes})</span>
        </button>

        <button
          type="button"
          disabled={Boolean(voted) || submitting}
          onClick={() => handleVote("no")}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-[8px] border px-5 text-sm font-semibold transition-colors duration-150 cursor-pointer disabled:cursor-default ${
            voted === "no"
              ? "border-danger bg-danger-soft text-danger"
              : "border-border bg-background text-foreground hover:border-danger hover:bg-danger-soft hover:text-danger"
          }`}
        >
          <ThumbsDown className="h-4 w-4" aria-hidden="true" />
          <span>No ({counts.no})</span>
        </button>
      </div>
    </div>
  );
}
