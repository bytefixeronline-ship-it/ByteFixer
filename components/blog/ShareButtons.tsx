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

  return (
    <div className="mt-6 rounded-[12px] border border-border bg-surface p-4 sm:p-5">
      <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <Share2 className="h-4 w-4 text-primary" aria-hidden="true" />
        <span>Found this helpful? Share it:</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {links.map((item) => (
          <a
            key={item.name}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Share on ${item.name}`}
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-[8px] px-3 sm:px-4 text-sm font-semibold transition-colors duration-150 ${item.cls}`}
          >
            {item.icon}
            <span className="hidden sm:inline">{item.name}</span>
          </a>
        ))}

        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy link"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-[8px] border border-border bg-background px-3 sm:px-4 text-sm font-semibold text-foreground hover:bg-surface-2 transition-colors duration-150 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-success" aria-hidden="true" />
              <span className="hidden sm:inline">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Copy Link</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
