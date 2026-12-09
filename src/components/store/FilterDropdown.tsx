"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Check, ChevronDown } from "lucide-react";

export type FilterOption = { label: string; href: string; active: boolean };

// A dropdown built on <details>. It opens and closes without a page reload.
// It closes itself when an option is chosen, when you tap outside it, and on Escape.
export function FilterDropdown({
  label,
  value,
  options,
  align = "start",
  compact = false,
  className = "",
}: {
  label: string;
  value: string;
  options: FilterOption[];
  align?: "start" | "end";
  compact?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      const el = ref.current;
      if (el?.open && !el.contains(e.target as Node)) el.open = false;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && ref.current?.open) ref.current.open = false;
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <details ref={ref} className={`group relative min-w-0 ${className}`}>
      {compact ? (
        <summary className="flex h-10 cursor-pointer list-none items-center gap-2 rounded-full border border-blush-deep/25 bg-surface px-4 text-[13px] transition hover:border-brown group-open:border-brown [&::-webkit-details-marker]:hidden">
          <span className="whitespace-nowrap text-muted">{label}</span>
          <span className="whitespace-nowrap font-medium text-espresso">{value}</span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-brown transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
        </summary>
      ) : (
        <summary className="flex h-14 cursor-pointer list-none items-center justify-between gap-3 rounded-full border border-blush-deep/25 bg-surface px-5 transition hover:border-brown group-open:border-brown [&::-webkit-details-marker]:hidden">
          <span className="min-w-0">
            <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-muted">{label}</span>
            <span className="block truncate font-display text-[17px] leading-tight text-espresso">{value}</span>
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-brown transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
        </summary>
      )}
      <ul
        aria-label={label}
        onClick={(e) => {
          // Choosing an option closes the panel straight away; the link then applies the filter.
          if ((e.target as HTMLElement).closest("a") && ref.current) ref.current.open = false;
        }}
        className={`absolute top-[calc(100%+8px)] z-30 max-h-80 w-full min-w-[12rem] overflow-y-auto rounded-[24px] border border-blush bg-surface p-2 shadow-[0_24px_48px_-20px_rgba(93,59,46,0.4)] ${
          align === "end" ? "right-0" : "left-0"
        }`}
      >
        {options.map((o) => (
          <li key={o.label}>
            <Link
              href={o.href}
              aria-current={o.active ? "true" : undefined}
              className={`flex min-h-12 items-center justify-between gap-3 rounded-2xl px-4 py-3 text-[15px] transition ${
                o.active ? "bg-blush-soft font-medium text-blush-deep" : "text-espresso hover:bg-linen"
              }`}
            >
              {o.label}
              {o.active ? <Check className="h-4 w-4 shrink-0" aria-hidden="true" /> : null}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
