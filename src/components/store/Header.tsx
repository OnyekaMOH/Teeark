import Link from "next/link";
import { MessageCircle, Search, ShoppingCart, UserRound, Shirt, Sparkles, Layers, Gem, Tag, Package } from "lucide-react";
import { readCart } from "@/lib/cart";
import { getCurrentUser } from "@/lib/auth";
import { CATEGORY_LABELS, COLLECTIONS } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { CartBadge } from "./CartBadge";
import { ThemeToggle } from "./ThemeToggle";

const categories = Object.entries(CATEGORY_LABELS);
const collections = Object.entries(COLLECTIONS);

import type { LucideIcon } from "lucide-react";

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="whitespace-nowrap rounded-full px-3 py-2 text-espresso transition hover:bg-blush-soft hover:text-blush-deep">
      {children}
    </Link>
  );
}

function IconAction({ href, icon: Icon, label }: { href: string; icon: LucideIcon; label: string }) {
  return (
    <Link href={href} aria-label={label} title={label} className="flex h-11 w-11 items-center justify-center rounded-full text-espresso transition hover:-translate-y-px hover:bg-linen hover:text-brown">
      <Icon className="h-5 w-5" aria-hidden="true" />
    </Link>
  );
}

function HeaderAction({ href, icon: Icon, label }: { href: string; icon: LucideIcon; label: string }) {
  return (
    <Link href={href} className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full px-3 text-espresso transition hover:-translate-y-px hover:bg-linen hover:text-brown">
      <Icon className="h-5 w-5" aria-hidden="true" />
      <span>{label}</span>
    </Link>
  );
}

export async function Header() {
  const [cart, user, settings] = await Promise.all([readCart(), getCurrentUser(), getSettings()]);
  const count = cart.reduce((n, l) => n + l.qty, 0);
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-cream/90 backdrop-blur supports-[backdrop-filter]:bg-cream/80">
      <p className="bg-espresso px-4 py-2 text-center text-[10px] font-medium uppercase tracking-[0.2em] text-blush md:text-[11px]">
        <span className="md:hidden">Saturday delivery · Order by Friday 7pm</span>
        <span className="hidden md:inline">Saturday delivery · Order by Friday 7pm · Keep paid pieces in your stockpile for a month</span>
      </p>
      {/* Phone top bar */}
      <div className="flex h-14 items-center justify-between px-4 xl:hidden">
        <details className="relative">
          <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center text-espresso [&::-webkit-details-marker]:hidden" aria-label="Open menu">
            <span className="flex w-5 flex-col gap-[5px]" aria-hidden="true">
              <span className="h-px bg-espresso" />
              <span className="h-px bg-espresso" />
            </span>
          </summary>
          <div className="absolute left-0 top-12 w-[min(20rem,calc(100vw-2rem))] border border-line bg-cream p-5">
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Shop</p>
            <ul className="mt-3 space-y-3 font-display text-2xl">
              {collections.map(([key, label]) => (
                <li key={key}>
                  <Link href={`/shop?collection=${key}`} className="-my-1 block py-2">{label}</Link>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[11px] uppercase tracking-[0.18em] text-muted">Categories</p>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-[15px]">
              {categories.map(([key, label]) => (
                <li key={key}>
                  <Link href={`/shop?category=${key}`} className="-my-1 block py-2">{label}</Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-col gap-3 border-t border-line pt-4 text-sm">
              <Link href={user ? "/account" : "/account/login"} className="-my-1 block py-2 font-medium">{user ? "My account and stockpile" : "Sign in"}</Link>
              <Link href="/track" className="-my-1 block py-2">Track an order</Link>
              <Link href="/policies" className="-my-1 block py-2">Delivery, stockpile and returns</Link>
              <a href={`https://wa.me/${settings.whatsapp_number}`} className="-my-1 flex items-center gap-2 py-2"><MessageCircle className="h-4 w-4" aria-hidden="true" />WhatsApp us</a>
            </div>
          </div>
        </details>

        <Link href="/" className="font-display text-2xl font-semibold tracking-[0.22em] text-brown" aria-label="Teeark home">
          TEEARK
        </Link>

        <div className="flex items-center gap-1 md:gap-3">
          <Link href={user ? "/account" : "/account/login"} className="hidden whitespace-nowrap px-2 py-2 text-sm text-espresso transition hover:text-brown md:inline-block">
            {user ? user.name.split(" ")[0] : "Sign in"}
          </Link>
          <ThemeToggle compact />
          <Link href="/shop#search" className="flex h-11 items-center justify-center gap-2 px-2 text-espresso md:px-3" aria-label="Search">
            <Search className="h-5 w-5" aria-hidden="true" />
            <span className="hidden text-sm md:inline">Search</span>
          </Link>
          <Link href="/cart" className="relative flex h-11 items-center justify-center gap-2 px-2 text-espresso md:px-3" aria-label={`Bag, ${count} items`}>
            <ShoppingCart className="h-5 w-5" aria-hidden="true" />
            <span className="hidden text-sm md:inline">Bag</span>
            <CartBadge count={count} />
          </Link>
        </div>
      </div>

      {/* Desktop bar: every action carries an icon and a label */}
      <div className="hidden h-20 items-center justify-between gap-8 px-8 xl:flex">
        <Link href="/" className="font-display text-3xl font-semibold tracking-[0.22em] text-brown transition hover:text-brown-hover">
          TEEARK
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1 whitespace-nowrap text-[12px] font-medium uppercase tracking-[0.12em]">
          <NavLink href="/shop?collection=new">New in</NavLink>
          <NavLink href="/shop?category=dresses">Dresses</NavLink>
          <NavLink href="/shop?category=tops">Tops</NavLink>
          <NavLink href="/shop?category=skirts">Skirts</NavLink>
          <NavLink href="/shop?category=playsuits">Playsuits</NavLink>
          <NavLink href="/shop?collection=thrifted">Thrifted</NavLink>
          <Link href="/shop?collection=clearance" className="ml-2 inline-flex items-center whitespace-nowrap rounded-full bg-brown px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-cream transition hover:-translate-y-px hover:bg-brown-hover">
            Sale
          </Link>
        </nav>
        <div className="flex items-center gap-2 text-sm">
          <IconAction href="/shop#search" icon={Search} label="Search" />
          <ThemeToggle compact />
          <Link href="/cart" aria-label={`Bag, ${count} items`} title="Bag" className="relative flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-espresso transition hover:-translate-y-px hover:border-brown hover:text-brown">
            <ShoppingCart className="h-5 w-5" aria-hidden="true" />
            <CartBadge count={count} />
          </Link>
          <Link href={user ? "/account" : "/account/login"} className="ml-2 inline-flex items-center whitespace-nowrap rounded-full bg-brown px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-cream transition hover:-translate-y-px hover:bg-brown-hover">
            {user ? user.name.split(" ")[0] : "Sign in"}
          </Link>
        </div>
      </div>
    </header>
  );
}
