import Link from "next/link";
import type { Metadata } from "next";
import { inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { readCart } from "@/lib/cart";
import { formatNaira } from "@/lib/format";
import { availableOf } from "@/lib/catalog";
import { removeFromCart } from "./actions";
import { ArrowRight, ShoppingCart, Trash2 } from "lucide-react";

export const metadata: Metadata = { title: "Bag" };

export default async function CartPage() {
  const lines = await readCart();
  const ids = [...new Set(lines.map((l) => l.productId))];
  const rows = ids.length ? await db.select().from(schema.products).where(inArray(schema.products.id, ids)) : [];
  const byId = new Map(rows.map((p) => [p.id, p]));

  const items = lines
    .map((line) => ({ line, product: byId.get(line.productId) }))
    .filter((x): x is { line: typeof lines[number]; product: (typeof rows)[number] } => Boolean(x.product));
  const subtotal = items.reduce((sum, { line, product }) => sum + product.priceKobo * line.qty, 0);
  const hasProblem = items.some(({ line, product }) => availableOf(product) < line.qty || product.status !== "active");

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center md:px-8">
        <ShoppingCart className="mx-auto h-10 w-10 text-brown" aria-hidden="true" />
        <p className="mt-4 text-[11px] uppercase tracking-[0.2em] text-muted">Your bag</p>
        <h1 className="mt-2 font-display text-4xl">Your bag is empty</h1>
        <p className="mt-3 text-muted">New pieces are added every week. Thrifted pieces are one of a kind.</p>
        <Link href="/shop" className="mt-8 inline-flex h-12 items-center gap-2 bg-brown px-8 text-sm tracking-wide text-cream transition hover:-translate-y-px hover:bg-brown-hover">
          <ArrowRight className="h-4 w-4" aria-hidden="true" /> Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-12">
      <h1 className="font-display text-4xl md:text-5xl">Your bag</h1>
      <p className="mt-2 text-sm text-muted">Items in your bag are not reserved. Pay to secure them.</p>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <ul className="divide-y divide-line border-y border-line">
          {items.map(({ line, product }) => {
            const left = availableOf(product);
            const problem = left < line.qty || product.status !== "active";
            return (
              <li key={`${line.productId}-${line.size}`} className="flex gap-4 py-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={product.images[0]} alt="" loading="lazy" decoding="async" className="h-28 w-22 shrink-0 object-cover sm:h-36 sm:w-28" />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <Link href={`/shop/${product.slug}`} className="font-display text-xl leading-tight">{product.name}</Link>
                  <p className="text-sm text-muted">
                    {line.size ? `UK ${line.size}` : "One size"} · {product.condition === "thrifted" ? "Thrifted" : "New"}
                  </p>
                  <p className="text-sm font-medium">{formatNaira(product.priceKobo)}</p>
                  {problem ? (
                    <p role="alert" className="text-sm text-danger">
                      {left === 0 ? "This piece has sold out. Remove it to continue." : "Only a few left. Please review your bag."}
                    </p>
                  ) : null}
                  <form action={removeFromCart} className="mt-auto">
                    <input type="hidden" name="productId" value={line.productId} />
                    <input type="hidden" name="size" value={line.size ?? ""} />
                    <button type="submit" className="inline-flex items-center gap-1.5 text-sm text-muted underline underline-offset-4 transition hover:text-rose"><Trash2 className="h-3.5 w-3.5" aria-hidden="true" />Remove</button>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>

        <aside className="h-fit border border-line bg-surface p-6 lg:sticky lg:top-28">
          <div className="flex items-center justify-between text-sm">
            <span>Subtotal</span>
            <span className="font-medium">{formatNaira(subtotal)}</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Delivery fee, or pickup, is chosen at checkout and shown before you pay.
          </p>
          {hasProblem ? (
            <p className="mt-4 text-sm text-danger">Please remove sold-out items before checking out.</p>
          ) : null}
          <Link
            href="/checkout"
            aria-disabled={hasProblem}
            className={`mt-6 flex h-14 items-center justify-center bg-brown text-sm tracking-[0.08em] text-cream hover:bg-espresso ${hasProblem ? "pointer-events-none opacity-50" : ""}`}
          >
            Checkout
          </Link>
          <p className="mt-4 text-center text-xs text-muted">
            <Link href="/shop" className="underline underline-offset-4">Continue shopping</Link>
          </p>
        </aside>
      </div>
    </div>
  );
}
