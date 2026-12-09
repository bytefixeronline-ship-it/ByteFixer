"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  MessageSquare,
  Reply,
  ShieldCheck,
} from "lucide-react";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";
import { Button } from "@/components/ui/Button";

export interface PublicComment {
  id: string;
  post_slug: string;
  name: string;
  content: string;
  parent_id: string | null;
  is_admin_reply: boolean;
  created_at: string;
}

interface CommentsSectionProps {
  postSlug: string;
  initialComments: PublicComment[];
}

function formatRelativeDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate.slice(0, 10);
  const diffDays = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 30) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function CommentsSection({
  postSlug,
  initialComments,
}: CommentsSectionProps) {
  const [comments] = useState<PublicComment[]>(initialComments);
  const [replyTo, setReplyTo] = useState<{ id: string; name: string } | null>(
    null
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [content, setContent] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [turnstileToken, setTurnstileToken] = useState("");
  const [status, setStatus] = useState<{
    type: "idle" | "submitting" | "success" | "error";
    message?: string;
  }>({ type: "idle" });

  const topLevel = comments.filter((c) => !c.parent_id);
  const repliesByParent = new Map<string, PublicComment[]>();
  for (const c of comments) {
    if (c.parent_id) {
      const list = repliesByParent.get(c.parent_id) ?? [];
      list.push(c);
      repliesByParent.set(c.parent_id, list);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus({ type: "submitting" });

    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postSlug,
          name,
          email,
          content,
          parentId: replyTo?.id ?? null,
          turnstileToken,
          website,
        }),
      });

      const data = (await res.json()) as {
        success?: boolean;
        message?: string;
        error?: string;
      };

      if (!res.ok) {
        setStatus({
          type: "error",
          message: data.error || "Failed to submit comment.",
        });
        return;
      }

      setName("");
      setEmail("");
      setContent("");
      setReplyTo(null);
      setStatus({
        type: "success",
        message: "Thanks! Your comment will appear after moderation.",
      });
    } catch {
      setStatus({
        type: "error",
        message: "Network error. Please try again.",
      });
    }
  }

  return (
    <section
      id="comments"
      aria-labelledby="comments-heading"
      className="mt-12 border-t border-border pt-10"
    >
      <h2
        id="comments-heading"
        className="flex items-center gap-2 font-heading text-[26px] font-bold text-foreground sm:text-[30px]"
      >
        <MessageSquare className="h-5 w-5 text-primary" aria-hidden="true" />
        <span>Comments &amp; Questions ({comments.length})</span>
      </h2>

      {/* Approved Comments List */}
      <div className="mt-6 space-y-4">
        {topLevel.length === 0 ? (
          <p className="rounded-[12px] border border-border bg-surface p-5 text-sm text-muted">
            No comments yet. Have a question? Ask below!
          </p>
        ) : (
          topLevel.map((comment) => {
            const replies = repliesByParent.get(comment.id) ?? [];
            const initial = comment.name.trim().charAt(0).toUpperCase() || "?";
            return (
              <div
                key={comment.id}
                className="rounded-[12px] border border-border bg-background p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft font-heading text-sm font-bold text-primary">
                      {initial}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-heading text-sm font-bold text-foreground">
                        {comment.name}
                      </span>
                      {comment.is_admin_reply && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          Author
                        </span>
                      )}
                    </div>
                  </div>
                  <time
                    dateTime={comment.created_at}
                    className="text-sm text-muted"
                  >
                    {formatRelativeDate(comment.created_at)}
                  </time>
                </div>

                <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-foreground">
                  {comment.content}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setReplyTo({ id: comment.id, name: comment.name });
                    document
                      .getElementById("comment-form")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-primary hover:underline cursor-pointer"
                >
                  <Reply className="h-4 w-4" aria-hidden="true" />
                  Reply
                </button>

                {/* 1-Level Nested Replies */}
                {replies.length > 0 && (
                  <div className="mt-3 space-y-3 border-l-2 border-primary/40 pl-4">
                    {replies.map((reply) => {
                      const replyInitial =
                        reply.name.trim().charAt(0).toUpperCase() || "?";
                      return (
                        <div
                          key={reply.id}
                          className="rounded-[10px] border border-border bg-surface p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-soft font-heading text-xs font-bold text-primary">
                                {replyInitial}
                              </span>
                              <span className="font-heading text-sm font-bold text-foreground">
                                {reply.name}
                              </span>
                              {reply.is_admin_reply && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
                                  <ShieldCheck
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  Author
                                </span>
                              )}
                            </div>
                            <time
                              dateTime={reply.created_at}
                              className="text-sm text-muted"
                            >
                              {formatRelativeDate(reply.created_at)}
                            </time>
                          </div>
                          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground sm:text-base">
                            {reply.content}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Comment Form */}
      <form
        id="comment-form"
        onSubmit={handleSubmit}
        className="mt-8 rounded-[12px] border border-border bg-surface p-5 sm:p-6"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-heading text-[21px] font-bold text-foreground sm:text-[24px]">
            {replyTo
              ? `Reply to ${replyTo.name}`
              : "Leave a Comment or Question"}
          </h3>
          {replyTo && (
            <button
              type="button"
              onClick={() => setReplyTo(null)}
              className="min-h-[44px] text-sm font-semibold text-danger hover:underline cursor-pointer"
            >
              Cancel Reply
            </button>
          )}
        </div>

        {/* Honeypot */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="comment-website">Website</label>
          <input
            id="comment-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="comment-name"
              className="block text-sm font-semibold text-foreground"
            >
              Name <span className="text-danger">*</span>
            </label>
            <input
              id="comment-name"
              type="text"
              required
              minLength={2}
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="mt-1.5 min-h-[48px] w-full rounded-[8px] border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted"
            />
          </div>

          <div>
            <label
              htmlFor="comment-email"
              className="block text-sm font-semibold text-foreground"
            >
              Email (Optional — never shown publicly)
            </label>
            <input
              id="comment-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="For reply notifications (optional)"
              className="mt-1.5 min-h-[48px] w-full rounded-[8px] border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted"
            />
          </div>
        </div>

        <div className="mt-4">
          <label
            htmlFor="comment-content"
            className="block text-sm font-semibold text-foreground"
          >
            Comment <span className="text-danger">*</span>
          </label>
          <textarea
            id="comment-content"
            required
            minLength={3}
            maxLength={1000}
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your question or feedback (max 1000 characters)..."
            className="mt-1.5 min-h-[112px] w-full rounded-[8px] border border-border bg-background p-3.5 text-sm text-foreground placeholder:text-muted"
          />
          <p className="mt-1 text-right text-sm text-muted">
            {content.length}/1000
          </p>
        </div>

        <TurnstileWidget onVerify={setTurnstileToken} />

        {status.type === "success" && (
          <p className="mt-3 flex items-center gap-2 rounded-[8px] border border-success/30 bg-success-soft px-3.5 py-2.5 text-sm font-medium text-success">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{status.message}</span>
          </p>
        )}

        {status.type === "error" && (
          <p className="mt-3 flex items-center gap-2 rounded-[8px] border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-sm font-medium text-danger">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{status.message}</span>
          </p>
        )}

        <Button
          type="submit"
          loading={status.type === "submitting"}
          className="mt-4"
        >
          {status.type === "submitting" ? "Submitting..." : "Post Comment"}
        </Button>
      </form>
    </section>
  );
}
