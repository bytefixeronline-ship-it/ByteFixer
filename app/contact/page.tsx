import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { ContactForm } from "@/components/forms/ContactForm";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact Us",
  description:
    "Get in touch with the ByteFixer team for feedback, article corrections, or general inquiries.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-[800px] px-4 py-10 sm:px-6 sm:py-12">
      <h1 className="font-heading text-3xl font-extrabold text-foreground sm:text-4xl">
        Contact Us
      </h1>
      <p className="mt-2 text-base text-muted">
        Have feedback, an article correction, or a general inquiry? Fill out the form below and we will get back to you within 24–48 hours.
      </p>

      <div className="mt-6">
        <ContactForm />
      </div>
    </div>
  );
}
