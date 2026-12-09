"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, PenSquare, Search, X } from "lucide-react";
import { NAV_LINKS, SITE_CONFIG } from "@/lib/site-config";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const drawerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setSearchOpen(false);
        return;
      }

      // Trap Tab focus inside mobile drawer when open
      if (event.key === "Tab" && mobileOpen && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    if (mobileOpen && drawerRef.current) {
      const closeBtn = drawerRef.current.querySelector<HTMLElement>("button");
      closeBtn?.focus();
    }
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
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand Logo (left) */}
        <Link
          href="/"
          className="flex shrink-0 items-center"
          aria-label={SITE_CONFIG.name}
        >
          <Image
            src="/images/logo.png"
            alt={SITE_CONFIG.name}
            width={150}
            height={36}
            priority
            className="h-8 w-auto dark:hidden sm:h-9"
          />
          <Image
            src="/images/logo-dark.png"
            alt={SITE_CONFIG.name}
            width={150}
            height={36}
            priority
            className="hidden h-8 w-auto dark:block sm:h-9"
          />
        </Link>

        {/* Desktop Navigation (center) */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center justify-center gap-1 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="min-h-[44px] inline-flex items-center rounded-[8px] px-3.5 text-sm font-semibold text-muted hover:bg-surface-2 hover:text-foreground transition-colors duration-150"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Search + ThemeToggle + Mobile Menu (right) */}
        <div className="flex items-center gap-1.5">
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
                className="h-10 w-56 rounded-full border border-border bg-surface pl-9 pr-4 text-sm text-foreground placeholder:text-muted focus:border-primary focus:bg-card"
              />
            </div>
          </form>

          <ThemeToggle />

          <Link
            href="/request-topic"
            className="hidden md:inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-hover transition-colors duration-150"
          >
            <PenSquare className="h-4 w-4" aria-hidden="true" />
            <span>Request a Fix</span>
          </Link>

          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Toggle search"
            aria-expanded={searchOpen}
            className="flex h-11 w-11 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-foreground transition-colors duration-150 lg:hidden cursor-pointer"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            className="flex h-11 w-11 items-center justify-center rounded-[8px] text-foreground hover:bg-surface-2 transition-colors duration-150 md:hidden cursor-pointer"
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
              className="min-h-[48px] flex-1 rounded-full border border-border bg-card px-4 text-sm text-foreground placeholder:text-muted"
            />
            <button
              type="submit"
              className="min-h-[48px] rounded-full bg-primary px-5 text-sm font-semibold text-on-primary hover:bg-primary-hover transition-colors duration-150 cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Full-Width Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="fixed inset-y-0 right-0 flex w-full flex-col bg-background shadow-xl transition-transform duration-200"
          >
            <div className="flex h-16 items-center justify-between border-b border-border px-4">
              <Image
                src="/images/logo.png"
                alt={SITE_CONFIG.name}
                width={140}
                height={34}
                className="h-8 w-auto dark:hidden"
              />
              <Image
                src="/images/logo-dark.png"
                alt={SITE_CONFIG.name}
                width={140}
                height={34}
                className="hidden h-8 w-auto dark:block"
              />
              <div className="flex items-center gap-1">
                <ThemeToggle />
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    menuButtonRef.current?.focus();
                  }}
                  aria-label="Close menu"
                  className="flex h-11 w-11 items-center justify-center rounded-[8px] text-muted hover:bg-surface-2 hover:text-foreground cursor-pointer"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <nav aria-label="Mobile links" className="flex-1 overflow-y-auto px-4 py-5">
              <div className="space-y-1.5">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[48px] items-center rounded-[8px] px-4 text-base font-semibold text-foreground hover:bg-surface-2 transition-colors duration-150"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/search"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[48px] items-center rounded-[8px] px-4 text-base font-semibold text-foreground hover:bg-surface-2 transition-colors duration-150"
                >
                  Search Guides
                </Link>
                <Link
                  href="/request-topic"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[48px] items-center rounded-[8px] px-4 text-base font-semibold text-foreground hover:bg-surface-2 transition-colors duration-150"
                >
                  Request a Topic
                </Link>
              </div>
            </nav>
          </aside>
        </div>
      )}
    </header>
  );
}
