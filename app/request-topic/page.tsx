import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { TopicRequestForm } from "@/components/forms/TopicRequestForm";

export const metadata: Metadata = buildPageMetadata({
  title: "Request a Topic",
  description:
    "Stuck on a tech or software error? Submit your topic request and the ByteFixer team will write a step-by-step guide.",
  path: "/request-topic",
});

export default function RequestTopicPage() {
  return (
    <div className="mx-auto max-w-[720px] px-4 py-10 sm:px-6 sm:py-12">
      <h1 className="font-heading text-3xl font-extrabold text-foreground sm:text-4xl">
        Request a Tech Topic
      </h1>
      <p className="mt-2 text-base text-muted">
        Facing a phone, PC, or app error that you could not find on our site? Let us know below.
      </p>

      <div className="mt-6 rounded-[12px] border border-border bg-background p-6">
        <TopicRequestForm />
      </div>
    </div>
  );
}
