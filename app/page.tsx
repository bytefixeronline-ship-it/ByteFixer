import type { Metadata } from "next";
import { Search } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";
import { getAllPosts } from "@/lib/posts";
import { PostCard } from "@/components/blog/PostCard";
import { LatestArticlesGrid } from "@/components/blog/LatestArticlesGrid";
import { AdSlot } from "@/components/blog/AdSlot";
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
  const allPosts = await getAllPosts();
  const popularPosts = allPosts.filter((p) => p.featured).slice(0, 6);
  const displayPopular =
    popularPosts.length > 0 ? popularPosts : allPosts.slice(0, 6);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12">
      {/* 1. Hero Section */}
      <section className="rounded-[12px] border border-border bg-surface px-5 py-10 text-center sm:px-10 sm:py-14">
        <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          Clear &amp; Tested Tech Guides
        </span>
        <h1 className="mx-auto mt-4 max-w-2xl font-heading text-3xl font-extrabold leading-tight text-foreground sm:text-[42px]">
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
            className="min-h-[48px] rounded-[8px] bg-primary px-6 text-base font-semibold text-white hover:bg-primary-hover transition-colors cursor-pointer"
          >
            Find Fix
          </button>
        </form>
      </section>

      <AdSlot label="Advertisement" variant="banner" />

      {/* 2. Popular Fixes Section */}
      <section aria-labelledby="popular-heading" className="mt-10">
        <div>
          <h2
            id="popular-heading"
            className="font-heading text-2xl font-bold text-foreground sm:text-[28px]"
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

      {/* 3. Latest Articles Section */}
      <section aria-labelledby="latest-heading" className="mt-14">
        <div>
          <h2
            id="latest-heading"
            className="font-heading text-2xl font-bold text-foreground sm:text-[28px]"
          >
            Latest Articles
          </h2>
          <p className="mt-1 text-sm text-muted">
            Step-by-step troubleshooting guides and practical software fixes.
          </p>
        </div>

        <div className="mt-6">
          <LatestArticlesGrid posts={allPosts} initialCount={9} />
        </div>
      </section>

      {/* 4 & 5. Newsletter + Request a Topic */}
      <section className="mt-14 grid gap-6 lg:grid-cols-2">
        <div
          id="newsletter"
          className="rounded-[12px] border border-border bg-background p-6 sm:p-8"
        >
          <h2 className="font-heading text-xl font-bold text-foreground sm:text-2xl">
            Weekly Tech Fixes Newsletter
          </h2>
          <p className="mt-2 text-sm text-muted">
            Get our best troubleshooting guides once a week. No spam, ever.
          </p>
          <NewsletterForm />
        </div>

        <div className="rounded-[12px] border border-border bg-background p-6 sm:p-8">
          <h2 className="font-heading text-xl font-bold text-foreground sm:text-2xl">
            Have a Tech Issue? Request a Topic
          </h2>
          <p className="mt-2 text-sm text-muted">
            Tell us about your phone, PC, or app problem and we will write a step-by-step guide for it.
          </p>
          <TopicRequestForm />
        </div>
      </section>
    </div>
  );
}
