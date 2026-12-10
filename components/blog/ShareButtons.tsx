"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  MessageCircle,
  Send,
  Share2,
} from "lucide-react";

interface ShareButtonsProps {
  title: string;
  url: string;
}

export function ShareButtons({ title, url }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const links = [
    {
      name: "WhatsApp",
      href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
      cls: "bg-[#16A34A] text-white hover:bg-[#15803D]",
      icon: <MessageCircle className="h-4 w-4" aria-hidden="true" />,
    },
    {
      name: "Telegram",
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`,
      cls: "bg-[#0284C7] text-white hover:bg-[#0369A1]",
      icon: <Send className="h-4 w-4" aria-hidden="true" />,
    },
    {
      name: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      cls: "bg-[#1D4ED8] text-white hover:bg-[#1E40AF]",
      icon: (
        <svg
          className="h-4 w-4 fill-current"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V5c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.7v3h2.6v8h3.2z" />
        </svg>
      ),
    },
    {
      name: "X",
      href: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
      cls: "bg-surface-2 text-foreground border border-border hover:border-primary/40",
      icon: (
        <span className="text-sm font-bold leading-none" aria-hidden="true">
          𝕏
        </span>
      ),
    },
  ];

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  }

  async function handleNativeShare() {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
      }
    }
    await handleCopy();
  }

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-border bg-surface px-4 py-2.5">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
        <Share2 className="h-4 w-4 text-primary" aria-hidden="true" />
        <span>Share</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {links.map((item) => (
          <a
            key={item.name}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            title={`Share on ${item.name}`}
            aria-label={`Share on ${item.name}`}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-transform duration-150 hover:-translate-y-0.5 ${item.cls}`}
          >
            {item.icon}
          </a>
        ))}

        <button
          type="button"
          onClick={handleNativeShare}
          title="Share via other apps"
          aria-label="Share via other apps"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary text-on-primary hover:bg-primary-hover transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleCopy}
          title={copied ? "Link copied!" : "Copy link"}
          aria-label={copied ? "Link copied" : "Copy link"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground hover:border-primary hover:text-primary transition-colors duration-150 cursor-pointer"
        >
          {copied ? (
            <Check className="h-4 w-4 text-success" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
