"use client";

import { useEffect, useState } from "react";
import { ChevronDown, List } from "lucide-react";
import type { HeadingItem } from "@/lib/posts";

interface TableOfContentsProps {
  headings: HeadingItem[];
  variant: "mobile" | "desktop";
}

export function TableOfContents({ headings, variant }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>("");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: "-88px 0px -70% 0px", threshold: 0.1 }
    );

    headings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  const listMarkup = (
    <ul className="space-y-1 text-sm">
      {headings.map((heading) => {
        const isActive = activeId === heading.id;
        return (
          <li
            key={heading.id}
            className={heading.level === 3 ? "pl-3.5" : ""}
          >
            <a
              href={`#${heading.id}`}
              onClick={() => setMobileOpen(false)}
              className={`block min-h-[36px] rounded-[8px] px-2.5 py-1.5 leading-snug transition-colors duration-150 ${
                isActive
                  ? "bg-primary-soft font-semibold text-primary"
                  : "text-muted hover:bg-surface-2 hover:text-foreground"
              }`}
            >
              {heading.text}
            </a>
          </li>
        );
      })}
    </ul>
  );

  if (variant === "mobile") {
    return (
      <div className="my-6 rounded-[12px] border border-border bg-surface lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          className="flex min-h-[48px] w-full items-center justify-between px-4 py-3 text-left font-heading text-sm font-bold text-foreground cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <List className="h-4 w-4 text-primary" aria-hidden="true" />
            On this page
          </span>
          <ChevronDown
            className={`h-4 w-4 text-muted transition-transform duration-150 ${
              mobileOpen ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>
        {mobileOpen && (
          <nav aria-label="Table of contents" className="border-t border-border px-3 py-3">
            {listMarkup}
          </nav>
        )}
      </div>
    );
  }

  return (
    <aside className="hidden lg:block">
      <div className="sticky top-24 rounded-[12px] border border-border bg-surface p-5">
        <h2 className="flex items-center gap-2 font-heading text-xs font-bold uppercase tracking-wider text-foreground">
          <List className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>On this page</span>
        </h2>
        <nav aria-label="Table of contents" className="mt-3 max-h-[65vh] overflow-y-auto">
          {listMarkup}
        </nav>
      </div>
    </aside>
  );
}
