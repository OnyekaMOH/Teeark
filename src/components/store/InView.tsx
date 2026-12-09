"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Adds `is-in` while its content is on screen and removes it when it leaves,
 * so CSS animations can replay each time the visitor scrolls back to it.
 * Without IntersectionObserver the content is simply shown.
 */
export function InView({ children, className = "", as = "div" }: { children: React.ReactNode; className?: string; as?: "div" | "span" }) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => setShown(entry.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const classes = `hero-words ${shown ? "is-in" : ""} ${className}`;
  return as === "span" ? (
    <span ref={ref as React.RefObject<HTMLSpanElement>} className={classes}>
      {children}
    </span>
  ) : (
    <div ref={ref as React.RefObject<HTMLDivElement>} className={classes}>
      {children}
    </div>
  );
}
