import Link from "next/link";
import type { Metadata } from "next";
import { Search } from "lucide-react";
import { ProductCard } from "@/components/store/ProductCard";
import { Reveal } from "@/components/store/Reveal";
import { CATEGORY_LABELS, COLLECTIONS, listProducts } from "@/lib/catalog";

export const metadata: Metadata = { title: "Shop" };

type SearchParams = Promise<{ category?: string; collection?: string; q?: string; sort?: string; page?: string }>;

const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const { items, hasMore } = await listProducts({
    category: sp.category,
    collection: sp.collection,
    q: sp.q,
    sort: sp.sort,
    page,
  });

  const heading =
    (sp.collection && COLLECTIONS[sp.collection as keyof typeof COLLECTIONS]) ||
    (sp.category && CATEGORY_LABELS[sp.category as keyof typeof CATEGORY_LABELS]) ||
    "All pieces";

  // Builds a link that keeps the current filters and changes one of them.
  const link = (changes: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const merged = { ...sp, page: undefined, ...changes } as Record<string, string | undefined>;
    for (const [k, v] of Object.entries(merged)) if (v) params.set(k, v);
    const qs = params.toString();
    return qs ? `/shop?${qs}` : "/shop";
  };

  const activeFilters = [sp.category, sp.collection, sp.q].filter(Boolean).length;

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 md:px-8 md:pt-10">
      <header className="rounded-[28px] bg-blush-soft px-5 py-6 md:rounded-[32px] md:px-12 md:py-14">
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-blush-deep">Shop</p>
        <h1 className="mt-1.5 font-display text-4xl font-medium leading-none md:mt-2 md:text-7xl">{heading}</h1>
      </header>

      {/* Search */}
      <form id="search" action="/shop" className="mt-6 flex scroll-mt-24 gap-2" role="search">
        {sp.category ? <input type="hidden" name="category" value={sp.category} /> : null}
        {sp.collection ? <input type="hidden" name="collection" value={sp.collection} /> : null}
        <label htmlFor="q" className="sr-only">Search pieces</label>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={sp.q ?? ""}
            placeholder="Search dresses, tops, sets…"
            className="h-12 w-full rounded-full border border-line bg-surface pl-11 pr-4 text-[15px] placeholder:text-muted focus:border-brown focus:outline-none"
          />
        </div>
        <button type="submit" className="inline-flex h-12 items-center gap-2 rounded-full bg-brown px-5 text-sm text-cream"><Search className="h-4 w-4" aria-hidden="true" /><span className="hidden sm:inline">Search</span></button>
      </form>

      {/* Phones: category and collection as drop-downs. Works without JavaScript. */}
      <form action="/shop" className="mt-5 grid grid-cols-2 gap-3 md:hidden" aria-label="Filter pieces">
        {sp.q ? <input type="hidden" name="q" value={sp.q} /> : null}
        {sp.sort ? <input type="hidden" name="sort" value={sp.sort} /> : null}
        <label className="flex flex-col gap-1.5 text-[12px] font-medium uppercase tracking-[0.12em] text-muted">
          Category
          <select name="category" defaultValue={sp.category ?? ""} className="h-12 rounded-full border border-blush-deep/25 bg-surface px-4 text-[15px] normal-case tracking-normal text-espresso">
            <option value="">All categories</option>
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-[12px] font-medium uppercase tracking-[0.12em] text-muted">
          Collection
          <select name="collection" defaultValue={sp.collection ?? ""} className="h-12 rounded-full border border-blush-deep/25 bg-surface px-4 text-[15px] normal-case tracking-normal text-espresso">
            <option value="">Any collection</option>
            {Object.entries(COLLECTIONS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </label>
        <button type="submit" className="col-span-2 h-12 rounded-full bg-brown text-sm font-medium tracking-[0.08em] text-cream transition hover:bg-brown-hover">
          Show pieces
        </button>
      </form>

      {/* Category chips: swipe on laptops */}
      <nav aria-label="Categories" className="rail -mx-4 mt-5 hidden gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex md:flex-wrap md:px-0">
        <Chip href={link({ category: undefined, collection: sp.collection })} active={!sp.category}>All</Chip>
        {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
          <Chip key={key} href={link({ category: key })} active={sp.category === key}>{label}</Chip>
        ))}
      </nav>

      <div className="mt-3 hidden items-center gap-2 overflow-x-auto pb-1 text-[13px] md:flex md:flex-wrap">
        <span className="shrink-0 text-muted">Collection:</span>
        <Chip href={link({ collection: undefined })} active={!sp.collection} small>Any</Chip>
        {Object.entries(COLLECTIONS).map(([key, label]) => (
          <Chip key={key} href={link({ collection: key })} active={sp.collection === key} small>{label}</Chip>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-sm">
        <p className="text-muted">
          {items.length} piece{items.length === 1 ? "" : "s"}
          {activeFilters ? <span> · {activeFilters} filter{activeFilters === 1 ? "" : "s"}</span> : null}
        </p>
        <details className="relative">
          <summary className="cursor-pointer list-none underline underline-offset-4 [&::-webkit-details-marker]:hidden">Sort</summary>
          <ul className="absolute right-0 top-7 z-10 w-56 border border-line bg-cream py-2">
            {SORTS.map((s) => (
              <li key={s.value}>
                <Link href={link({ sort: s.value })} className="block px-4 py-2.5 hover:bg-linen">
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      </div>

      {items.length === 0 ? (
        <div className="mt-16 border border-dashed border-line p-10 text-center">
          <p className="font-display text-2xl">Nothing matches yet.</p>
          <p className="mt-2 text-sm text-muted">New pieces are added every week. Try another category or clear your filters.</p>
          <Link href="/shop" className="mt-5 inline-block text-sm underline underline-offset-4">Clear filters</Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
          {items.map((p, i) => (
            <Reveal key={p.id}><ProductCard product={p} priority={i < 2} /></Reveal>
          ))}
        </div>
      )}

      {hasMore || page > 1 ? (
        <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-4 pb-6 text-sm">
          {page > 1 ? <Link href={link({ page: String(page - 1) })} className="h-11 border border-line px-5 leading-[2.75rem]">Previous</Link> : null}
          <span className="text-muted">Page {page}</span>
          {hasMore ? <Link href={link({ page: String(page + 1) })} className="h-11 border border-brown bg-brown px-5 leading-[2.75rem] text-cream">Next</Link> : null}
        </nav>
      ) : null}
    </div>
  );
}

function Chip({ href, active, children, small = false }: { href: string; active: boolean; children: React.ReactNode; small?: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full border px-5 transition hover:-translate-y-px hover:border-brown ${small ? "min-h-11 py-1.5 text-[12px] md:min-h-9" : "text-[13px]"} ${
        active ? "border-brown bg-brown text-cream" : "border-blush-deep/25 bg-surface text-espresso hover:border-brown"
      }`}
    >
      {children}
    </Link>
  );
}
