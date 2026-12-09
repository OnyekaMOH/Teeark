import Link from "next/link";
import type { Metadata } from "next";
import { inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { readCart } from "@/lib/cart";
import { deliveryOptions, CUTOFF_LABEL } from "@/lib/delivery";
import { getSettings } from "@/lib/settings";
import { CheckoutForm } from "@/components/store/CheckoutForm";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const lines = await readCart();
  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-4xl">Your bag is empty</h1>
        <Link href="/shop" className="mt-6 inline-flex h-12 items-center bg-brown px-8 text-sm text-cream">Shop new pieces</Link>
      </div>
    );
  }

  const ids = [...new Set(lines.map((l) => l.productId))];
  const products = await db.select().from(schema.products).where(inArray(schema.products.id, ids));
  const byId = new Map(products.map((p) => [p.id, p]));
  const subtotalKobo = lines.reduce((sum, l) => sum + (byId.get(l.productId)?.priceKobo ?? 0) * l.qty, 0);

  const [user, settings] = await Promise.all([getCurrentUser(), getSettings()]);
  const saturdays = deliveryOptions(new Date(), 4).map((o) => ({ date: o.date, label: o.label, cutoffLabel: o.cutoffLabel }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-12">
      <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Checkout</p>
      <h1 className="mt-2 font-display text-4xl md:text-5xl">Complete your order</h1>
      <p className="mt-2 text-sm text-muted">Delivery requests close {CUTOFF_LABEL}.</p>
      <div className="mt-8">
        <CheckoutForm
          saturdays={saturdays}
          deliveryFeeKobo={Number(settings.delivery_fee_kobo)}
          pickupAddress={settings.pickup_address}
          pickupHours={settings.pickup_hours}
          subtotalKobo={subtotalKobo}
          defaults={{
            fullName: user?.name ?? "",
            email: user?.email ?? "",
            phone: user?.phone ?? "",
            loggedIn: Boolean(user),
          }}
        />
      </div>
    </div>
  );
}
