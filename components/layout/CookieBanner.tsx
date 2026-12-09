"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const CONSENT_KEY = "bytefixer_cookie_consent";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        if (!localStorage.getItem(CONSENT_KEY)) {
          setVisible(true);
        }
      } catch {
        // Ignore storage errors
      }
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  function accept() {
    try {
      localStorage.setItem(CONSENT_KEY, "accepted");
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="fixed bottom-4 left-4 right-4 z-40 mx-auto flex max-w-[760px] flex-col items-start justify-between gap-3 rounded-[12px] border border-border bg-background p-4 shadow-lg sm:flex-row sm:items-center"
    >
      <p className="text-xs leading-relaxed text-muted sm:text-sm">
        We use essential cookies to improve your browsing experience.{" "}
        <Link href="/privacy-policy" className="font-medium text-primary underline">
          Privacy Policy
        </Link>
        .
      </p>
      <button
        type="button"
        onClick={accept}
        className="min-h-[44px] shrink-0 rounded-full bg-primary px-4 text-xs font-semibold text-on-primary hover:bg-primary-hover cursor-pointer sm:text-sm"
      >
        Got It
      </button>
    </div>
  );
}

