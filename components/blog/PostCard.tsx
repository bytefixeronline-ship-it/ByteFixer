import Image from "next/image";
import Link from "next/link";
import { Calendar, Clock } from "lucide-react";
import type { PostMeta } from "@/lib/posts";
import {
  formatPublishedDate,
  formatTagLabel,
  formatUpdatedMonthYear,
  isUpdatedAfterPublished,
} from "@/lib/format";

interface PostCardProps {
  post: PostMeta;
}

export function PostCard({ post }: PostCardProps) {
  const primaryTag = post.tags[0];
  const primaryTagLabel = primaryTag ? formatTagLabel(primaryTag) : "Tech Guide";
  const hasCustomCover =
    Boolean(post.image) && !post.image.toLowerCase().includes("placeholder");
  const showUpdated = isUpdatedAfterPublished(post.date, post.updated);

  return (
    <article className="card-lift group flex h-full flex-col overflow-hidden rounded-[12px] border border-border bg-background shadow-xs hover:border-primary/50 hover:shadow-md">
      <Link
        href={`/blog/${post.slug}`}
        className="relative block aspect-[16/9] w-full overflow-hidden bg-surface"
      >
        {hasCustomCover ? (
          <Image
            src={post.image}
            alt={post.imageAlt || post.title}
            width={800}
            height={450}
            className="h-full w-full object-cover transition-transform duration-150 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-surface-2 via-surface to-primary-soft p-4">
            <span className="rounded-full border border-border bg-background/90 px-3.5 py-1.5 font-heading text-xs font-bold tracking-wide text-foreground shadow-xs">
              {primaryTagLabel}
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted sm:text-sm">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <time dateTime={post.date}>{formatPublishedDate(post.date)}</time>
            </span>
            {showUpdated && (
              <span className="text-xs text-muted">
                · Updated {formatUpdatedMonthYear(post.updated)}
              </span>
            )}
          </div>
          <span className="inline-flex shrink-0 items-center gap-1">
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {post.readingTime}
          </span>
        </div>

        <div className="mt-3">
          <span className="inline-flex items-center rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
            {primaryTagLabel}
          </span>
        </div>

        <h3 className="mt-2 line-clamp-2 font-heading text-lg font-bold leading-snug text-foreground">
          <Link
            href={`/blog/${post.slug}`}
            className="hover:text-primary transition-colors duration-150"
          >
            {post.title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-muted">
          {post.description}
        </p>

        <div className="mt-4 flex items-center justify-end border-t border-border pt-3 text-sm">
          <Link
            href={`/blog/${post.slug}`}
            className="font-semibold text-primary hover:underline"
          >
            Read More →
          </Link>
        </div>
      </div>
    </article>
  );
}
