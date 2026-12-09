"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import type { PostMeta } from "@/lib/posts";

interface SearchResultItem {
  url: string;
  title: string;
  excerpt: string;
}

interface SearchClientProps {
  fallbackPosts: PostMeta[];
}

const POPULAR_SEARCHES = [
  "phone storage full",
  "windows 11 slow",
  "whatsapp backup stuck",
  "clear cache",
  "laptop speed",
];

export function SearchClient({ fallbackPosts }: SearchClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQuery);
  const [pagefindResults, setPagefindResults] = useState<SearchResultItem[] | null>(
    null
  );
  const [loading, setLoading] = useState(false);

  // Try Pagefind in production build; fallback to local PostMeta matching in dev
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      return;
    }

    let cancelled = false;
    async function runSearch() {
      setLoading(true);
      try {
        // Dynamic runtime import of Pagefind generated during postbuild
        const importPagefind = new Function(
          'return import("/pagefind/pagefind.js")'
        );
        const pf = await importPagefind();
        await pf.init();
        const search = await pf.search(trimmed);
        const top = search.results.slice(0, 12);
        const resolved = await Promise.all(
          top.map(async (r: { data: () => Promise<{ url: string; meta?: { title?: string }; excerpt?: string }> }) => {
            const data = await r.data();
            return {
              url: data.url.replace(/\.html$/, "").replace(/\/index$/, "") || "/",
              title: data.meta?.title || data.url,
              excerpt: data.excerpt || "",
            };
          })
        );
        if (!cancelled) {
          setPagefindResults(resolved);
        }
      } catch {
        // Pagefind index not present (e.g. next dev) -> use fallback
        if (!cancelled) {
          setPagefindResults(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    const timer = setTimeout(runSearch, 180);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const fallbackResults = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const terms = q.split(/\s+/).filter(Boolean);

    return fallbackPosts
      .filter((post) => {
        const haystack = `${post.title} ${post.description} ${post.tags.join(" ")} ${post.quickAnswer}`.toLowerCase();
        return terms.every((t) => haystack.includes(t));
      })
      .map((post) => ({
        url: `/blog/${post.slug}`,
        title: post.title,
        excerpt: post.description,
      }));
  }, [query, fallbackPosts]);

  const activePagefind = query.trim() ? pagefindResults : null;
  const results = activePagefind ?? fallbackResults;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    router.replace(
      trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search"
    );
  }

  return (
    <div>
      <form onSubmit={handleSubmit} role="search" className="flex flex-col gap-2.5 sm:flex-row">
        <label htmlFor="search-page-input" className="sr-only">
          Search ByteFixer articles
        </label>
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            id="search-page-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search an issue, e.g. phone storage full..."
            className="min-h-[48px] w-full rounded-full border border-border bg-card pl-11 pr-4 text-base text-foreground placeholder:text-muted"
          />
        </div>
        <button
          type="submit"
          className="min-h-[48px] rounded-full bg-primary px-6 text-base font-semibold text-on-primary hover:bg-primary-hover transition-colors cursor-pointer"
        >
          Search
        </button>
      </form>

      {/* Popular Searches */}
      {!query.trim() && (
        <div className="mt-8 rounded-[12px] border border-border bg-surface p-6">
          <h2 className="font-heading text-base font-bold text-foreground">
            Popular Searches
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {POPULAR_SEARCHES.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setQuery(term);
                  router.replace(`/search?q=${encodeURIComponent(term)}`);
                }}
                className="min-h-[40px] rounded-full border border-border bg-background px-4 text-sm font-medium text-foreground hover:border-primary hover:text-primary transition-colors cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {query.trim() && (
        <div className="mt-8">
          <p className="text-sm text-muted">
            {loading
              ? "Searching..."
              : `${results.length} ${results.length === 1 ? "result" : "results"} found for "${query.trim()}"`}
          </p>

          {results.length > 0 ? (
            <div className="mt-4 space-y-4">
              {results.map((item) => (
                <article
                  key={item.url}
                  className="card-lift rounded-[12px] border border-border bg-background p-5 hover:border-primary/40"
                >
                  <h2 className="font-heading text-lg font-bold text-foreground">
                    <Link href={item.url} className="hover:text-primary transition-colors">
                      {item.title}
                    </Link>
                  </h2>
                  <p
                    className="mt-1.5 text-sm leading-relaxed text-muted [&_mark]:rounded [&_mark]:bg-warning-soft [&_mark]:px-1 [&_mark]:text-foreground"
                    dangerouslySetInnerHTML={{ __html: item.excerpt }}
                  />
                </article>
              ))}
            </div>
          ) : (
            !loading && (
              <div className="mt-4 rounded-[12px] border border-border bg-surface p-8 text-center">
                <p className="font-heading text-lg font-bold text-foreground">
                  No exact matches found
                </p>
                <p className="mt-2 text-sm text-muted">
                  Try different keywords or request a new troubleshooting guide for this issue.
                </p>
                <Link
                  href="/request-topic"
                  className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-primary px-5 text-sm font-semibold text-on-primary hover:bg-primary-hover"
                >
                  Request a Topic
                </Link>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}

