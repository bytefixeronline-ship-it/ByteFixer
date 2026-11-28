"use client";

import { useEffect, useRef } from "react";

interface ArticleBodyProps {
  html: string;
}

export function ArticleBody({ html }: ArticleBodyProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Enhance <pre> blocks with a "Copy" button for commands/code snippets
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const preElements = container.querySelectorAll("pre");
    preElements.forEach((pre) => {
      if (pre.querySelector(".copy-code-btn")) return;

      const wrapper = pre.parentElement;
      if (wrapper && !wrapper.classList.contains("code-block-wrap")) {
        pre.style.position = "relative";
      }

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "copy-code-btn absolute right-2.5 top-2.5 rounded-[6px] border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-xs hover:bg-surface cursor-pointer";
      btn.textContent = "Copy";
      btn.setAttribute("aria-label", "Copy code snippet");

      btn.addEventListener("click", async () => {
        const codeText = pre.querySelector("code")?.textContent || pre.textContent || "";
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

