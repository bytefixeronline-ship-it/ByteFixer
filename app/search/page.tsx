import type { Metadata } from "next";
import { Suspense } from "react";
import { getAllPosts } from "@/lib/posts";
import { buildPageMetadata } from "@/lib/seo";
import { SearchClient } from "@/components/search/SearchClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Search Tech Fixes & Guides",
  description:
    "Search phone, laptop, Windows, WhatsApp, and software troubleshooting guides on ByteFixer.",
  path: "/search",
});

export default async function SearchPage() {
  const allPosts = await getAllPosts();

  return (
    <div className="mx-auto max-w-[900px] px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-8">
        <h1 className="font-heading text-3xl font-extrabold text-foreground sm:text-4xl">
          Search Tech Solutions
        </h1>
        <p className="mt-2 text-base text-muted">
          Find step-by-step guides for phone, Windows, WhatsApp, and software issues.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="rounded-[12px] border border-border bg-surface p-6 text-sm text-muted">
            Loading search...
          </div>
        }
      >
        <SearchClient fallbackPosts={allPosts} />
      </Suspense>
    </div>
  );
}
