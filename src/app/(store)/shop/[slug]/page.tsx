import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ProductCard, StockLabel } from "@/components/store/ProductCard";
import { SubmitButton } from "@/components/store/SubmitButton";
import { HoverVideo } from "@/components/store/HoverVideo";
import { availableOf, getProductBySlug, listProducts, CATEGORY_LABELS } from "@/lib/catalog";
import { formatNaira } from "@/lib/format";
import { addToCart } from "../../cart/actions";
import { Info, Ruler, Truck } from "lucide-react";

type Params = Promise<{ slug: string }>;
type Search = Promise<{ error?: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Not found" };
  return { title: product.name, description: product.description.slice(0, 150) };
}

export default async function ProductPage({ params, searchParams }: { params: Params; searchParams: Search }) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const product = await getProductBySlug(slug);
  if (!product || product.status === "archived") notFound();

  const left = availableOf(product);
  const soldOut = left === 0;
  const onSale = product.compareAtKobo !== null && product.compareAtKobo > product.priceKobo;
  const related = (await listProducts({ category: product.category, page: 1 })).items
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  const errorMessage =
    sp.error === "size"
      ? "Please choose a size first."
      : sp.error === "sold"
        ? "Sorry, the last piece has just been taken. Check the other pieces in the shop."
        : null;

  return (
    <div className="mx-auto max-w-7xl px-0 pt-0 md:px-8 md:pt-10">
      <nav aria-label="Breadcrumb" className="px-4 pt-4 text-[12px] uppercase tracking-[0.14em] text-muted md:px-0">
        <Link href="/shop">Shop</Link> <span aria-hidden="true">/</span>{" "}
        <Link href={`/shop?category=${product.category}`}>{CATEGORY_LABELS[product.category]}</Link>
      </nav>

      <div className="mt-4 grid gap-8 md:grid-cols-[1.1fr_1fr] md:gap-14">
        {/* Gallery: horizontal swipe on phones, stacked on desktop */}
        <div className="min-w-0">
          <div className="rail flex overflow-x-auto md:grid md:grid-cols-1 md:gap-3 md:overflow-visible">
            {product.videoUrl ? (
              <div className="w-full shrink-0 px-4 md:px-0">
                <div className="aspect-[4/5] w-full overflow-hidden rounded-[24px] bg-linen md:rounded-[28px]">
                  <HoverVideo src={product.videoUrl} poster={product.images[0]} alt={`${product.name}, looping video`} mode="loop" />
                </div>
              </div>
            ) : null}
            {(product.images.length ? product.images : ["/hero.svg"]).map((src, i) => (
              <div key={src + i} className="w-full shrink-0 px-4 md:px-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`${product.name}, photo ${i + 1}`}
                  className={`aspect-[4/5] w-full rounded-[24px] object-cover md:rounded-[28px] ${soldOut ? "opacity-70 grayscale-[30%]" : ""}`}
                  loading={i === 0 ? "eager" : "lazy"}
                />
              </div>
            ))}
          </div>
          {product.images.length > 1 ? (
            <p className="px-4 pt-2 text-center text-[11px] uppercase tracking-[0.16em] text-muted md:hidden">Swipe for more photos</p>
          ) : null}
        </div>

        {/* Details */}
        <div className="flex flex-col gap-6 px-4 md:px-0 md:pt-2">
          <div>
            <div className="flex flex-wrap gap-2 text-[10px] font-medium uppercase tracking-[0.14em]">
              <span className={`px-2 py-1 ${product.condition === "thrifted" ? "bg-beige" : "bg-linen"}`}>
                {product.condition === "thrifted" ? "Thrifted · one of a kind" : "New"}
              </span>
              {onSale ? <span className="bg-rose px-2 py-1 text-cream">Sale</span> : null}
              {product.isClearance ? <span className="bg-brown px-2 py-1 text-cream">Clearance</span> : null}
            </div>
            <h1 className="mt-3 font-display text-4xl leading-[1.05] md:text-5xl">{product.name}</h1>
            <div className="mt-3 flex items-baseline gap-3 text-xl">
              <span className="font-medium">{formatNaira(product.priceKobo)}</span>
              {onSale ? <span className="text-base text-muted line-through">{formatNaira(product.compareAtKobo!)}</span> : null}
            </div>
            <div className="mt-2">
              <StockLabel quantity={product.quantity} sold={product.sold} />
            </div>
          </div>

          {/* Add to bag. Size chips are plain radio inputs so this works without JavaScript. */}
          <form id="add-form" action={addToCart} className="flex flex-col gap-5">
            <input type="hidden" name="productId" value={product.id} />
            {product.sizes.length > 0 ? (
              <fieldset>
                <legend className="mb-3 flex w-full items-center justify-between text-[12px] uppercase tracking-[0.14em] text-muted">
                  <span>Size (UK)</span>
                  <Link href="#measurements" className="inline-flex items-center gap-1.5 normal-case tracking-normal underline underline-offset-4 hover:text-brown"><Ruler className="h-3.5 w-3.5" aria-hidden="true" />Size guide</Link>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <label key={size} className="relative">
                      <input
                        type="radio"
                        name="size"
                        value={size}
                        className="peer sr-only"
                        required
                        disabled={soldOut}
                        defaultChecked={product.sizes.length === 1}
                      />
                      <span className="flex h-12 min-w-12 cursor-pointer items-center justify-center rounded-full border border-blush-deep/25 bg-surface px-5 text-sm transition hover:-translate-y-px hover:border-brown peer-checked:border-brown peer-checked:bg-brown peer-checked:text-cream peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blush-deep peer-disabled:cursor-not-allowed peer-disabled:opacity-40">
                        {size}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : null}

            {errorMessage ? (
              <p role="alert" className="border border-danger/30 bg-surface p-3 text-sm text-danger">{errorMessage}</p>
            ) : null}

            <div className="hidden md:block">
              <SubmitButton form="add-form" disabled={soldOut} className="h-14 w-full">
                {soldOut ? "Sold out" : "Add to bag"}
              </SubmitButton>
            </div>
            <p className="text-[13px] leading-relaxed text-muted">
              Adding to your bag does not reserve this piece. It is yours once payment is verified.
            </p>
          </form>

          {product.description ? (
            <p className="text-[15px] leading-relaxed text-espresso/90">{product.description}</p>
          ) : null}

          {product.condition === "thrifted" ? (
            <div className="border border-line bg-linen p-4 text-sm">
              <p className="flex items-center gap-2 font-medium"><Info className="h-4 w-4 text-brown" aria-hidden="true" />Condition report</p>
              <p className="mt-1 text-muted">{product.flaws ?? "No visible flaws found on inspection."}</p>
            </div>
          ) : null}

          <div id="measurements" className="scroll-mt-24">
            <p className="text-[12px] uppercase tracking-[0.14em] text-muted">Measurements</p>
            <table className="mt-3 w-full text-sm">
              <tbody>
                {product.measurements.map((m) => (
                  <tr key={m.label} className="border-b border-line">
                    <th scope="row" className="py-2.5 text-left font-normal text-muted">{m.label}</th>
                    <td className="py-2.5 text-right">{m.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-xs text-muted">Measurements are taken flat, in centimetres.</p>
          </div>

          <details className="border-t border-line pt-4 text-sm">
            <summary className="flex cursor-pointer list-none items-center gap-2 font-medium [&::-webkit-details-marker]:hidden"><Truck className="h-4 w-4 text-brown" aria-hidden="true" />Delivery, stockpile and returns</summary>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-muted">
              <li>Saturday delivery. Order by Friday 7pm, or your order moves to the next Saturday.</li>
              <li>Pickup is also available.</li>
              <li>Paid pieces can be kept in your stockpile for one calendar month from your first stockpiled purchase.</li>
            </ul>
            <Link href="/policies" className="mt-3 inline-block underline underline-offset-4">Read the full policy</Link>
          </details>
        </div>
      </div>

      {/* Sticky add-to-bag bar for phones, sits above the bottom navigation */}
      <div className="safe-bottom fixed inset-x-0 bottom-16 z-30 border-t border-line bg-cream/95 px-4 py-3 backdrop-blur md:hidden">
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-lg leading-tight">{product.name}</p>
            <p className="text-sm">{formatNaira(product.priceKobo)} · {soldOut ? "Sold out" : `${left} available`}</p>
          </div>
          <SubmitButton form="add-form" disabled={soldOut} className="h-12 px-6">
            {soldOut ? "Sold out" : "Add to bag"}
          </SubmitButton>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="mt-16 px-4 md:px-0">
          <h2 className="font-display text-3xl">You may also like</h2>
          <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      ) : null}
      <div className="h-28 md:hidden" aria-hidden="true" />
    </div>
  );
}
