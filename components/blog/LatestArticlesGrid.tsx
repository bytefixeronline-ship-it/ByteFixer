"use client";

import { useState } from "react";
import type { PostMeta } from "@/lib/posts";
import { PostCard } from "@/components/blog/PostCard";
import { Button } from "@/components/ui/Button";

interface LatestArticlesGridProps {
  posts: PostMeta[];
  initialCount?: number;
  step?: number;
}

export function LatestArticlesGrid({
  posts,
  initialCount = 9,
  step = 6,
}: LatestArticlesGridProps) {
  const [visibleCount, setVisibleCount] = useState(initialCount);
  const visiblePosts = posts.slice(0, visibleCount);
  const hasMore = visibleCount < posts.length;

  return (
    <div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visiblePosts.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>

      {hasMore && (
        <div className="mt-8 flex justify-center">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setVisibleCount((prev) => prev + step)}
          >
            Load More Articles ({posts.length - visibleCount} remaining)
          </Button>
        </div>
      )}
    </div>
  );
}

