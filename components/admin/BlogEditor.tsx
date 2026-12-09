"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Edit3, ExternalLink, FilePlus2, ImagePlus, Plus, Trash2 } from "lucide-react";
import { slugifyTag } from "@/lib/tags";

interface FaqItem {
  question: string;
  answer: string;
}

interface EditorPost {
  title: string;
  slug: string;
  description: string;
  tags: string[];
  date?: string;
  updated?: string;
  image: string;
  imageAlt: string;
  quickAnswer: string;
  featured: boolean;
  draft: boolean;
  faq: FaqItem[];
  content: string;
}

const IMAGE_PRESETS = [
  { label: "Phone Storage Fix SVG", value: "/images/posts/phone-storage-full.svg" },
  { label: "Windows Laptop Fix SVG", value: "/images/posts/windows-laptop-slow.svg" },
  { label: "WhatsApp Backup Fix SVG", value: "/images/posts/whatsapp-backup-stuck.svg" },
];

function slugifyTitle(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

const EMPTY_FORM: EditorPost = {
  title: "",
  slug: "",
  description: "",
  tags: [],
  image: IMAGE_PRESETS[0].value,
  imageAlt: "",
  quickAnswer: "",
  featured: false,
  draft: false,
  faq: [{ question: "", answer: "" }],
  content: "## 1. Pehla Step\n\n1. Yahan step likhein\n2. Yahan doosra step likhein\n\n> [!TIP]\n> Yahan ek helpful Pro Tip likhein.",
};

export function BlogEditor() {
  const [posts, setPosts] = useState<EditorPost[]>([]);
  const [mode, setMode] = useState<"list" | "edit">("list");
  const [originalSlug, setOriginalSlug] = useState<string | undefined>(undefined);
  const [form, setForm] = useState<EditorPost>(EMPTY_FORM);
  const [tagsInput, setTagsInput] = useState("");
  const [slugLocked, setSlugLocked] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingInline, setUploadingInline] = useState(false);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const inlineInputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{
    type: "idle" | "saving" | "success" | "error";
    message?: string;
    savedSlug?: string;
  }>({ type: "idle" });

  async function fetchPosts() {
    const res = await fetch("/api/admin/posts");
    if (res.ok) {
      const data = await res.json();
      setPosts(data.posts ?? []);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/posts")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.posts) setPosts(data.posts);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  function startNewPost() {
    setOriginalSlug(undefined);
    setForm(EMPTY_FORM);
    setTagsInput("android, tips");
    setSlugLocked(false);
    setStatus({ type: "idle" });
    setMode("edit");
  }

  function startEditPost(post: EditorPost) {
    setOriginalSlug(post.slug);
    setForm({
      ...post,
      faq: post.faq.length > 0 ? post.faq : [{ question: "", answer: "" }],
    });
    setTagsInput(post.tags.join(", "));
    setSlugLocked(true);
    setStatus({ type: "idle" });
    setMode("edit");
  }

  async function handleDelete(slug: string) {
    if (!confirm(`Kya aap "${slug}" article delete karna chahte hain?`)) return;
    const res = await fetch(`/api/admin/posts?slug=${encodeURIComponent(slug)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      void fetchPosts();
    }
  }

  function insertSnippet(snippet: string) {
    setForm((prev) => ({
      ...prev,
      content: `${prev.content.trimEnd()}\n\n${snippet}`,
    }));
  }

  async function uploadImageFile(file: File): Promise<string | null> {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: fd,
    });
    const data = await res.json();
    if (!res.ok) {
      setStatus({
        type: "error",
        message: data.error || "Image upload fail ho gaya.",
      });
      return null;
    }
    return data.url as string;
  }

  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const url = await uploadImageFile(file);
      if (url) {
        setForm((prev) => ({ ...prev, image: url }));
      }
    } finally {
      setUploadingCover(false);
      e.target.value = "";
    }
  }

  async function handleInlineUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingInline(true);
    try {
      const url = await uploadImageFile(file);
      if (url) {
        insertSnippet(`![${file.name.replace(/\.[^.]+$/, "")}](${url})`);
      }
    } finally {
      setUploadingInline(false);
      e.target.value = "";
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus({ type: "saving" });

    const tagsArray = Array.from(
      new Set(
        tagsInput
          .split(",")
          .map((t) => slugifyTag(t))
          .filter(Boolean)
      )
    );
    setTagsInput(tagsArray.join(", "));

    try {
      const res = await fetch("/api/admin/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          tags: tagsArray,
          originalSlug,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({
          type: "error",
          message: data.error || "Save karne mein error aaya.",
        });
        return;
      }

      setOriginalSlug(data.slug);
      setSlugLocked(true);
      setStatus({
        type: "success",
        message: data.message,
        savedSlug: data.slug,
      });
      void fetchPosts();
    } catch {
      setStatus({ type: "error", message: "Network error." });
    }
  }

  if (mode === "list") {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-bold text-foreground">
              Manage Blog Articles ({posts.length})
            </h2>
            <p className="text-sm text-muted">
              Localhost par seedha naye `.mdx` articles likhein ya purane edit karein.
            </p>
          </div>
          <button
            type="button"
            onClick={startNewPost}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-hover cursor-pointer"
          >
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            New Article Likhein
          </button>
        </div>

        <div className="space-y-3">
          {posts.map((post) => (
            <div
              key={post.slug}
              className="flex flex-col justify-between gap-4 rounded-[12px] border border-border bg-background p-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {post.draft && (
                    <span className="rounded-full bg-warning-soft px-2.5 py-0.5 text-xs font-semibold text-warning">
                      Draft
                    </span>
                  )}
                  {post.featured && (
                    <span className="rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-semibold text-success">
                      Featured
                    </span>
                  )}
                </div>
                <h3 className="mt-1.5 font-heading text-base font-bold text-foreground">
                  {post.title}
                </h3>
                <p className="text-xs font-mono text-muted">
                  /blog/{post.slug} • Updated {post.updated}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                {!post.draft && (
                  <Link
                    href={`/blog/${post.slug}`}
                    target="_blank"
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-[8px] border border-border bg-surface px-3 text-xs font-medium text-foreground hover:border-primary"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    View
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => startEditPost(post)}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-[8px] border border-border bg-background px-3 text-xs font-medium text-foreground hover:border-primary cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(post.slug)}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-[8px] border border-border bg-background px-3 text-xs font-medium text-danger hover:bg-danger-soft cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <h2 className="font-heading text-xl font-bold text-foreground">
          {originalSlug ? `Editing: ${originalSlug}` : "Naya Blog Article Likhein"}
        </h2>
        <button
          type="button"
          onClick={() => setMode("list")}
          className="min-h-[40px] rounded-[8px] border border-border bg-background px-4 text-sm font-medium text-foreground hover:bg-surface cursor-pointer"
        >
          ← All Articles
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="post-title" className="block text-sm font-medium text-foreground">
            Title <span className="text-danger">*</span>
          </label>
          <input
            id="post-title"
            type="text"
            required
            value={form.title}
            onChange={(e) => {
              const title = e.target.value;
              setForm((prev) => ({
                ...prev,
                title,
                slug: slugLocked ? prev.slug : slugifyTitle(title),
              }));
            }}
            placeholder="e.g., Phone Ki Storage Full Ho Rahi Hai? 7 Solutions"
            className="mt-1.5 min-h-[44px] w-full rounded-[8px] border border-border bg-background px-3.5 text-sm"
          />
        </div>

        <div>
          <label htmlFor="post-slug" className="block text-sm font-medium text-foreground">
            URL Slug <span className="text-danger">*</span>
          </label>
          <input
            id="post-slug"
            type="text"
            required
            value={form.slug}
            onChange={(e) => {
              setSlugLocked(true);
              setForm((prev) => ({ ...prev, slug: e.target.value.toLowerCase() }));
            }}
            placeholder="phone-storage-full-solutions"
            className="mt-1.5 min-h-[44px] w-full rounded-[8px] border border-border bg-background px-3.5 font-mono text-sm"
          />
        </div>
      </div>

      <div>
        <label htmlFor="post-tags" className="block text-sm font-medium text-foreground">
          Tags (comma separated)
        </label>
        <input
          id="post-tags"
          type="text"
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
          placeholder="android, storage-full, whatsapp"
          className="mt-1.5 min-h-[44px] w-full rounded-[8px] border border-border bg-background px-3.5 text-sm"
        />
        <p className="mt-1 text-xs text-muted">
          Use lowercase tags, e.g. whatsapp, android
        </p>
      </div>

      <div>
        <label htmlFor="post-desc" className="flex justify-between text-sm font-medium text-foreground">
          <span>SEO Meta Description (150–160 chars best)</span>
          <span className="text-xs text-muted">{form.description.length}/160</span>
        </label>
        <textarea
          id="post-desc"
          required
          rows={2}
          value={form.description}
          onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
          placeholder="Google search mein dikhne wala short Hinglish summary..."
          className="mt-1.5 w-full rounded-[8px] border border-border bg-background p-3 text-sm"
        />
      </div>

      <div>
        <label htmlFor="post-quick" className="block text-sm font-medium text-foreground">
          Quick Answer (10-Second Fix Box)
        </label>
        <textarea
          id="post-quick"
          rows={2}
          value={form.quickAnswer}
          onChange={(e) => setForm((prev) => ({ ...prev, quickAnswer: e.target.value }))}
          placeholder="Article ke sabse upar dikhne wala seedha solution..."
          className="mt-1.5 w-full rounded-[8px] border border-border bg-background p-3 text-sm"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="post-image" className="block text-sm font-medium text-foreground">
            Cover Image (Path ya Upload)
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              id="post-image"
              type="text"
              value={form.image}
              onChange={(e) => setForm((prev) => ({ ...prev, image: e.target.value }))}
              placeholder="/images/posts/cover.png"
              className="min-h-[44px] flex-1 rounded-[8px] border border-border bg-background px-3 font-mono text-sm"
            />
            <input
              ref={coverInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
              onChange={handleCoverUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploadingCover}
              onClick={() => coverInputRef.current?.click()}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-[8px] border border-border bg-surface px-3.5 text-xs font-semibold text-foreground hover:border-primary cursor-pointer disabled:opacity-50"
            >
              <ImagePlus className="h-4 w-4 text-primary" aria-hidden="true" />
              {uploadingCover ? "Uploading..." : "Upload"}
            </button>
          </div>
          {form.image && (
            <p className="mt-1 text-xs text-muted truncate">
              Selected: <span className="font-mono">{form.image}</span>
            </p>
          )}
        </div>

        <div>
          <label htmlFor="post-alt" className="block text-sm font-medium text-foreground">
            Image Alt Text
          </label>
          <input
            id="post-alt"
            type="text"
            value={form.imageAlt}
            onChange={(e) => setForm((prev) => ({ ...prev, imageAlt: e.target.value }))}
            placeholder="Cover image description for SEO"
            className="mt-1.5 min-h-[44px] w-full rounded-[8px] border border-border bg-background px-3.5 text-sm"
          />
        </div>
      </div>

      {/* Markdown Content + Quick Snippets */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="post-content" className="text-sm font-medium text-foreground">
            Article Content (Markdown) <span className="text-danger">*</span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            <input
              ref={inlineInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
              onChange={handleInlineUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploadingInline}
              onClick={() => inlineInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-[6px] border border-primary/40 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary hover:bg-primary/15 cursor-pointer disabled:opacity-50"
            >
              <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
              {uploadingInline ? "Uploading..." : "+ Upload Image"}
            </button>
            {[
              { label: "+ H2", code: "## Naya Section Heading" },
              { label: "+ Steps", code: "1. Pehla step\n2. Doosra step" },
              { label: "+ Tip Box", code: "> [!TIP]\n> Yahan pro tip likhein." },
              { label: "+ Warning", code: "> [!WARNING]\n> Yahan warning likhein." },
              { label: "+ Code", code: "```bash\n# Command yahan likhein\n```" },
            ].map((btn) => (
              <button
                key={btn.label}
                type="button"
                onClick={() => insertSnippet(btn.code)}
                className="rounded-[6px] border border-border bg-surface px-2.5 py-1 text-xs font-medium text-foreground hover:border-primary cursor-pointer"
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>
        <textarea
          id="post-content"
          required
          rows={14}
          value={form.content}
          onChange={(e) => setForm((prev) => ({ ...prev, content: e.target.value }))}
          className="mt-2 w-full rounded-[8px] border border-border bg-background p-3.5 font-mono text-sm leading-relaxed"
        />
      </div>

      {/* FAQ Builder */}
      <div className="rounded-[12px] border border-border bg-surface p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-heading text-sm font-bold text-foreground">
            FAQ Section (SEO Rich Snippets ke liye)
          </span>
          <button
            type="button"
            onClick={() =>
              setForm((prev) => ({
                ...prev,
                faq: [...prev.faq, { question: "", answer: "" }],
              }))
            }
            className="inline-flex items-center gap-1 rounded-[6px] border border-border bg-background px-2.5 py-1 text-xs font-semibold text-primary cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add FAQ
          </button>
        </div>

        {form.faq.map((item, idx) => (
          <div key={idx} className="grid gap-2 rounded-[8px] border border-border bg-background p-3 sm:grid-cols-2">
            <input
              type="text"
              value={item.question}
              onChange={(e) => {
                const next = [...form.faq];
                next[idx] = { ...next[idx], question: e.target.value };
                setForm((prev) => ({ ...prev, faq: next }));
              }}
              placeholder="Question..."
              className="min-h-[40px] rounded-[6px] border border-border px-3 text-sm"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={item.answer}
                onChange={(e) => {
                  const next = [...form.faq];
                  next[idx] = { ...next[idx], answer: e.target.value };
                  setForm((prev) => ({ ...prev, faq: next }));
                }}
                placeholder="Answer..."
                className="min-h-[40px] flex-1 rounded-[6px] border border-border px-3 text-sm"
              />
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    faq: prev.faq.filter((_, i) => i !== idx),
                  }))
                }
                aria-label="Remove FAQ"
                className="px-2 text-danger cursor-pointer"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Options */}
      <div className="flex flex-wrap gap-6">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-foreground">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) => setForm((prev) => ({ ...prev, featured: e.target.checked }))}
            className="h-4 w-4 accent-primary"
          />
          Featured (&quot;Popular Fixes&quot; mein dikhayein)
        </label>

        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-foreground">
          <input
            type="checkbox"
            checked={form.draft}
            onChange={(e) => setForm((prev) => ({ ...prev, draft: e.target.checked }))}
            className="h-4 w-4 accent-primary"
          />
          Save as Draft (Public site par hide rakhein)
        </label>
      </div>

      {status.type === "success" && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-success/30 bg-success-soft px-4 py-3 text-sm font-medium text-success">
          <span>{status.message}</span>
          {status.savedSlug && !form.draft && (
            <Link
              href={`/blog/${status.savedSlug}`}
              target="_blank"
              className="font-semibold underline"
            >
              Article Dekhein →
            </Link>
          )}
        </div>
      )}

      {status.type === "error" && (
        <p className="rounded-[8px] border border-danger/30 bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
          {status.message}
        </p>
      )}

      <button
        type="submit"
        disabled={status.type === "saving"}
        className="min-h-[48px] rounded-[8px] bg-primary px-6 text-sm font-semibold text-on-primary hover:bg-primary-hover cursor-pointer disabled:opacity-50"
      >
        {status.type === "saving"
          ? "Saving..."
          : form.draft
            ? "Save Draft"
            : "Publish Article"}
      </button>
    </form>
  );
}

