import Link from "next/link";
import { formatNaira } from "@/lib/format";
import { availableOf } from "@/lib/catalog";
import type { schema } from "@/db";
import { HoverVideo } from "./HoverVideo";
import { QuickAdd } from "./QuickAdd";

type Product = typeof schema.products.$inferSelect;

type Tone = "soldout" | "sale" | "low" | "new" | "thrift";
type Badge = { label: string; tone: Tone };

/** Colours are used by priority: sold out, then sale, then last pieces are loud; new and thrifted are quiet. */
const TONE: Record<Tone, string> = {
  soldout: "text-espresso",
  sale: "text-rose",
  low: "text-warning",
  new: "text-brown",
  thrift: "text-sage-ink",
};

/** At most two badges per card, most important first. */
export function cardBadges(p: Product): Badge[] {
  const left = availableOf(p);
  const onSale = p.compareAtKobo !== null && p.compareAtKobo > p.priceKobo;
  if (left === 0) return [{ label: "Sold out", tone: "soldout" }];
  const list: Badge[] = [];
  if (onSale) list.push({ label: "Sale", tone: "sale" });
  list.push(p.condition === "thrifted" ? { label: "Thrifted", tone: "thrift" } : { label: "New", tone: "new" });
  return list.slice(0, 2);
}

export function StockLabel({ quantity, sold }: { quantity: number; sold: number }) {
  const left = Math.max(0, quantity - sold);
  if (left === 0) return <span className="inline-flex items-center gap-1.5 text-[12px] font-medium uppercase tracking-wide text-rose"><span className="h-1.5 w-1.5 rounded-none bg-rose" aria-hidden="true" />Sold Out</span>;
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] font-medium tracking-wide text-sage-ink">
      <span className="h-1.5 w-1.5 rounded-none bg-success" aria-hidden="true" />{left} Available
    </span>
  );
}

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const soldOut = availableOf(product) === 0;
  const image = product.images[0];
  const onSale = product.compareAtKobo !== null && product.compareAtKobo > product.priceKobo;
  return (
    <article className="group flex min-w-0 flex-col">
      <div className="relative overflow-hidden rounded-[24px] bg-linen">
        <Link href={`/shop/${product.slug}`} className="block">
          <div className="aspect-[4/5] w-full">
            {product.videoUrl ? (
              <HoverVideo src={product.videoUrl} poster={image} alt={`${product.name}, video preview`} className={soldOut ? "opacity-60 grayscale-[30%]" : ""} />
            ) : image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image}
                alt={product.name}
                loading={priority ? "eager" : "lazy"}
                decoding="async"
                className={`h-full w-full object-cover transition duration-500 group-hover:scale-[1.02] ${soldOut ? "opacity-60 grayscale-[30%]" : ""}`}
              />
            ) : null}
          </div>
        </Link>
        <div className="absolute left-2 top-2 flex flex-wrap gap-1.5">
          {cardBadges(product).map((b) => (
            <span key={b.label} className={`rounded-full bg-cream/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] shadow-sm ${TONE[b.tone]}`}>
              {b.label}
            </span>
          ))}
        </div>
        <div className="absolute bottom-2 right-2">
          <QuickAdd productId={product.id} slug={product.slug} name={product.name} sizes={product.sizes} soldOut={soldOut} />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-1 pt-3">
        <Link href={`/shop/${product.slug}`} className="font-display text-[20px] font-medium leading-tight text-espresso transition-colors group-hover:text-blush-deep sm:text-[22px]">
          {product.name}
        </Link>
        <div className="flex flex-wrap items-baseline gap-x-2 text-[15px]">
          <span className="font-medium">{formatNaira(product.priceKobo)}</span>
          {onSale ? <span className="text-sm text-muted line-through decoration-rose/60">{formatNaira(product.compareAtKobo!)}</span> : null}
        </div>
        <div className="mt-auto pt-1">
          <StockLabel quantity={product.quantity} sold={product.sold} />
        </div>
      </div>
    </article>
  );
}
