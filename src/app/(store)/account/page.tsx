import Link from "next/link";
import type { Metadata } from "next";
import { and, desc, eq, gte } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireCustomer } from "@/lib/auth";
import { daysBetween, formatDate, formatNaira, todayLagos } from "@/lib/format";
import { getSettings } from "@/lib/settings";
import { AuthForm } from "@/components/store/AuthForm";
import { logout, updateProfile } from "./actions";
import { LogOut, Receipt, UserRound } from "lucide-react";

export const metadata: Metadata = { title: "My account" };

const STATUS_LABEL: Record<string, string> = {
  awaiting_payment: "Awaiting payment",
  payment_failed: "Payment not completed",
  paid: "Paid",
  fulfilled: "Completed",
  cancelled: "Cancelled",
  refund_required: "Refund in progress",
  refunded: "Refunded",
};

export default async function AccountPage() {
  const user = await requireCustomer();
  const settings = await getSettings();
  const today = todayLagos();

  const stockpile = (
    await db
      .select()
      .from(schema.stockpiles)
      .where(and(eq(schema.stockpiles.userId, user.id), eq(schema.stockpiles.status, "active")))
      .limit(1)
  )[0];
  const stockItems = stockpile
    ? await db.select().from(schema.stockpileItems).where(eq(schema.stockpileItems.stockpileId, stockpile.id))
    : [];
  const orders = await db
    .select()
    .from(schema.orders)
    .where(eq(schema.orders.userId, user.id))
    .orderBy(desc(schema.orders.createdAt))
    .limit(20);

  const daysLeft = stockpile ? daysBetween(today, stockpile.expiresOn) : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-8 md:py-12">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted">My account</p>
          <h1 className="mt-2 font-display text-4xl md:text-5xl">Hello, {user.name.split(" ")[0]}</h1>
        </div>
        <form action={logout}>
          <button type="submit" className="inline-flex items-center gap-1.5 text-sm text-muted underline underline-offset-4 transition hover:text-espresso"><LogOut className="h-4 w-4" aria-hidden="true" />Sign out</button>
        </form>
      </div>

      {/* Stockpile */}
      <section aria-labelledby="stockpile-h" className="mt-10 bg-brown p-6 text-cream md:p-8">
        <div className="flex flex-col justify-between gap-2 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-beige">Stockpile</p>
            <h2 id="stockpile-h" className="mt-1 flex items-center gap-3 font-display text-3xl">
              {stockpile ? "Your paid pieces" : "No active stockpile"}
            </h2>
          </div>
          {stockpile ? (
            <p className="text-sm text-beige">
              Expires <span className="font-medium text-cream">{formatDate(stockpile.expiresOn)}</span>
              {daysLeft !== null && daysLeft >= 0 ? ` · ${daysLeft} day${daysLeft === 1 ? "" : "s"} left` : ""}
            </p>
          ) : null}
        </div>

        {stockpile ? (
          <>
            <ul className="mt-6 divide-y divide-brown-deep/40 border-y border-brown-deep/40">
              {stockItems.map((item) => (
                <li key={item.id} className="flex justify-between gap-4 py-3 text-sm">
                  <span>{item.name}{item.size ? <span className="text-beige"> · UK {item.size}</span> : null}</span>
                  <span className="text-beige">Added {formatDate(item.addedAt.toISOString().slice(0, 10))}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm leading-relaxed text-beige">
              The deadline was set on {formatDate(stockpile.startedOn)} and does not move when you add more pieces. There are no extensions.
            </p>
          </>
        ) : (
          <p className="mt-4 text-sm leading-relaxed text-beige">
            Keep paid pieces in your stockpile for one calendar month from your first stockpiled purchase. Choose “Keep in my stockpile” at checkout.
          </p>
        )}
        <p className="mt-5 text-xs text-beige">{settings.stockpile_policy_note}</p>
        <Link href="/policies#stockpile" className="mt-3 inline-block text-sm underline underline-offset-4">Stockpile policy</Link>
      </section>

      <div className="mt-12 grid gap-12 md:grid-cols-[1.4fr_1fr]">
        {/* Orders */}
        <section aria-labelledby="orders-h">
          <h2 id="orders-h" className="flex items-center gap-2 font-display text-3xl"><Receipt className="h-6 w-6 text-brown" aria-hidden="true" />Orders</h2>
          {orders.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No orders yet. <Link href="/shop" className="underline underline-offset-4">Find something you love</Link>.</p>
          ) : (
            <ul className="mt-5 divide-y divide-line border-y border-line">
              {orders.map((o) => (
                <li key={o.id}>
                  <Link href={`/orders/${o.ref}`} className="flex items-center justify-between gap-4 py-4 hover:bg-linen/60">
                    <span>
                      <span className="block font-medium">{o.ref}</span>
                      <span className="block text-sm text-muted">{o.createdAt.toLocaleDateString("en-NG", { timeZone: "Africa/Lagos" })} · {o.fulfilment === "delivery" ? "Delivery" : "Pickup"}</span>
                    </span>
                    <span className="text-right text-sm">
                      <span className="block">{formatNaira(o.totalKobo)}</span>
                      <span className="block text-muted">{STATUS_LABEL[o.status] ?? o.status}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Profile */}
        <section aria-labelledby="profile-h">
          <h2 id="profile-h" className="flex items-center gap-2 font-display text-3xl"><UserRound className="h-6 w-6 text-brown" aria-hidden="true" />Your details</h2>
          <div className="mt-5">
            <ProfileForm name={user.name} phone={user.phone ?? ""} email={user.email} />
          </div>
        </section>
      </div>
    </div>
  );
}

function ProfileForm({ name, phone, email }: { name: string; phone: string; email: string }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">Signed in as {email}</p>
      <AuthForm
        action={updateProfile}
        submitLabel="Save details"
        pendingLabel="Saving…"
        defaultValues={{ name, phone }}
        fields={[
          { name: "name", label: "Full name", autoComplete: "name" },
          { name: "phone", label: "Phone (WhatsApp)", type: "tel", autoComplete: "tel", inputMode: "tel" },
        ]}
      />
    </div>
  );
}
