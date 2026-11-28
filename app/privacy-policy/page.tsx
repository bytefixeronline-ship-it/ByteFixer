import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description: `Privacy Policy for ${SITE_CONFIG.name} (${SITE_CONFIG.domain}).`,
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-[800px] px-4 py-10 sm:px-6 sm:py-12">
      <h1 className="font-heading text-3xl font-extrabold text-foreground sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="mt-2 text-sm text-muted">Last updated: November 28, 2026</p>

      <div className="prose-article mt-6">
        <p>
          At <strong>{SITE_CONFIG.name}</strong> ({SITE_CONFIG.domain}), accessible from {SITE_CONFIG.url}, one of our main priorities is the privacy of our visitors. This Privacy Policy document outlines the types of information collected and how we use it.
        </p>

        <h2>Information We Collect</h2>
        <ul>
          <li>
            <strong>Comments &amp; Forms:</strong> When you leave a comment or submit a contact/newsletter form, we collect the name, email (if provided), and message content you submit. Email addresses submitted with comments are never displayed publicly.
          </li>
          <li>
            <strong>Security &amp; Spam Protection:</strong> We use Cloudflare Turnstile and hashed IP addresses solely to prevent automated spam and enforce rate limits.
          </li>
        </ul>

        <h2>Cookies and Advertising Partners</h2>
        <p>
          We may use essential cookies/localStorage for site functionality (such as remembering your helpful-article vote) and third-party advertising partners (such as Google AdSense). Third-party ad servers use technologies like cookies or web beacons to personalize ads and measure effectiveness. You can choose to disable cookies through your browser settings.
        </p>

        <h2>Consent</h2>
        <p>
          By using our website, you hereby consent to our Privacy Policy and agree to its terms.
        </p>
      </div>
    </div>
  );
}

