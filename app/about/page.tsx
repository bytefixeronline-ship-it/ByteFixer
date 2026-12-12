import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = buildPageMetadata({
  title: `About ${SITE_CONFIG.name}`,
  description:
    "Learn about ByteFixer — clear, step-by-step tech and software troubleshooting guides for users worldwide.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[800px] px-4 py-10 sm:px-6 sm:py-12">
      <h1 className="font-heading text-3xl font-extrabold text-foreground sm:text-4xl">
        About {SITE_CONFIG.name}
      </h1>

      <div className="prose-article mt-6">
        <p>
          <strong>{SITE_CONFIG.name}</strong> ({SITE_CONFIG.domain}) is a tech troubleshooting and how-to publication with a simple goal: <em>give you the exact fix for your phone, computer, or app problem in under 10 seconds</em>.
        </p>

        <h2>What We Cover</h2>
        <ul>
          <li>Android and iPhone storage, battery, and system troubleshooting.</li>
          <li>Windows 10/11 performance, Wi-Fi, and system repair guides.</li>
          <li>WhatsApp, social media, and everyday productivity software fixes.</li>
        </ul>

        <h2>Why Simple, Direct Guides?</h2>
        <p>
          Too many tech articles bury a 2-minute fix under pages of filler. Every guide on {SITE_CONFIG.name} starts with a highlighted <strong>Quick Answer</strong> followed by clear, step-by-step instructions.
        </p>

        <p>
          Have a question or suggestion? Send us a message on the{" "}
          <Link href="/contact">Contact Page</Link>, or submit a problem via{" "}
          <Link href="/request-topic">Request a Topic</Link>.
        </p>
      </div>
    </div>
  );
}
