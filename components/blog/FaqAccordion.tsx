"use client";

import { useState } from "react";
import { HelpCircle, Minus, Plus } from "lucide-react";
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
        className="flex items-center gap-2 font-heading text-[21px] font-bold text-foreground sm:text-[24px]"
      >
        <HelpCircle className="h-5 w-5 text-primary" aria-hidden="true" />
        <span>Frequently Asked Questions</span>
      </h2>

      <div className="mt-4 divide-y divide-border overflow-hidden rounded-[12px] border border-border bg-background">
        {items.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.question}>
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="flex min-h-[48px] w-full items-center justify-between gap-4 px-4 py-3.5 text-left font-heading text-base font-semibold text-foreground hover:bg-surface transition-colors duration-150 cursor-pointer"
              >
                <span>{item.question}</span>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center text-muted transition-transform duration-150">
                  {isOpen ? (
                    <Minus className="h-4 w-4 text-primary" aria-hidden="true" />
                  ) : (
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  )}
                </span>
              </button>
              {isOpen && (
                <div className="border-t border-border/60 px-4 py-3.5 text-base leading-relaxed text-muted">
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
