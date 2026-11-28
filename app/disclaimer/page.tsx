import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = buildPageMetadata({
  title: "Disclaimer",
  description: `Disclaimer for ${SITE_CONFIG.name} (${SITE_CONFIG.domain}).`,
  path: "/disclaimer",
});

export default function DisclaimerPage() {
  return (
    <div className="mx-auto max-w-[800px] px-4 py-10 sm:px-6 sm:py-12">
      <h1 className="font-heading text-3xl font-extrabold text-foreground sm:text-4xl">
        Disclaimer
      </h1>
      <p className="mt-2 text-sm text-muted">Last updated: November 28, 2026</p>

      <div className="prose-article mt-6">
        <p>
          All information published on <strong>{SITE_CONFIG.name}</strong> ({SITE_CONFIG.domain}) is provided in good faith and for general educational and troubleshooting purposes only.
        </p>
        <p>
          While we test steps and commands before publishing, software interfaces, OS updates, and app settings change frequently. {SITE_CONFIG.name} makes no warranties regarding the completeness, reliability, or accuracy of this information. Any action you take upon the information you find on this website is strictly at your own risk. Always back up important data before modifying system files or storage settings.
        </p>
        <p>
          All product names, logos, and brands (such as Android, Windows, iPhone, WhatsApp) are property of their respective owners and are used for identification and educational purposes only.
        </p>
      </div>
    </div>
  );
}

