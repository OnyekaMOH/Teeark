import Link from "next/link";
import type { Metadata } from "next";
import { ProductCard } from "@/components/store/ProductCard";
import { CATEGORY_LABELS, listProducts } from "@/lib/catalog";

export const metadata: Metadata = { title: "Style preview", robots: { index: false, follow: false } };

/** Preview of an editorial layout for the homepage. Not linked from the site. */
export default async function StylePreviewPage() {
  const { items } = await listProducts({ page: 1 });
  const latest = items.slice(0, 4);
  const withPhotos = items.filter((p) => p.images[0]);
  const heroLeft = withPhotos[0]?.images[0];
  const heroRight = withPhotos[1]?.images[0];

  return (
    <div className="bg-cream text-espresso">
      <div className="bg-brown px-4 py-2 text-center text-[11px] uppercase tracking-[0.2em] text-cream">
        Style preview · not the live homepage
      </div>

      {/* Hero: two looks side by side, centred serif tagline on the photo */}
      <section className="relative">
        <div className="grid grid-cols-2 md:grid-cols-2">
          {heroLeft ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={heroLeft} alt="" className="h-[68svh] w-full object-cover md:h-[82svh]" />
          ) : (
            <div className="h-[68svh] bg-linen md:h-[82svh]" />
          )}
          {heroRight ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={heroRight} alt="" className="h-[68svh] w-full object-cover md:h-[82svh]" />
          ) : (
            <div className="h-[68svh] bg-beige md:h-[82svh]" />
          )}
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-espresso/20 px-6 text-center">
          <h1 className="font-display text-4xl leading-tight text-cream md:text-6xl">
            Elegance, chosen for<br className="hidden md:block" /> your most memorable moments.
          </h1>
          <Link href="/shop" className="mt-8 bg-cream px-8 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-brown transition hover:bg-blush-soft">
            Shop now
          </Link>
        </div>
      </section>

      {/* Latest collection: uppercase serif heading, four pieces, small captions */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-3xl uppercase tracking-[0.12em] md:text-4xl">Latest collection</h2>
          <Link href="/shop?collection=new" className="hidden bg-brown px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-cream transition hover:bg-brown-hover md:inline-block">
            Shop all
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
          {latest.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 2} />
          ))}
        </div>
        <Link href="/shop?collection=new" className="mt-10 block bg-brown py-3 text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-cream transition hover:bg-brown-hover md:hidden">
          Shop all
        </Link>
      </section>

      {/* Shop by category: editorial tiles over the same photography */}
      <section className="bg-linen px-5 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-7xl">
          <h2 className="font-display text-3xl uppercase tracking-[0.12em] md:text-4xl">Shop by category</h2>
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-5">
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <Link key={key} href={`/shop?category=${key}`} className="group block">
                <div className="aspect-[3/4] overflow-hidden bg-beige">
                  {withPhotos.find((p) => p.category === key)?.images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={withPhotos.find((p) => p.category === key)!.images[0]} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  ) : null}
                </div>
                <p className="mt-3 flex items-center justify-between font-display text-xl uppercase tracking-[0.08em]">
                  {label}
                  <span className="text-[11px] font-semibold tracking-[0.18em] text-brown underline underline-offset-4">Shop now</span>
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Join us: quiet newsletter band */}
      <section className="px-5 py-20 text-center md:py-28">
        <h2 className="font-display text-4xl uppercase tracking-[0.12em] md:text-5xl">Join us</h2>
        <p className="mx-auto mt-4 max-w-md text-sm text-muted">Be first to see new arrivals and thrifted finds.</p>
        <form className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row" action="#">
          <input type="email" aria-label="Email address" placeholder="Your email" className="h-12 flex-1 border border-line bg-surface px-4 text-sm focus:border-brown focus:outline-none" />
          <button type="button" className="h-12 bg-brown px-7 text-[11px] font-semibold uppercase tracking-[0.2em] text-cream transition hover:bg-brown-hover">Subscribe</button>
        </form>
      </section>

      {/* Footer: large serif wordmark */}
      <footer className="bg-espresso px-5 py-16 text-center text-cream md:py-24">
        <p className="font-display text-6xl font-semibold tracking-[0.18em] md:text-8xl">TEEARK</p>
        <p className="mt-6 text-[11px] uppercase tracking-[0.2em] text-beige">Women&rsquo;s boutique · New and thrifted</p>
      </footer>
    </div>
  );
}
