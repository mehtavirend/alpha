"use client";

import { useEffect } from "react";

const NAV_HEIGHT = 68;

/**
 * Centres in-page anchor targets instead of parking them under the header.
 *
 * The browser's own anchor behaviour aligns the top of the target with the top
 * of the viewport, which leaves a section shorter than the screen sitting high
 * with dead space beneath it. This centres anything that fits and falls back to
 * a top alignment, just below the header, for anything that does not.
 */
export function AnchorScroll() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const anchor = (event.target as HTMLElement | null)?.closest("a");
      const href = anchor?.getAttribute("href");
      if (!href || !href.startsWith("#") || href.length < 2) return;

      const target = document.getElementById(href.slice(1));
      if (!target) return;

      event.preventDefault();

      const rect = target.getBoundingClientRect();
      const available = window.innerHeight - NAV_HEIGHT;
      const documentTop = window.scrollY + rect.top;

      const top =
        rect.height < available
          ? documentTop - NAV_HEIGHT - (available - rect.height) / 2
          : documentTop - NAV_HEIGHT - 24;

      window.scrollTo({
        top: Math.max(0, top),
        behavior: reduced ? "auto" : "smooth",
      });
      history.replaceState(null, "", href);
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
