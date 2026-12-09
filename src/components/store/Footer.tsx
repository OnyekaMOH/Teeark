import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { Mail } from "lucide-react";
import { FaInstagram, FaWhatsapp } from "react-icons/fa6";

export async function Footer() {
  const settings = await getSettings();
  return (
    <footer className="mt-24 rounded-t-[40px] bg-blush-soft">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-2 md:grid-cols-4 md:px-8">
        <div>
          <p className="font-display text-4xl font-semibold tracking-[0.22em] text-brown">TEEARK</p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            New and thrifted pieces, chosen with care. Pay online, then have them delivered on a Saturday or keep them in your stockpile.
          </p>
        </div>
        <div className="text-sm">
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Shop</p>
          <ul className="mt-4 space-y-2">
            <li><Link href="/shop?collection=new">New arrivals</Link></li>
            <li><Link href="/shop?collection=thrifted">Thrifted</Link></li>
            <li><Link href="/shop?collection=sale">Discounted</Link></li>
            <li><Link href="/shop?collection=clearance">Clearance</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Help</p>
          <ul className="mt-4 space-y-2">
            <li><Link href="/policies">Delivery and pickup</Link></li>
            <li><Link href="/policies#stockpile">Stockpile policy</Link></li>
            <li><Link href="/policies#returns">Returns on thrifted items</Link></li>
            <li><Link href="/track">Track an order</Link></li>
            <li><Link href="/contact">Contact</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Talk to us</p>
          <ul className="mt-4 space-y-2">
            <li>
              <a href={`https://wa.me/${settings.whatsapp_number}`} className="inline-flex items-center gap-2 underline-offset-4 hover:text-brown hover:underline">
                <FaWhatsapp className="h-4 w-4" aria-hidden="true" /> WhatsApp
              </a>
            </li>
            <li>
              <a href={`https://instagram.com/${settings.instagram_handle}`} className="inline-flex items-center gap-2 underline-offset-4 hover:text-brown hover:underline">
                <FaInstagram className="h-4 w-4" aria-hidden="true" /> Instagram
              </a>
            </li>
            <li>
              <a href={`mailto:${settings.support_email}`} className="inline-flex items-center gap-2 break-all underline-offset-4 hover:text-brown hover:underline">
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" /> {settings.support_email}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-muted md:flex-row md:justify-between md:px-8">
          <p>© {new Date().getFullYear()} Teeark. All rights reserved.</p>
          <p>Payments are processed by a licensed Nigerian payment provider. We never store card details.</p>
        </div>
      </div>
    </footer>
  );
}
