import Link from "next/link";
import { Wrench } from "lucide-react";
import { FOOTER_LEGAL_LINKS, SITE_CONFIG } from "@/lib/site-config";
import { getAllTags } from "@/lib/posts";

export async function Footer() {
  const currentYear = 2026;
  const topTags = (await getAllTags()).slice(0, 4);

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand & About */}
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-heading text-lg font-extrabold text-foreground"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-primary text-white">
                <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span>{SITE_CONFIG.name}</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {SITE_CONFIG.description}
            </p>
          </div>

          {/* Popular Topics */}
          <div>
            <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-foreground">
              Popular Topics
            </h2>
            <ul className="mt-3 space-y-2">
              {topTags.map((tag) => (
                <li key={tag.slug}>
                  <Link
                    href={`/tag/${tag.slug}`}
                    className="inline-flex min-h-[32px] items-center text-sm text-muted hover:text-primary transition-colors"
                  >
                    #{tag.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Important Pages */}
          <div>
            <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-foreground">
              Important Links
            </h2>
            <ul className="mt-3 space-y-2">
              {FOOTER_LEGAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-[32px] items-center text-sm text-muted hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/request-topic"
                  className="inline-flex min-h-[32px] items-center text-sm text-muted hover:text-primary transition-colors"
                >
                  Request a Topic
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter Box */}
          <div>
            <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-foreground">
              Weekly Tech Fixes
            </h2>
            <p className="mt-3 text-sm text-muted">
              Get new step-by-step tech troubleshooting guides straight to your inbox.
            </p>
            <Link
              href="/#newsletter"
              className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-[8px] bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover transition-colors"
            >
              Subscribe
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted sm:flex-row">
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
