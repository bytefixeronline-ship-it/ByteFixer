import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getAllTags, getPostsByTag } from "@/lib/posts";
import { formatTagLabel } from "@/lib/format";
import { LatestArticlesGrid } from "@/components/blog/LatestArticlesGrid";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata, generateBreadcrumbJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return buildPageMetadata({
    title: `#${slug} Tech Guides & Fixes`,
    description: `Browse all tech troubleshooting guides tagged with #${slug} on ByteFixer.`,
    path: `/tag/${slug}`,
  });
}

export async function generateStaticParams() {
  const tags = await getAllTags();
  return tags.map((tag) => ({ slug: tag.slug }));
}

export default function TagPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1200px] px-4 py-12 text-sm text-muted">
          Loading tag...
        </div>
      }
    >
      <TagContent params={params} />
    </Suspense>
  );
}

async function TagContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const posts = await getPostsByTag(slug);

  if (posts.length === 0) {
    notFound();
  }

  const tagLabel = formatTagLabel(slug);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12">
      <JsonLd
        data={generateBreadcrumbJsonLd([
          { name: "Home", url: "/" },
          { name: tagLabel, url: `/tag/${slug}` },
        ])}
      />
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-sm text-muted">
        <Link href="/" className="hover:text-primary transition-colors">
          Home
        </Link>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
        <span className="font-medium text-foreground">{tagLabel}</span>
      </nav>

      <header className="rounded-[12px] border border-border bg-surface p-6 sm:p-8">
        <h1 className="font-heading text-3xl font-extrabold text-foreground sm:text-4xl">
          {tagLabel}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {posts.length} {posts.length === 1 ? "article" : "articles"} tagged with #{slug}.
        </p>
      </header>

      <div className="mt-8">
        <LatestArticlesGrid posts={posts} initialCount={9} />
      </div>
    </div>
  );
}

