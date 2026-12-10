import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, ChevronRight, Clock, RefreshCw, User, Zap } from "lucide-react";
import {
  getAdjacentPosts,
  getAllPosts,
  getPostBySlug,
  getPostMetaBySlug,
  getRelatedPosts,
  slugifyTag,
} from "@/lib/posts";
import { SITE_CONFIG } from "@/lib/site-config";
import {
  formatPublishedDate,
  formatUpdatedMonthYear,
  isUpdatedAfterPublished,
} from "@/lib/format";
import { ArticleBody } from "@/components/blog/ArticleBody";
import { AdSlot } from "@/components/blog/AdSlot";
import { ReadingProgress } from "@/components/blog/ReadingProgress";
import { TableOfContents } from "@/components/blog/TableOfContents";
import { FaqAccordion } from "@/components/blog/FaqAccordion";
import { HelpfulFeedback } from "@/components/blog/HelpfulFeedback";
import { ShareButtons } from "@/components/blog/ShareButtons";
import { RelatedPosts } from "@/components/blog/RelatedPosts";
import { CommentsWrapper } from "@/components/comments/CommentsWrapper";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  absoluteUrl,
  buildPageMetadata,
  generateArticleJsonLd,
  generateBreadcrumbJsonLd,
  generateFaqJsonLd,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostMetaBySlug(slug);
  if (!post) {
    return { title: "Article Not Found" };
  }
  const baseMeta = buildPageMetadata({
    title: post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    image: post.image,
    type: "article",
  });
  return {
    ...baseMeta,
    openGraph: {
      ...baseMeta.openGraph,
      type: "article",
      publishedTime: post.date,
      modifiedTime: post.updated || post.date,
      authors: [post.author],
      tags: post.tags,
    },
  };
}

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export default function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[720px] px-4 py-12 text-sm text-muted">
          Loading article...
        </div>
      }
    >
      <BlogPostContent params={params} />
    </Suspense>
  );
}

async function BlogPostContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const { prev, next } = await getAdjacentPosts(post.slug);
  const relatedPosts = await getRelatedPosts(post, 3);
  const postUrl = absoluteUrl(`/blog/${post.slug}`);
  const breadcrumbJsonLd = generateBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: post.title, url: `/blog/${post.slug}` },
  ]);
  const articleJsonLd = generateArticleJsonLd(post);
  const faqJsonLd = generateFaqJsonLd(post.faq);

  return (
    <>
      <ReadingProgress />
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10">
        <JsonLd data={breadcrumbJsonLd} />
        <JsonLd data={articleJsonLd} />
        <JsonLd data={faqJsonLd} />
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-muted">
          <Link href="/" className="hover:text-primary transition-colors">
            Home
          </Link>
          <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate font-medium text-foreground">{post.title}</span>
        </nav>

        <div className="lg:grid lg:grid-cols-[minmax(0,720px)_280px] lg:justify-between lg:gap-10">
          <article data-pagefind-body className="min-w-0">
          {/* H1 Title */}
          <h1 className="font-heading text-[32px] font-extrabold leading-[1.15] tracking-[-0.02em] text-foreground sm:text-[44px]">
            {post.title}
          </h1>

          {/* Meta Bar */}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-border pb-5 text-sm text-muted">
            <span className="inline-flex items-center gap-2 font-medium text-foreground">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-soft text-primary">
                <User className="h-4 w-4" aria-hidden="true" />
              </span>
              {post.author}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>Published: {formatPublishedDate(post.date)}</span>
            </span>
            {isUpdatedAfterPublished(post.date, post.updated) && (
              <span className="inline-flex items-center gap-1.5">
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Updated {formatUpdatedMonthYear(post.updated)}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>{post.readingTime}</span>
            </span>
          </div>

          {/* Quick Answer Highlighted Box (10-second solution) */}
          {post.quickAnswer && (
            <section
              aria-label="Quick Fix"
              className="mt-6 rounded-[12px] border border-border border-l-4 border-l-primary bg-primary-soft p-5"
            >
              <div className="flex items-center gap-1.5 font-heading text-xs font-bold uppercase tracking-wider text-primary">
                <Zap className="h-4 w-4" aria-hidden="true" />
                <span>QUICK FIX</span>
              </div>
              <p className="mt-2 text-[17px] leading-relaxed text-foreground">
                {post.quickAnswer}
              </p>
            </section>
          )}

          {/* Featured Image */}
          <figure className="mt-6 overflow-hidden rounded-[12px] border border-border bg-surface">
            <Image
              src={post.image}
              alt={post.imageAlt}
              width={800}
              height={450}
              priority
              className="h-auto w-full object-cover"
            />
          </figure>

          {/* Compact Share Buttons */}
          <div data-pagefind-ignore>
            <ShareButtons title={post.title} url={postUrl} />
          </div>

          {/* Mobile Collapsible TOC */}
          <TableOfContents headings={post.headings} variant="mobile" />

          <div data-pagefind-ignore>
            <AdSlot label="Advertisement" variant="rectangle" />
          </div>

          {/* Article Body */}
          <div className="mt-6">
            <ArticleBody html={post.contentHtml} />
          </div>

          {/* FAQ Accordion */}
          <FaqAccordion items={post.faq} />

          {/* Helpful Feedback */}
          <div data-pagefind-ignore>
            <HelpfulFeedback slug={post.slug} />
          </div>

          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-border pt-6">
              <span className="text-sm font-semibold text-foreground">Tags:</span>
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/tag/${slugifyTag(tag)}`}
                  className="inline-flex min-h-[32px] items-center rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted hover:border-primary hover:text-primary transition-colors"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}

          {/* Author Box */}
          <section
            aria-label="About the author"
            className="mt-8 flex items-start gap-4 rounded-[12px] border border-border bg-surface p-5"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-white font-heading font-bold text-lg">
              {post.author.charAt(0)}
            </div>
            <div>
              <h2 className="font-heading text-base font-bold text-foreground">
                {post.author}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                {SITE_CONFIG.author.bio}
              </p>
            </div>
          </section>

          {/* Previous / Next Article Navigation */}
          {(prev || next) && (
            <nav
              aria-label="Article navigation"
              className="mt-8 grid gap-4 border-t border-border pt-8 sm:grid-cols-2"
            >
              {prev ? (
                <Link
                  href={`/blog/${prev.slug}`}
                  className="rounded-[12px] border border-border bg-background p-4 hover:border-primary transition-colors"
                >
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                    ← Previous Article
                  </span>
                  <div className="mt-1 font-heading text-sm font-bold text-foreground line-clamp-2">
                    {prev.title}
                  </div>
                </Link>
              ) : (
                <div />
              )}

              {next && (
                <Link
                  href={`/blog/${next.slug}`}
                  className="rounded-[12px] border border-border bg-background p-4 text-right hover:border-primary transition-colors"
                >
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Next Article →
                  </span>
                  <div className="mt-1 font-heading text-sm font-bold text-foreground line-clamp-2">
                    {next.title}
                  </div>
                </Link>
              )}
            </nav>
          )}
        </article>

        {/* Desktop Sticky TOC Sidebar */}
        <div data-pagefind-ignore>
          <TableOfContents headings={post.headings} variant="desktop" />
        </div>
      </div>

      {/* Related Posts */}
      <div data-pagefind-ignore>
        <RelatedPosts posts={relatedPosts} />
      </div>

      {/* Comments Section (SSR approved comments + dynamic submission) */}
      <div data-pagefind-ignore>
        <Suspense
          fallback={
            <div className="mt-12 rounded-[12px] border border-border bg-surface p-6 text-sm text-muted">
              Loading comments...
            </div>
          }
        >
          <CommentsWrapper slug={post.slug} />
        </Suspense>
      </div>
    </div>
    </>
  );
}

