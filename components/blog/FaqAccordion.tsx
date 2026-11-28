"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import type { FaqItem } from "@/lib/posts";

interface FaqAccordionProps {
  items: FaqItem[];
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (!items || items.length === 0) return null;

  return (
    <section
      aria-labelledby="faq-heading"
      className="mt-10 rounded-[12px] border border-border bg-surface p-5 sm:p-6"
    >
      <h2
        id="faq-heading"
        className="flex items-center gap-2 font-heading text-xl font-bold text-foreground sm:text-2xl"
      >
        <HelpCircle className="h-5 w-5 text-primary" aria-hidden="true" />
        <span>Frequently Asked Questions (FAQ)</span>
      </h2>

      <div className="mt-4 divide-y divide-border rounded-[10px] border border-border bg-background">
        {items.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.question}>
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="flex min-h-[48px] w-full items-center justify-between gap-4 px-4 py-3.5 text-left font-heading text-base font-semibold text-foreground hover:bg-surface/60 transition-colors cursor-pointer"
              >
                <span>{item.question}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-muted transition-transform duration-150 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <div className="px-4 pb-4 text-sm leading-relaxed text-muted sm:text-base">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

