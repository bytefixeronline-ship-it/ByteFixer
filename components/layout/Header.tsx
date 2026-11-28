"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, Search, Wrench, X } from "lucide-react";
import { NAV_LINKS, SITE_CONFIG } from "@/lib/site-config";

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setSearchOpen(false);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/search");
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 font-heading text-xl font-extrabold tracking-tight text-foreground"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-primary text-white">
            <Wrench className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>{SITE_CONFIG.name}</span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="min-h-[44px] inline-flex items-center rounded-[8px] px-3 text-sm font-medium text-muted hover:bg-surface hover:text-foreground transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Search + Mobile Controls */}
        <div className="flex items-center gap-2">
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="hidden lg:flex items-center"
          >
            <label htmlFor="header-search" className="sr-only">
              Search tech fixes
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id="header-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search fixes..."
                className="h-10 w-56 rounded-[8px] border border-border bg-surface pl-9 pr-3 text-sm text-foreground placeholder:text-muted focus:border-primary focus:bg-background"
              />
            </div>
          </form>

          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Toggle search"
            aria-expanded={searchOpen}
            className="flex h-11 w-11 items-center justify-center rounded-[8px] text-muted hover:bg-surface hover:text-foreground lg:hidden cursor-pointer"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            className="flex h-11 w-11 items-center justify-center rounded-[8px] text-foreground hover:bg-surface md:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Expandable Search Bar (Mobile & Tablet) */}
      {searchOpen && (
        <div className="border-t border-border bg-surface px-4 py-3 lg:hidden">
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="mx-auto flex max-w-[1200px] gap-2"
          >
            <label htmlFor="mobile-header-search" className="sr-only">
              Search tech fixes
            </label>
            <input
              id="mobile-header-search"
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Describe your issue, e.g. phone storage full"
              className="min-h-[44px] flex-1 rounded-[8px] border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted"
            />
            <button
              type="submit"
              className="min-h-[44px] rounded-[8px] bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Slide-in Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label="Mobile navigation"
            className="fixed right-0 top-0 flex h-full w-80 max-w-[85vw] flex-col bg-background shadow-xl"
          >
            <div className="flex h-16 items-center justify-between border-b border-border px-4">
              <span className="font-heading text-lg font-bold text-foreground">
                {SITE_CONFIG.name}
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="flex h-11 w-11 items-center justify-center rounded-[8px] text-muted hover:bg-surface hover:text-foreground cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              <div className="space-y-1">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center rounded-[8px] px-3 text-base font-medium text-foreground hover:bg-surface"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
