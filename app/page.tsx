import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { TrendingUp } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";
import { getAllPosts, getAllTags } from "@/lib/posts";
import {
  formatPublishedDate,
  formatTagLabel,
} from "@/lib/format";
import { EditorialFeed } from "@/components/blog/EditorialFeed";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { TopicRequestForm } from "@/components/forms/TopicRequestForm";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
  description: SITE_CONFIG.description,
  path: "/",
});

export default async function HomePage() {
  const [allPosts, allTags] = await Promise.all([getAllPosts(), getAllTags()]);
  const leadPost =
    allPosts.find((p) => p.featured) ?? allPosts[0] ?? null;
  const trendingPosts = allPosts
    .filter((p) => p.slug !== leadPost?.slug)
    .slice(0, 3);
  const feedPosts =
    allPosts.length > 3
      ? allPosts.filter((p) => p.slug !== leadPost?.slug)
      : allPosts;
  const topTags = allTags.slice(0, 8);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-8 sm:px-6 md:gap-12 md:py-10">
      {/* Asymmetric 2-Column Editorial Hero */}
      {leadPost && (
        <section
          aria-label="Featured and Trending"
          className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12"
        >
          {/* Lead Story (8 columns) */}
          <article className="group flex flex-col justify-between overflow-hidden rounded-[10px] border border-border bg-card transition-colors duration-150 hover:border-primary lg:col-span-8">
            <Link
              href={`/blog/${leadPost.slug}`}
              className="block overflow-hidden bg-surface"
            >
              <Image
                src={leadPost.image}
                alt={leadPost.imageAlt || leadPost.title}
                width={960}
                height={540}
                priority
                className="h-56 w-full object-cover transition-transform duration-200 group-hover:scale-[1.01] sm:h-72 md:h-80"
              />
            </Link>

            <div className="flex flex-col gap-4 p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Featured Guide
                </span>
                <span className="font-mono text-xs text-muted tabular-nums">
                  {formatPublishedDate(leadPost.date)} · {leadPost.readingTime}
                </span>
              </div>

              <h1 className="font-heading text-[30px] font-bold leading-[1.16] tracking-[-0.02em] text-foreground md:text-[42px]">
                <Link
                  href={`/blog/${leadPost.slug}`}
                  className="hover:text-primary transition-colors duration-150"
                >
                  {leadPost.title}
                </Link>
              </h1>

              <p className="max-w-prose text-base leading-relaxed text-muted">
                {leadPost.description}
              </p>

              <div className="flex items-center justify-between gap-4 border-t border-border pt-3">
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-foreground">
                    {leadPost.author}
                  </span>
                  <span className="text-xs text-muted">
                    {leadPost.tags[0]
                      ? formatTagLabel(leadPost.tags[0])
                      : "Troubleshooting"}
                  </span>
                </div>

                <Link
                  href={`/blog/${leadPost.slug}`}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-surface px-4 text-xs font-semibold text-foreground hover:border-primary hover:text-primary transition-colors duration-150"
                >
                  Read Guide →
                </Link>
              </div>
            </div>
          </article>

          {/* Trending Briefs (4 columns) */}
          <aside
            aria-label="Trending Guides"
            className="flex flex-col justify-between gap-5 rounded-[10px] border border-border bg-surface p-6 lg:col-span-4"
          >
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-2">
                <TrendingUp
                  className="h-5 w-5 text-accent"
                  aria-hidden="true"
                />
                <h2 className="font-heading text-xl font-bold text-foreground">
                  Trending Now
                </h2>
              </div>
              <span className="font-mono text-[11px] text-muted">
                Top fixes
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-between divide-y divide-border">
              {(trendingPosts.length > 0 ? trendingPosts : [leadPost]).map(
                (post, index) => (
                  <article
                    key={post.slug}
                    className="flex flex-col gap-1.5 py-4 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-semibold ${
                          index % 2 === 0 ? "text-accent" : "text-primary"
                        }`}
                      >
                        {post.tags[0]
                          ? formatTagLabel(post.tags[0])
                          : "Tech Guide"}
                      </span>
                      <span className="font-mono text-[11px] text-muted tabular-nums">
                        {post.readingTime}
                      </span>
                    </div>
                    <h3 className="font-sans text-base font-semibold leading-snug text-foreground">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="hover:text-primary transition-colors duration-150"
                      >
                        {post.title}
                      </Link>
                    </h3>
                    <span className="text-xs text-muted">
                      {post.author} · {formatPublishedDate(post.date)}
                    </span>
                  </article>
                )
              )}
            </div>
          </aside>
        </section>
      )}

      {/* Main Feed + Sticky Right Sidebar */}
      <section
        id="feed"
        className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12"
      >
        {/* Left/Main Feed Column (8 columns) */}
        <div className="lg:col-span-8">
          <EditorialFeed posts={feedPosts} tags={allTags.slice(0, 5)} />
        </div>

        {/* Sticky Right Sidebar (4 columns) */}
        <aside
          aria-label="Newsletter, Topic Request and Topics"
          className="flex flex-col gap-6 lg:sticky lg:top-24 lg:col-span-4"
        >
          {/* Newsletter Card */}
          <article
            id="newsletter"
            className="rounded-[10px] border border-border bg-surface p-6"
          >
            <header className="flex flex-col gap-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                Weekly Digest
              </span>
              <h2 className="font-heading text-lg font-bold text-foreground">
                ByteFixer Weekly Dispatch
              </h2>
              <p className="text-sm text-muted">
                Practical troubleshooting guides once a week. Zero fluff, no spam.
              </p>
            </header>
            <NewsletterForm />
          </article>

          {/* Request a Topic Card */}
          <article className="rounded-[10px] border border-border bg-card p-6">
            <h2 className="font-heading text-lg font-bold text-foreground">
              Request a Tech Topic
            </h2>
            <p className="mt-1 text-sm text-muted">
              Stuck on a phone, PC, or app error? Tell us and we will write a guide.
            </p>
            <TopicRequestForm />
          </article>

          {/* Explore Topics */}
          {topTags.length > 0 && (
            <article className="rounded-[10px] border border-border bg-card p-6">
              <h2 className="font-heading text-lg font-bold text-foreground">
                Explore Topics
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {topTags.map((tag) => (
                  <Link
                    key={tag.slug}
                    href={`/tag/${tag.slug}`}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-surface px-3.5 py-1 text-xs font-semibold text-muted hover:bg-primary-soft hover:text-on-primary-soft transition-colors duration-150"
                  >
                    <span>{formatTagLabel(tag.slug)}</span>
                    <span className="font-mono text-[11px] opacity-75">
                      ({tag.count})
                    </span>
                  </Link>
                ))}
              </div>
            </article>
          )}
        </aside>
      </section>
    </div>
  );
}
