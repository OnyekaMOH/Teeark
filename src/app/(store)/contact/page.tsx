import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { FaInstagram, FaWhatsapp } from "react-icons/fa6";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage() {
  const settings = await getSettings();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:px-8 md:py-16">
      <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Contact</p>
      <h1 className="mt-2 font-display text-4xl md:text-5xl">We are happy to help</h1>
      <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
        Size questions, measurements, photos of a piece or help with an order. WhatsApp is the fastest way to reach us.
      </p>
      <ul className="mt-10 grid gap-4 md:grid-cols-3">
        <li>
          <a href={`https://wa.me/${settings.whatsapp_number}`} className="flex h-full flex-col gap-3 border border-line bg-surface p-6 hover:border-brown">
            <FaWhatsapp className="h-7 w-7 text-brown" aria-hidden="true" />
            <span className="font-medium">WhatsApp</span>
            <span className="text-sm text-muted">Usually replies within the day</span>
          </a>
        </li>
        <li>
          <a href={`mailto:${settings.support_email}`} className="flex h-full flex-col gap-3 border border-line bg-surface p-6 hover:border-brown">
            <Mail className="h-7 w-7 text-brown" aria-hidden="true" />
            <span className="font-medium">Email</span>
            <span className="break-all text-sm text-muted">{settings.support_email}</span>
          </a>
        </li>
        <li>
          <a href={`https://instagram.com/${settings.instagram_handle}`} className="flex h-full flex-col gap-3 border border-line bg-surface p-6 hover:border-brown">
            <FaInstagram className="h-7 w-7 text-brown" aria-hidden="true" />
            <span className="font-medium">Instagram</span>
            <span className="text-sm text-muted">@{settings.instagram_handle}</span>
          </a>
        </li>
      </ul>
    </div>
  );
}
