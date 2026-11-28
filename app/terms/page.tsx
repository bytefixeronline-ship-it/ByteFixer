import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms & Conditions",
  description: `Terms and Conditions for using ${SITE_CONFIG.name} (${SITE_CONFIG.domain}).`,
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-[800px] px-4 py-10 sm:px-6 sm:py-12">
      <h1 className="font-heading text-3xl font-extrabold text-foreground sm:text-4xl">
        Terms &amp; Conditions
      </h1>
      <p className="mt-2 text-sm text-muted">Last updated: November 28, 2026</p>

      <div className="prose-article mt-6">
        <p>
          By accessing <strong>{SITE_CONFIG.name}</strong> ({SITE_CONFIG.url}), you agree to be bound by these Terms &amp; Conditions.
        </p>

        <h2>Use of Content</h2>
        <p>
          All articles, tutorials, and tool interfaces on {SITE_CONFIG.name} are for personal, non-commercial use. You may not republish, scrape, or redistribute our guides in bulk without written permission.
        </p>

        <h2>User Comments</h2>
        <p>
          Comments posted on articles are moderated. We reserve the right to remove spam, abusive language, or excessive promotional links without notice.
        </p>

        <h2>Changes to Terms</h2>
        <p>
          We may update these terms from time to time. Continued use of the website after changes constitutes acceptance of the revised terms.
        </p>
      </div>
    </div>
  );
}

