import Image from "next/image";
import Link from "next/link";
import { FOOTER_LEGAL_LINKS, SITE_CONFIG } from "@/lib/site-config";
import { getAllTags } from "@/lib/posts";
import { formatTagLabel } from "@/lib/format";

export async function Footer() {
  const currentYear = 2026;
  const topTags = (await getAllTags()).slice(0, 4);

  return (
    <footer className="mt-12 border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="grid gap-8 md:grid-cols-3">
          {/* Column 1: Brand + Tagline */}
          <div>
            <Link
              href="/"
              className="inline-flex items-center"
              aria-label={SITE_CONFIG.name}
            >
              <Image
                src="/images/logo.png"
                alt={SITE_CONFIG.name}
                width={142}
                height={34}
                className="h-8 w-auto dark:hidden"
              />
              <Image
                src="/images/logo-dark.png"
                alt={SITE_CONFIG.name}
                width={142}
                height={34}
                className="hidden h-8 w-auto dark:block"
              />
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
              {SITE_CONFIG.description}
            </p>
            <div className="mt-4 flex items-center gap-2">
              <a
                href={SITE_CONFIG.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow ByteFixer on Facebook"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground hover:border-primary hover:text-primary transition-colors duration-150"
              >
                <svg
                  className="h-4 w-4 text-primary"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                </svg>
                <span>Follow on Facebook</span>
              </a>
            </div>
          </div>

          {/* Column 2: Popular Topics */}
          <div>
            <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-foreground">
              Popular Topics
            </h2>
            <ul className="mt-3 space-y-1">
              {topTags.map((tag) => (
                <li key={tag.slug}>
                  <Link
                    href={`/tag/${tag.slug}`}
                    className="inline-flex min-h-[44px] items-center text-sm text-muted hover:text-primary transition-colors duration-150"
                  >
                    {formatTagLabel(tag.slug)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Important Links */}
          <div>
            <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-foreground">
              Important Links
            </h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1">
              {FOOTER_LEGAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-[44px] items-center text-sm text-muted hover:text-primary transition-colors duration-150"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/request-topic"
                  className="inline-flex min-h-[44px] items-center text-sm text-muted hover:text-primary transition-colors duration-150"
                >
                  Request a Topic
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted sm:flex-row">
          <p>
            © {currentYear} {SITE_CONFIG.name} ({SITE_CONFIG.domain}). All rights
            reserved.
          </p>
          <p>Fast, reliable tech guides for users worldwide.</p>
        </div>
      </div>
    </footer>
  );
}
