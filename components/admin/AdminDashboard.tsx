"use client";

import { useEffect, useState } from "react";
import { Check, FileText, LogOut, MessageSquare, Reply, ThumbsUp, Trash2 } from "lucide-react";
import { BlogEditor } from "@/components/admin/BlogEditor";

interface AdminComment {
  id: string;
  post_slug: string;
  name: string;
  email: string | null;
  content: string;
  parent_id: string | null;
  approved: boolean;
  is_admin_reply: boolean;
  created_at: string;
}

interface HelpfulRow {
  post_slug: string;
  yes_count: number;
  no_count: number;
}

interface TopicRequestRow {
  id: string;
  name: string | null;
  topic: string;
  created_at: string;
}

export function AdminDashboard({
  initialAuthenticated,
}: {
  initialAuthenticated: boolean;
}) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [comments, setComments] = useState<AdminComment[]>([]);
  const [helpful, setHelpful] = useState<HelpfulRow[]>([]);
  const [topicRequests, setTopicRequests] = useState<TopicRequestRow[]>([]);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"blogs" | "comments">("blogs");

  async function loadDashboard() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/comments");
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setComments(data.comments ?? []);
        setHelpful(data.helpful ?? []);
        setTopicRequests(data.topicRequests ?? []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!authenticated) return;
    let active = true;

    fetch("/api/admin/comments")
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          setAuthenticated(false);
          return;
        }
        if (res.ok) {
          const data = await res.json();
          if (!active) return;
          setComments(data.comments ?? []);
          setHelpful(data.helpful ?? []);
          setTopicRequests(data.topicRequests ?? []);
        }
      })
      .catch(() => {
        // Ignore network errors on initial load
      });

    return () => {
      active = false;
    };
  }, [authenticated]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      setAuthenticated(true);
      setPassword("");
    } else {
      const data = await res.json();
      setLoginError(data.error || "Login failed");
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
  }

  async function approveComment(id: string) {
    const res = await fetch("/api/admin/comments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "approve", id }),
    });
    if (res.ok) void loadDashboard();
  }

  async function deleteComment(id: string) {
    const res = await fetch(`/api/admin/comments?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) void loadDashboard();
  }

  async function submitReply(parent: AdminComment) {
    if (!replyText.trim()) return;
    const res = await fetch("/api/admin/comments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "reply",
        parentId: parent.id,
        postSlug: parent.post_slug,
        content: replyText,
      }),
    });
    if (res.ok) {
      setReplyingTo(null);
      setReplyText("");
      void loadDashboard();
    }
  }

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-md rounded-[12px] border border-border bg-surface p-6 sm:p-8">
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Admin Login
        </h1>
        <p className="mt-1 text-sm text-muted">
          Comments moderate aur feedback dekhne ke liye login karein.
        </p>

        <form onSubmit={handleLogin} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-medium text-foreground"
            >
              Admin Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-[8px] border border-border bg-background px-3.5 text-sm text-foreground"
            />
          </div>

          {loginError && (
            <p className="text-sm font-medium text-danger">{loginError}</p>
          )}

          <button
            type="submit"
            className="min-h-[44px] w-full rounded-[8px] bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-hover cursor-pointer"
          >
            Login
          </button>
        </form>
      </div>
    );
  }

  const pendingComments = comments.filter((c) => !c.approved);
  const approvedComments = comments.filter((c) => c.approved);

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-extrabold text-foreground">
            ByteFixer Admin Panel
          </h1>
          <p className="text-sm text-muted">
            {pendingComments.length} pending comments • {topicRequests.length} topic requests
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] border border-border bg-background px-4 text-sm font-medium text-foreground hover:bg-surface cursor-pointer"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Logout
        </button>
      </div>

      {loading && <p className="text-sm text-muted">Refreshing data...</p>}

      {/* Admin Section Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-4">
        <button
          type="button"
          onClick={() => setActiveTab("blogs")}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-[8px] px-4 text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "blogs"
              ? "bg-primary text-on-primary"
              : "border border-border bg-background text-foreground hover:bg-surface"
          }`}
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          Write &amp; Manage Blogs
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("comments")}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-[8px] px-4 text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "comments"
              ? "bg-primary text-on-primary"
              : "border border-border bg-background text-foreground hover:bg-surface"
          }`}
        >
          <MessageSquare className="h-4 w-4" aria-hidden="true" />
          Comments &amp; Feedback ({pendingComments.length})
        </button>
      </div>

      {activeTab === "blogs" ? (
        <BlogEditor />
      ) : (
        <div className="space-y-10">

      {/* Pending Comments */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-foreground">
          <MessageSquare className="h-5 w-5 text-accent" aria-hidden="true" />
          Pending Comments ({pendingComments.length})
        </h2>

        {pendingComments.length === 0 ? (
          <p className="rounded-[12px] border border-border bg-surface p-5 text-sm text-muted">
            Koi pending comment nahi hai.
          </p>
        ) : (
          <div className="space-y-4">
            {pendingComments.map((c) => (
              <div
                key={c.id}
                className="rounded-[12px] border border-warning/30 bg-warning-soft p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                  <span>
                    <strong className="text-foreground">{c.name}</strong>{" "}
                    {c.email ? `(${c.email})` : ""} •{" "}
                    <span className="font-mono">{c.post_slug}</span>
                  </span>
                  <span>{c.created_at.slice(0, 16).replace("T", " ")}</span>
                </div>
                <p className="mt-2 text-sm text-foreground">{c.content}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => approveComment(c.id)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[8px] bg-success px-3.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplyingTo(c.id)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[8px] bg-primary px-3.5 text-xs font-semibold text-on-primary cursor-pointer"
                  >
                    <Reply className="h-3.5 w-3.5" aria-hidden="true" />
                    Reply &amp; Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteComment(c.id)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[8px] bg-danger px-3.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete
                  </button>
                </div>

                {replyingTo === c.id && (
                  <div className="mt-4 space-y-2 border-t border-border pt-3">
                    <textarea
                      rows={3}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Author reply likhein..."
                      className="w-full rounded-[8px] border border-border bg-background p-3 text-sm"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => submitReply(c)}
                        className="min-h-[40px] rounded-[8px] bg-primary px-4 text-xs font-semibold text-on-primary cursor-pointer"
                      >
                        Send Reply
                      </button>
                      <button
                        type="button"
                        onClick={() => setReplyingTo(null)}
                        className="min-h-[40px] rounded-[8px] border border-border bg-background px-4 text-xs font-medium cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent Approved Comments */}
      <section className="space-y-4">
        <h2 className="font-heading text-xl font-bold text-foreground">
          Approved Comments ({approvedComments.length})
        </h2>
        <div className="space-y-3">
          {approvedComments.slice(0, 15).map((c) => (
            <div
              key={c.id}
              className="flex flex-col justify-between gap-3 rounded-[12px] border border-border bg-background p-4 sm:flex-row sm:items-center"
            >
              <div>
                <p className="text-xs text-muted">
                  <strong className="text-foreground">{c.name}</strong> on{" "}
                  <span className="font-mono">{c.post_slug}</span>
                </p>
                <p className="mt-1 text-sm text-foreground">{c.content}</p>
              </div>
              <button
                type="button"
                onClick={() => deleteComment(c.id)}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-[8px] border border-border px-3 text-xs font-medium text-danger hover:bg-danger-soft cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Delete
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Helpful Feedback + Topic Requests */}
      <div className="grid gap-8 lg:grid-cols-2">
        <section className="rounded-[12px] border border-border bg-background p-5">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-foreground">
            <ThumbsUp className="h-4 w-4 text-primary" aria-hidden="true" />
            Helpful Feedback Counts
          </h2>
          {helpful.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Abhi koi votes nahi aaye.</p>
          ) : (
            <ul className="mt-3 divide-y divide-border text-sm">
              {helpful.map((h) => (
                <li key={h.post_slug} className="flex justify-between py-2.5">
                  <span className="font-mono text-xs text-foreground">
                    {h.post_slug}
                  </span>
                  <span className="text-xs font-semibold">
                    👍 {h.yes_count} / 👎 {h.no_count}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-[12px] border border-border bg-background p-5">
          <h2 className="font-heading text-lg font-bold text-foreground">
            Topic Requests ({topicRequests.length})
          </h2>
          {topicRequests.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Abhi koi topic request nahi hai.</p>
          ) : (
            <ul className="mt-3 divide-y divide-border text-sm">
              {topicRequests.map((t) => (
                <li key={t.id} className="py-2.5">
                  <p className="font-medium text-foreground">{t.topic}</p>
                  <p className="text-xs text-muted">
                    By {t.name || "Anonymous"} • {t.created_at.slice(0, 10)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
        </div>
      )}
    </div>
  );
}

