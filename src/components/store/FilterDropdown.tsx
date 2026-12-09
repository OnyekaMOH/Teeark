import Link from "next/link";
import { Check, ChevronDown } from "lucide-react";

export type FilterOption = { label: string; href: string; active: boolean };

// A dropdown built on <details>, so it opens and closes without JavaScript.
// Each option is a link, so choosing one applies the filter immediately.
export function FilterDropdown({
  label,
  value,
  options,
  align = "start",
  className = "",
}: {
  label: string;
  value: string;
  options: FilterOption[];
  align?: "start" | "end";
  className?: string;
}) {
  return (
    <details className={`group relative min-w-0 ${className}`}>
      <summary className="flex h-14 cursor-pointer list-none items-center justify-between gap-3 rounded-full border border-blush-deep/25 bg-surface px-5 transition hover:border-brown group-open:border-brown [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-muted">{label}</span>
          <span className="block truncate font-display text-[17px] leading-tight text-espresso">{value}</span>
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-brown transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
      </summary>
      <ul
        aria-label={label}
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
