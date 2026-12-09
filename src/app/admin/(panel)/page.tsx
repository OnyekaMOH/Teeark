import Link from "next/link";
import { and, count, desc, eq, gte, inArray, sql, sum } from "drizzle-orm";
import { db, schema } from "@/db";
import { deliveryOptions } from "@/lib/delivery";
import { daysBetween, formatDate, formatNaira, todayLagos } from "@/lib/format";
import { availableOf } from "@/lib/catalog";
import { StatCard, StatusPill } from "@/components/admin/ui";


export default async function AdminDashboard() {
  const today = todayLagos();
  const monthStart = `${today.slice(0, 8)}01`;
  const paidStatuses = ["paid", "fulfilled"] as const;

  const [revenueAll] = await db
    .select({ total: sum(schema.orders.totalKobo), n: count() })
    .from(schema.orders)
    .where(inArray(schema.orders.status, [...paidStatuses]));
  const [revenueMonth] = await db
    .select({ total: sum(schema.orders.totalKobo), n: count() })
    .from(schema.orders)
    .where(and(inArray(schema.orders.status, [...paidStatuses]), gte(schema.orders.paidAt, new Date(`${monthStart}T00:00:00+01:00`))));
  const [awaiting] = await db.select({ n: count() }).from(schema.orders).where(eq(schema.orders.status, "awaiting_payment"));
  const [failed] = await db.select({ n: count() }).from(schema.orders).where(eq(schema.orders.status, "payment_failed"));
  const [refunds] = await db.select({ n: count() }).from(schema.orders).where(eq(schema.orders.status, "refund_required"));
  const activeStockpiles = await db.select().from(schema.stockpiles).where(eq(schema.stockpiles.status, "active"));
  const expiringSoon = activeStockpiles.filter((s) => daysBetween(today, s.expiresOn) <= 7);

  const products = await db.select().from(schema.products).where(eq(schema.products.status, "active"));
  const lowStock = products.filter((p) => availableOf(p) > 0 && availableOf(p) <= 1);
  const soldOut = products.filter((p) => availableOf(p) === 0);

  const nextSat = deliveryOptions(new Date(), 1)[0];
  const nextSatOrders = nextSat
    ? await db
        .select({ n: count() })
        .from(schema.orders)
        .where(and(eq(schema.orders.fulfilment, "delivery"), eq(schema.orders.deliveryDate, nextSat.date), inArray(schema.orders.status, [...paidStatuses])))
    : [{ n: 0 }];

  const recent = await db.select().from(schema.orders).orderBy(desc(schema.orders.createdAt)).limit(8);

  const topSellers = await db
    .select({ name: schema.orderItems.name, qty: sql<number>`sum(${schema.orderItems.qty})::int` })
    .from(schema.orderItems)
    .innerJoin(schema.orders, eq(schema.orders.id, schema.orderItems.orderId))
    .where(inArray(schema.orders.status, [...paidStatuses]))
    .groupBy(schema.orderItems.name)
    .orderBy(sql`sum(${schema.orderItems.qty}) desc`)
    .limit(5);

  return (
    <div className="space-y-10">
      <header className="flex flex-col gap-1 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Overview</p>
          <h1 className="font-display text-4xl">Dashboard</h1>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <Link href="/admin/products/new" className="bg-brown px-4 py-2.5 text-cream">Add product</Link>
          <Link href="/admin/orders?status=paid" className="border border-line bg-cream px-4 py-2.5">Paid orders</Link>
        </div>
      </header>

      <section aria-label="Key figures" className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        <StatCard label="Sales this month" value={formatNaira(Number(revenueMonth?.total ?? 0))} sub={`${revenueMonth?.n ?? 0} paid orders`} />
        <StatCard label="Total sales" value={formatNaira(Number(revenueAll?.total ?? 0))} sub={`${revenueAll?.n ?? 0} paid orders`} />
        <StatCard label="Awaiting payment" value={String(awaiting.n)} sub={`${failed.n} payment failed`} href="/admin/orders?status=awaiting_payment" />
        <StatCard label="Refunds needed" value={String(refunds.n)} tone={refunds.n > 0 ? "alert" : "default"} sub="Sold out after payment" href="/admin/orders?status=refund_required" />
        <StatCard label="Active stockpiles" value={String(activeStockpiles.length)} sub={`${expiringSoon.length} ending within 7 days`} href="/admin/stockpiles" />
        <StatCard label="Next Saturday" value={String(nextSatOrders[0]?.n ?? 0)} sub={nextSat ? `deliveries on ${formatDate(nextSat.date)}` : "No Saturday available"} href="/admin/deliveries" />
        <StatCard label="Low stock" value={String(lowStock.length)} sub={`${soldOut.length} sold out`} href="/admin/products" />
        <StatCard label="Live products" value={String(products.length)} sub="Visible in the shop" href="/admin/products" />
      </section>

      <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="recent-h">
          <div className="flex items-end justify-between">
            <h2 id="recent-h" className="font-display text-2xl">Recent orders</h2>
            <Link href="/admin/orders" className="text-sm underline underline-offset-4">All orders</Link>
          </div>
          <ul className="mt-4 divide-y divide-line border-y border-line bg-cream">
            {recent.length === 0 ? <li className="p-4 text-sm text-muted">No orders yet.</li> : null}
            {recent.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/orders/${o.id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-linen/70">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{o.ref} · {o.fullName}</span>
                    <span className="block text-xs text-muted">{o.fulfilment === "delivery" ? `Delivery ${o.deliveryDate ? formatDate(o.deliveryDate) : ""}` : "Pickup"}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1 text-sm">
                    <span>{formatNaira(o.totalKobo)}</span>
                    <StatusPill status={o.status} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-10">
          <section aria-labelledby="top-h">
            <h2 id="top-h" className="font-display text-2xl">Best sellers</h2>
            <ol className="mt-4 divide-y divide-line border-y border-line bg-cream">
              {topSellers.length === 0 ? <li className="p-4 text-sm text-muted">Sales will appear here.</li> : null}
              {topSellers.map((t, i) => (
                <li key={t.name} className="flex justify-between px-4 py-3 text-sm">
                  <span>{i + 1}. {t.name}</span>
                  <span className="text-muted">{t.qty} sold</span>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="attn-h">
            <h2 id="attn-h" className="font-display text-2xl">Needs attention</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {refunds.n > 0 ? <li className="border border-danger/30 bg-cream px-4 py-3 text-danger">{refunds.n} paid order(s) need a refund.</li> : null}
              {expiringSoon.length > 0 ? <li className="border border-line bg-cream px-4 py-3">{expiringSoon.length} stockpile(s) end within 7 days.</li> : null}
              {lowStock.map((p) => (
                <li key={p.id} className="border border-line bg-cream px-4 py-3">Only {availableOf(p)} left: {p.name}</li>
              ))}
              {refunds.n + expiringSoon.length + lowStock.length === 0 ? (
                <li className="border border-line bg-cream px-4 py-3 text-muted">Nothing urgent.</li>
              ) : null}
            </ul>
          </section>
        </div>
      </div>
      <p className="text-xs text-muted">Figures are live from the database. Today in Lagos: {formatDate(today)}.</p>
    </div>
  );
}
