"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Fades and lifts its content in as it scrolls into view, and fades it out again when it leaves the screen,
 * so the animation runs again when the visitor scrolls back up. Content is visible when JavaScript is off.
 */
export function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => setShown(entry.isIntersecting),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${shown ? "is-in" : ""} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}

/** Adds a class before first paint so the hidden state only applies when JavaScript runs. */
export const revealInitScript = `if('IntersectionObserver' in window){document.documentElement.classList.add('js-reveal');}`;
