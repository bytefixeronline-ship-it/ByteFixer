import Image from "next/image";
import Link from "next/link";
import { Calendar, Clock } from "lucide-react";
import type { PostMeta } from "@/lib/posts";

interface PostCardProps {
  post: PostMeta;
}

export function PostCard({ post }: PostCardProps) {
  return (
    <article className="card-lift group flex flex-col overflow-hidden rounded-[12px] border border-border bg-background shadow-xs hover:border-primary/40 hover:shadow-md">
      <Link
        href={`/blog/${post.slug}`}
        className="relative block aspect-[16/9] w-full overflow-hidden bg-surface"
      >
        <Image
          src={post.image}
          alt={post.imageAlt}
          width={800}
          height={450}
          className="h-full w-full object-cover transition-transform duration-150 group-hover:scale-[1.02]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <time dateTime={post.updated}>{post.updated}</time>
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {post.readingTime}
          </span>
        </div>

        <h3 className="mt-3 line-clamp-2 font-heading text-lg font-bold leading-snug text-foreground">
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
