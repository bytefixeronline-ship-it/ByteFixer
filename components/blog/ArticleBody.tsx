"use client";

import { useEffect, useRef } from "react";

interface ArticleBodyProps {
  html: string;
}

export function ArticleBody({ html }: ArticleBodyProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Ensure lazy loading on inline article images
    const imgs = container.querySelectorAll("img");
    imgs.forEach((img) => {
      if (!img.getAttribute("loading")) {
        img.setAttribute("loading", "lazy");
      }
    });

    // Enhance <pre> blocks with a clearly visible Copy button (44px tap target)
    const preElements = container.querySelectorAll("pre");
    preElements.forEach((pre) => {
      if (pre.querySelector(".copy-code-btn")) return;

      pre.style.position = "relative";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "copy-code-btn absolute right-2 top-2 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[8px] border border-slate-700 bg-slate-800 px-3 text-xs font-semibold text-slate-100 hover:bg-slate-700 transition-colors cursor-pointer";
      btn.textContent = "Copy";
      btn.setAttribute("aria-label", "Copy code snippet");

      btn.addEventListener("click", async () => {
        const codeText =
          pre.querySelector("code")?.textContent || pre.textContent || "";
        try {
          await navigator.clipboard.writeText(codeText.trim());
          btn.textContent = "Copied!";
          setTimeout(() => {
            btn.textContent = "Copy";
          }, 1800);
        } catch {
          btn.textContent = "Failed";
        }
      });

      pre.appendChild(btn);
    });
  }, [html]);

  return (
    <div
      ref={containerRef}
      className="prose-article"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
