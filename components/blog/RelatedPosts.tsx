import type { PostMeta } from "@/lib/posts";
import { PostCard } from "@/components/blog/PostCard";

interface RelatedPostsProps {
  posts: PostMeta[];
}

export function RelatedPosts({ posts }: RelatedPostsProps) {
  if (!posts || posts.length === 0) return null;

  return (
    <section
      aria-labelledby="related-heading"
      className="mt-12 border-t border-border pt-10"
    >
      <h2
        id="related-heading"
        className="font-heading text-[26px] font-bold text-foreground sm:text-[30px]"
      >
        Related Guides
      </h2>
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
        {posts.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>
    </section>
  );
}
