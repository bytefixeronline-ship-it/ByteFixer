import Image from "next/image";
import Link from "next/link";
import { FOOTER_LEGAL_LINKS, SITE_CONFIG } from "@/lib/site-config";
import { getAllTags } from "@/lib/posts";

export async function Footer() {
  const currentYear = 2026;
  const topTags = (await getAllTags()).slice(0, 4);

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-12">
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
          </div>

          {/* Column 2: Popular Topics */}
          <div>
            <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-foreground">
              Popular Topics
            </h2>
            <ul className="mt-3 space-y-1.5">
              {topTags.map((tag) => (
                <li key={tag.slug}>
                  <Link
                    href={`/tag/${tag.slug}`}
                    className="inline-flex min-h-[40px] items-center text-sm text-muted hover:text-primary transition-colors duration-150"
                  >
                    #{tag.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Important Links + Newsletter */}
          <div>
            <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-foreground">
              Important Links
            </h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1">
              {FOOTER_LEGAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-[40px] items-center text-sm text-muted hover:text-primary transition-colors duration-150"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/request-topic"
                  className="inline-flex min-h-[40px] items-center text-sm text-muted hover:text-primary transition-colors duration-150"
                >
                  Request a Topic
                </Link>
              </li>
            </ul>

            <div className="mt-4 border-t border-border pt-4">
              <p className="text-sm text-muted">
                Weekly tech fixes in your inbox.
              </p>
              <Link
                href="/#newsletter"
                className="mt-2.5 inline-flex min-h-[44px] items-center justify-center rounded-[8px] bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover transition-colors duration-150"
              >
                Subscribe
              </Link>
            </div>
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
