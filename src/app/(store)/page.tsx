import Link from "next/link";
import { ArrowRight, CalendarDays, CreditCard, MessageCircle, Package, Search, ShieldCheck, Truck } from "lucide-react";

import { ProductCard } from "@/components/store/ProductCard";
import { CATEGORY_LABELS, getHomeProducts, listProducts } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { HeroReel } from "@/components/store/HeroReel";
import { Reveal } from "@/components/store/Reveal";
import { InView } from "@/components/store/InView";

const HERO_WORDS = [
  { text: "Pieces" },
  { text: "chosen" },
  { text: "with" },
  { text: "care," },
  { text: "ready", em: true },
  { text: "for" },
  { text: "your" },
  { text: "wardrobe." },
];

const TRUST = [
  { icon: ShieldCheck, title: "Secure payment", body: "Card, bank transfer and USSD." },
  { icon: Truck, title: "Saturday delivery", body: "Order by Friday 7pm." },
  { icon: Package, title: "Stockpile", body: "Keep paid pieces for a month." },
];

const STEPS = [
  { icon: Search, title: "Choose your size", body: "Each product shows UK sizes, measurements and how many pieces are left." },
  { icon: CreditCard, title: "Pay securely", body: "Your order is confirmed only after the payment is verified. Adding to your bag does not reserve a piece." },
  { icon: CalendarDays, title: "Deliver or stockpile", body: "Choose a Saturday delivery by Friday 7pm, pick up, or add the paid piece to your stockpile for one month." },
];

export default async function HomePage({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  const sp = await searchParams;
  const cat = sp.cat && sp.cat in CATEGORY_LABELS ? sp.cat : undefined;
  const [{ newest, thrifted }, settings, categoryList] = await Promise.all([
    getHomeProducts(),
    getSettings(),
    listProducts({ category: cat, page: 1 }),
  ]);
  const categoryPieces = categoryList.items.slice(0, 4);
  const categoryHref = cat ? `/shop?category=${cat}` : "/shop";

  return (
    <>
      {/* Hero: full-bleed video with the headline over it on phones; arched video beside the copy on laptops */}
      <section aria-label="Introduction">
        <HeroReel>
          <p className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.26em] text-blush md:text-blush-deep">
            <span aria-hidden="true" className="h-px w-8 bg-current" />
            Women&rsquo;s boutique · New and thrifted
          </p>
          <h1 className="mt-4 font-display text-[44px] font-medium leading-[0.96] sm:text-6xl xl:text-[88px]">
            <InView as="span">
              {HERO_WORDS.map((w, i) => (
                <span key={i} className={`hero-word mr-[0.22em] ${w.em ? "italic text-blush md:text-blush-deep" : ""}`} style={{ ["--i" as string]: i }}>
                  {w.text}
                </span>
              ))}
            </InView>
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-cream/85 md:text-muted md:text-[17px]">
            Shop new arrivals and carefully checked thrifted pieces. Pay securely, then have it delivered on a Saturday or keep it in your stockpile.
          </p>
          <div className="mt-6 grid grid-cols-1 gap-3 sm:flex sm:flex-row">
            <Link href="/shop?collection=new" className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-cream px-8 text-sm font-medium tracking-[0.08em] text-espresso transition hover:bg-blush-soft md:bg-brown md:text-cream md:hover:bg-brown-hover">
              Shop new arrivals <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/shop?collection=thrifted" className="inline-flex h-14 items-center justify-center rounded-full border border-cream/70 px-8 text-sm tracking-[0.08em] text-cream transition hover:bg-cream/10 md:border-brown md:text-brown md:hover:bg-blush-soft">
              Shop thrifted
            </Link>
          </div>
        </HeroReel>
      </section>

      {/* Tagline band */}
      <section className="bg-blush text-espresso">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-1 px-5 py-4 font-display text-xl md:justify-between md:px-8 md:py-5 md:text-3xl">
          <span>Curated.</span>
          <span className="italic text-brown">Chosen.</span>
          <span>Checked.</span>
          <span className="italic text-brown">Delivered on Saturdays.</span>
        </div>
      </section>

      {/* Trust: three compact columns on phones, cards on laptops */}
      <section className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-10">
        <ul className="grid grid-cols-3 gap-2 md:gap-5">
          {TRUST.map(({ icon: Icon, title, body }) => (
            <li key={title} className="flex flex-col items-center gap-2 rounded-2xl bg-surface p-3 text-center shadow-[0_10px_26px_-20px_rgba(93,59,46,0.55)] md:flex-row md:items-start md:gap-4 md:p-5 md:text-left">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blush-soft md:h-11 md:w-11">
                <Icon className="h-5 w-5 text-brown" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-[12px] font-medium leading-tight md:text-sm">{title}</span>
                <span className="mt-0.5 hidden text-sm text-muted md:block">{body}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Shop by category: chips above a two-column grid on phones; side list and four across on laptops */}
      <section id="shop-by-category" className="mx-auto max-w-7xl scroll-mt-24 px-4 md:px-8">
        <Reveal>
          <div className="md:grid md:grid-cols-[250px_minmax(0,1fr)] md:gap-14">
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-blush-deep">Browse</p>
              <h2 className="mt-1.5 font-display text-4xl font-medium leading-none md:mt-2 md:text-5xl">Shop by Category</h2>
              <nav aria-label="Categories" className="rail -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:mt-7 md:flex-col md:gap-1 md:overflow-visible md:px-0">
                {[["", "All pieces"], ...Object.entries(CATEGORY_LABELS)].map(([key, label]) => {
                  const active = (key || "all") === (cat || "all");
                  return (
                    <Link
                      key={key || "all"}
                      href={key ? `/?cat=${key}#shop-by-category` : "/#shop-by-category"}
                      scroll={false}
                      aria-current={active ? "true" : undefined}
                      className={`inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 font-display text-[18px] transition md:min-h-0 md:border-0 md:px-0 md:py-1.5 md:text-2xl ${
                        active
                          ? "border-brown bg-brown text-cream md:!bg-transparent md:!text-espresso md:italic"
                          : "border-blush-deep/25 bg-surface text-espresso hover:text-brown md:text-muted"
                      }`}
                    >
                      <span aria-hidden="true" className={`hidden h-1.5 w-1.5 rounded-full md:inline-block ${active ? "bg-blush-deep" : "bg-transparent"}`} />
                      {label}
                    </Link>
                  );
                })}
              </nav>
              <Link href={categoryHref} className="mt-6 hidden w-fit items-center gap-2 rounded-full border border-brown px-6 py-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-brown transition hover:bg-brown hover:text-cream md:inline-flex">
                View all <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-6 min-w-0 md:mt-0">
              {categoryPieces.length > 0 ? (
                <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-6">
                  {categoryPieces.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              ) : (
                <p className="rounded-2xl bg-surface p-6 text-sm text-muted">New pieces for this category are on the way.</p>
              )}
              <Link href={categoryHref} className="mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-full border border-brown text-[12px] font-semibold uppercase tracking-[0.18em] text-brown md:hidden">
                View all <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* New arrivals: swipeable rail on phones, grid on laptops */}
      <section className="mx-auto mt-14 max-w-7xl md:mt-24 md:px-8">
        <Reveal>
          <div className="mb-5 flex items-end justify-between gap-4 px-4 md:mb-6 md:px-0">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-blush-deep">Just in</p>
              <h2 className="mt-1.5 font-display text-4xl font-medium md:mt-2 md:text-5xl">New <span className="italic text-blush-deep">arrivals</span></h2>
            </div>
            <Link href="/shop?collection=new" className="hidden items-center gap-2 rounded-full border border-brown px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-brown transition hover:bg-brown hover:text-cream sm:inline-flex">
              View all <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="rail -mx-0 flex gap-3 overflow-x-auto px-4 pb-3 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:px-0">
            {newest.map((p, i) => (
              <div key={p.id} className="w-[58%] shrink-0 sm:w-[40%] md:w-auto">
                <ProductCard product={p} priority={i < 2} />
              </div>
            ))}
          </div>
          <Link href="/shop?collection=new" className="mx-4 mt-4 flex h-12 items-center justify-center gap-2 rounded-full border border-brown text-[12px] font-semibold uppercase tracking-[0.18em] text-brown md:hidden">
            View all new arrivals <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Reveal>
      </section>

      {/* Thrifted edit */}
      {thrifted.length > 0 ? (
        <section className="mx-auto mt-14 max-w-7xl px-4 md:mt-24 md:px-8">
          <Reveal>
            <div className="rounded-[28px] bg-blush-soft p-5 md:grid md:grid-cols-[1fr_2fr] md:gap-12 md:rounded-[36px] md:p-12">
              <div className="md:flex md:flex-col md:justify-center">
                <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-blush-deep">Pre-loved, carefully checked</p>
                <h2 className="mt-2 font-display text-4xl font-medium leading-[1.02] md:mt-3 md:text-6xl">The <span className="italic text-blush-deep">thrifted</span> edit</h2>
                <p className="mt-3 text-sm leading-relaxed text-muted md:mt-4 md:text-base">
                  Every thrifted piece is listed with its size, measurements and any flaws, photographed. Each one is a single piece.
                </p>
                <Link href="/shop?collection=thrifted" className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brown px-7 text-sm text-cream transition hover:bg-brown-hover md:mt-7 md:w-fit md:h-14">
                  Shop thrifted <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
              <div className="mt-6 grid min-w-0 grid-cols-2 gap-3 md:mt-0 md:grid-cols-4 md:gap-5">
                {thrifted.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          </Reveal>
        </section>
      ) : null}

      {/* How it works: stacked steps on phones, three columns on laptops */}
      <section className="mx-auto mt-14 max-w-7xl px-4 md:mt-24 md:px-8">
        <Reveal>
          <div className="text-left md:text-center">
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-blush-deep">Simple as three steps</p>
            <h2 className="mt-1.5 font-display text-4xl font-medium md:mt-2 md:text-5xl">How it <span className="italic text-blush-deep">works</span></h2>
          </div>
          <ol className="mt-6 grid gap-3 md:mt-10 md:grid-cols-3 md:gap-5">
            {STEPS.map(({ icon: Icon, title, body }, i) => (
              <li key={title} className="relative flex gap-4 overflow-hidden rounded-2xl bg-surface p-5 shadow-[0_14px_34px_-26px_rgba(93,59,46,0.55)] md:block md:rounded-[28px] md:p-7">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blush md:h-12 md:w-12">
                  <Icon className="h-5 w-5 text-brown" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-[22px] font-medium leading-tight md:mt-5 md:text-2xl">
                    <span className="mr-1 italic text-blush-deep">{i + 1}.</span>
                    {title}
                  </span>
                  <span className="mt-1.5 block text-sm leading-relaxed text-muted">{body}</span>
                </span>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      {/* WhatsApp contact */}
      <section className="mx-auto mb-4 mt-14 max-w-7xl px-4 md:mt-24 md:px-8">
        <Reveal>
          <div className="flex flex-col gap-5 rounded-[28px] bg-brown p-6 text-cream md:flex-row md:items-center md:justify-between md:rounded-[36px] md:p-14">
            <div>
              <h2 className="font-display text-3xl font-medium leading-tight md:text-5xl">Need help <span className="italic text-blush">choosing a size?</span></h2>
              <p className="mt-2 max-w-lg text-sm text-beige md:mt-3 md:text-base">Message us on WhatsApp and we will send measurements or photos.</p>
            </div>
            <a
              href={`https://wa.me/${settings.whatsapp_number}`}
              className="inline-flex h-14 shrink-0 items-center justify-center gap-2 rounded-full bg-cream px-8 text-sm tracking-[0.06em] text-espresso hover:bg-blush-soft"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> Chat on WhatsApp
            </a>
          </div>
        </Reveal>
      </section>
    </>
  );
}
