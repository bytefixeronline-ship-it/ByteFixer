"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { PostMeta } from "@/lib/posts";
import { formatTagLabel } from "@/lib/format";
import { PostCard } from "@/components/blog/PostCard";
import { Button } from "@/components/ui/Button";

interface TagOption {
  slug: string;
  count: number;
}

interface EditorialFeedProps {
  posts: PostMeta[];
  tags: TagOption[];
  initialCount?: number;
}

export function EditorialFeed({
  posts,
  tags,
  initialCount = 9,
}: EditorialFeedProps) {
  const [activeTag, setActiveTag] = useState<string>("all");
  const [visibleCount, setVisibleCount] = useState<number>(initialCount);

  const filteredPosts = useMemo(() => {
    if (activeTag === "all") return posts;
    return posts.filter((post) => post.tags.includes(activeTag));
  }, [posts, activeTag]);

  const visiblePosts = filteredPosts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredPosts.length;

  function selectTag(slug: string) {
    setActiveTag(slug);
    setVisibleCount(initialCount);
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter guides by topic"
        >
          <button
            type="button"
            aria-pressed={activeTag === "all"}
            onClick={() => selectTag("all")}
            className={`inline-flex min-h-[38px] items-center rounded-full px-4 text-xs font-semibold transition-colors duration-150 cursor-pointer ${
              activeTag === "all"
                ? "bg-primary text-on-primary"
                : "border border-border bg-card text-muted hover:border-primary hover:text-primary"
            }`}
          >
            All Guides
          </button>

          {tags.map((tag) => (
            <button
              key={tag.slug}
              type="button"
              aria-pressed={activeTag === tag.slug}
              onClick={() => selectTag(tag.slug)}
              className={`inline-flex min-h-[38px] items-center rounded-full px-4 text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                activeTag === tag.slug
                  ? "bg-primary text-on-primary"
                  : "border border-border bg-card text-muted hover:border-primary hover:text-primary"
              }`}
            >
              {formatTagLabel(tag.slug)}
            </button>
          ))}
        </div>

        <span className="font-mono text-xs text-muted tabular-nums">
          Showing {filteredPosts.length}{" "}
          {filteredPosts.length === 1 ? "guide" : "guides"}
        </span>
      </div>

      {/* Feed List */}
      <div className="flex flex-col gap-5">
        {visiblePosts.map((post) => (
          <PostCard key={post.slug} post={post} variant="feed" />
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        {hasMore && (
          <Button
            type="button"
            variant="secondary"
            onClick={() => setVisibleCount((prev) => prev + 6)}
          >
            Load More Guides ({filteredPosts.length - visibleCount} remaining)
          </Button>
        )}
        <Link
          href="/search"
          className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-border bg-card px-5 text-sm font-semibold text-foreground hover:border-primary hover:text-primary transition-colors duration-150"
        >
          View all articles
        </Link>
      </div>
    </div>
  );
}

