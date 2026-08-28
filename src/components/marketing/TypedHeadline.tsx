"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";

/**
 * Types a heading out, either on load or the first time it scrolls into view.
 *
 * The full sentence is always in the DOM in an `sr-only` span, and an invisible
 * copy reserves the final height so nothing below shifts while characters land.
 */
export function TypedHeadline({
  text,
  className,
  speed = 42,
  startDelay = 260,
  startOnView = false,
  as: Tag = "h1",
}: {
  /** Use \n where the line should break on wide screens. */
  text: string;
  className?: string;
  /** Milliseconds per character. */
  speed?: number;
  startDelay?: number;
  /** Wait for the heading to enter the viewport before typing. */
  startOnView?: boolean;
  as?: "h1" | "h2";
}) {
  const ref = useRef<HTMLHeadingElement | null>(null);
  const [count, setCount] = useState(0);
  const [instant, setInstant] = useState(false);
  const [armed, setArmed] = useState(!startOnView);

  // Hold until the heading is on screen, when asked to.
  useEffect(() => {
    if (armed) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setArmed(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setArmed(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -15% 0px", threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [armed]);

  useEffect(() => {
    if (!armed) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      setInstant(true);
      return;
    }

    let frame = 0;
    const start = window.setTimeout(() => {
      frame = window.setInterval(() => {
        setCount((n) => {
          if (n >= text.length) {
            window.clearInterval(frame);
            return n;
          }
          return n + 1;
        });
      }, speed);
    }, startDelay);

    return () => {
      window.clearTimeout(start);
      window.clearInterval(frame);
    };
  }, [armed, text, speed, startDelay]);

  const done = instant || count >= text.length;
  const visible = instant ? text : text.slice(0, count);

  return (
    <Tag ref={ref} className={cx("relative whitespace-pre-line", className)}>
      <span className="sr-only">{text.replace("\n", " ")}</span>

      {/* Holds the final height so nothing below shifts while typing. */}
      <span className="invisible block" aria-hidden>
        {text}
      </span>

      <span className="absolute inset-0 block" aria-hidden>
        {visible}
        {done ? null : <span className="caret" />}
      </span>
    </Tag>
  );
}
