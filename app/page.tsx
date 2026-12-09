import type { Metadata } from "next";
import Link from "next/link";
import { Hash, Search } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";
import { getAllPosts, getAllTags } from "@/lib/posts";
import { formatTagLabel } from "@/lib/format";
import { PostCard } from "@/components/blog/PostCard";
import { LatestArticlesGrid } from "@/components/blog/LatestArticlesGrid";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { TopicRequestForm } from "@/components/forms/TopicRequestForm";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
  description: SITE_CONFIG.description,
  path: "/",
});

const QUICK_PROBLEMS = [
  "Wi-Fi not working",
  "Storage full",
  "Slow PC",
  "WhatsApp backup",
  "Bluetooth",
];

export default async function HomePage() {
  const [allPosts, allTags] = await Promise.all([getAllPosts(), getAllTags()]);
  const qualifiedTags = allTags.filter((tag) => tag.count >= 2);
  const topTags = qualifiedTags.length >= 3 ? qualifiedTags.slice(0, 8) : [];

  const featuredPosts = allPosts.filter((p) => p.featured);
  const showPopularFixes = featuredPosts.length >= 3 && allPosts.length >= 6;
  const displayPopular = showPopularFixes ? featuredPosts.slice(0, 6) : [];
  const popularSlugs = new Set(displayPopular.map((p) => p.slug));
  const latestPosts = showPopularFixes
    ? allPosts.filter((p) => !popularSlugs.has(p.slug))
    : allPosts;

  return (
    <div className="mx-auto max-w-[1200px] space-y-10 px-4 py-8 sm:px-6 md:space-y-14 md:py-12">
      {/* 1. Hero Section */}
      <section className="rounded-[12px] border border-border bg-gradient-to-b from-surface via-surface/60 to-background px-5 py-12 text-center sm:px-10 sm:py-16">
        <span className="inline-flex items-center rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
          Step-by-Step Tech Guides
        </span>
        <h1 className="mx-auto mt-4 max-w-2xl font-heading text-[32px] font-extrabold leading-[1.15] tracking-[-0.02em] text-foreground sm:text-[44px]">
          {SITE_CONFIG.tagline}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base text-muted sm:text-lg">
          {SITE_CONFIG.description}
        </p>

        <form
          action="/search"
          method="GET"
          role="search"
          className="mx-auto mt-7 flex max-w-xl flex-col gap-2.5 sm:flex-row"
        >
          <label htmlFor="hero-search" className="sr-only">
            Search your tech problem
          </label>
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="hero-search"
              name="q"
              type="search"
              placeholder="Search an issue, e.g. phone storage full"
              className="min-h-[48px] w-full rounded-[8px] border border-border bg-background pl-11 pr-4 text-base text-foreground placeholder:text-muted"
            />
          </div>
          <button
            type="submit"
            className="min-h-[48px] rounded-[8px] bg-primary px-6 text-base font-semibold text-white hover:bg-primary-hover transition-colors duration-150 cursor-pointer"
          >
            Find Fix
          </button>
        </form>

        {/* Quick problem chips */}
        <div
          aria-label="Quick problem searches"
          className="mx-auto mt-5 flex max-w-2xl flex-wrap items-center justify-center gap-2"
        >
          {QUICK_PROBLEMS.map((problem) => (
            <Link
              key={problem}
              href={`/search?q=${encodeURIComponent(problem)}`}
              className="inline-flex h-9 items-center rounded-full border border-border bg-surface-2 px-3.5 text-sm font-medium text-foreground hover:border-primary/40 hover:bg-primary-soft hover:text-primary transition-colors duration-150"
            >
              {problem}
            </Link>
          ))}
        </div>
      </section>

      {/* 2. Popular Topics (Top 8 Tags, shown only when >= 3 tags have 2+ guides) */}
      {topTags.length > 0 && (
        <section aria-labelledby="topics-heading">
          <div>
            <h2
              id="topics-heading"
              className="font-heading text-[26px] font-bold leading-[1.3] text-foreground sm:text-[30px]"
            >
              Popular Topics
            </h2>
            <p className="mt-1 text-sm text-muted">
              Browse troubleshooting guides by topic.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
            {topTags.map((tag) => (
              <Link
                key={tag.slug}
                href={`/tag/${tag.slug}`}
                className="card-lift flex min-h-[44px] items-center justify-between gap-2.5 rounded-[12px] border border-border bg-background px-4 py-3 shadow-xs hover:border-primary/50 hover:shadow-md"
              >
                <span className="inline-flex items-center gap-1.5 font-heading text-sm font-bold text-foreground sm:text-base">
                  <Hash className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>{formatTagLabel(tag.slug)}</span>
                </span>
                <span className="shrink-0 rounded-full border border-border bg-surface px-2.5 py-0.5 text-xs font-medium text-muted">
                  {tag.count} {tag.count === 1 ? "guide" : "guides"}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 3. Popular Fixes Section (only when >= 3 featured AND >= 6 total posts) */}
      {showPopularFixes && (
        <section aria-labelledby="popular-heading">
          <div>
            <h2
              id="popular-heading"
              className="font-heading text-[26px] font-bold leading-[1.3] text-foreground sm:text-[30px]"
            >
              Popular Fixes
            </h2>
            <p className="mt-1 text-sm text-muted">
              Quick solutions for the most commonly searched tech problems.
            </p>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayPopular.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        </section>
      )}

      {/* 4. Latest Articles Section */}
      <section aria-labelledby="latest-heading">
        <div>
          <h2
            id="latest-heading"
            className="font-heading text-[26px] font-bold leading-[1.3] text-foreground sm:text-[30px]"
          >
            Latest Articles
          </h2>
          <p className="mt-1 text-sm text-muted">
            Step-by-step troubleshooting guides and practical software fixes.
          </p>
        </div>

        <div className="mt-6">
          <LatestArticlesGrid posts={latestPosts} initialCount={9} />
        </div>

        <div className="mt-6 flex justify-center">
          <Link
            href="/search"
            className="inline-flex min-h-[44px] items-center justify-center rounded-[8px] border border-border bg-background px-5 text-sm font-semibold text-foreground hover:border-primary/50 hover:bg-surface transition-colors duration-150"
          >
            View all articles
          </Link>
        </div>
      </section>

      {/* 5 & 6. Newsletter + Request a Topic */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div
          id="newsletter"
          className="rounded-[12px] border border-border bg-surface p-5 sm:p-6"
        >
          <h2 className="font-heading text-[21px] font-bold text-foreground sm:text-[24px]">
            Weekly Tech Fixes Newsletter
          </h2>
          <p className="mt-1.5 text-sm text-muted">
            Get our best troubleshooting guides once a week. No spam, ever.
          </p>
          <NewsletterForm />
        </div>

        <div className="rounded-[12px] border border-border bg-surface p-5 sm:p-6">
          <h2 className="font-heading text-[21px] font-bold text-foreground sm:text-[24px]">
            Have a Tech Issue? Request a Topic
          </h2>
          <p className="mt-1.5 text-sm text-muted">
            Tell us about your phone, PC, or app problem and we will write a step-by-step guide for it.
          </p>
          <TopicRequestForm />
        </div>
      </section>
    </div>
  );
}
