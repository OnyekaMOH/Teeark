import type { Metadata } from "next";
import Link from "next/link";
import { CUTOFF_LABEL } from "@/lib/delivery";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Delivery, stockpile and returns" };

export default async function PoliciesPage() {
  const settings = await getSettings();
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 md:px-8 md:py-16">
      <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Help</p>
      <h1 className="mt-2 font-display text-4xl md:text-5xl">Delivery, stockpile and returns</h1>

      <section id="delivery" className="mt-12 scroll-mt-24">
        <h2 className="font-display text-3xl">Delivery and pickup</h2>
        <ul className="mt-4 list-disc space-y-3 pl-5 text-[15px] leading-relaxed text-espresso/90">
          <li>Deliveries are made on Saturdays only.</li>
          <li>Delivery requests must be placed by {CUTOFF_LABEL} for the Saturday you choose.</li>
          <li>Requests after the cut-off move to the next available Saturday. You see the date before you pay.</li>
          <li>The delivery fee is shown at checkout before you pay.</li>
          <li>Pickup is available from {settings.pickup_address.toLowerCase()}, {settings.pickup_hours.toLowerCase()}.</li>
        </ul>
      </section>

      <section id="stockpile" className="mt-12 scroll-mt-24">
        <h2 className="font-display text-3xl">Stockpile policy</h2>
        <ul className="mt-4 list-disc space-y-3 pl-5 text-[15px] leading-relaxed text-espresso/90">
          <li>Only fully paid pieces can be stockpiled. Stockpiling needs an account.</li>
          <li>Your stockpile period starts on the day of your first stockpiled purchase and lasts one calendar month.</li>
          <li>Later purchases join the same stockpile and share the same deadline. They never reset or extend it.</li>
          <li>There are no extensions.</li>
          <li>You and Teeark receive reminders when a stockpile is added, 7 days before it ends, 1 day before it ends, and when it ends.</li>
          <li>
            What happens to pieces that are not collected by the deadline is set out in the final stockpile terms, which Teeark publishes before launch.
            Until then, please contact us about any stockpile you have.
          </li>
        </ul>
      </section>

      <section id="returns" className="mt-12 scroll-mt-24">
        <h2 className="font-display text-3xl">Returns and thrifted pieces</h2>
        <ul className="mt-4 list-disc space-y-3 pl-5 text-[15px] leading-relaxed text-espresso/90">
          <li>Every thrifted piece is listed with its condition and any visible flaws. Please read the condition report before you buy.</li>
          <li>Thrifted pieces are one of a kind and cannot be exchanged for another size.</li>
          <li>Returns and refunds for new pieces follow the final returns terms, which Teeark publishes before launch.</li>
          <li>If an item sells out before your payment is confirmed, you will be refunded in full.</li>
        </ul>
      </section>

      <p className="mt-16 text-sm text-muted">
        Questions? <Link href="/contact" className="underline underline-offset-4">Contact us</Link>.
      </p>
    </article>
  );
}
