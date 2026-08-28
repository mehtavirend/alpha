"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/components/ui/primitives";

/**
 * Fades a block up the first time it comes into view.
 *
 * It reveals once and then stops observing, so scrolling back up does not
 * replay the entrance. If the observer never fires for any reason the CSS keeps
 * a reduced-motion fallback that leaves content visible rather than blank.
 */
export function Reveal({
  children,
  delay = 0,
  className,
  as: Tag = "div",
}: {
  children: React.ReactNode;
  /** Milliseconds to stagger this block behind its neighbours. */
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li";
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShown(true);
        observer.disconnect();
      },
      // Fire a little before the block reaches the fold so the motion finishes
      // about when the reader's eye arrives.
      { rootMargin: "0px 0px -12% 0px", threshold: 0.05 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as never}
      className={cx("reveal", className)}
      data-shown={shown ? "true" : undefined}
      style={{ animationDelay: shown && delay ? `${delay}ms` : undefined }}
    >
      {children}
    </Tag>
  );
}
