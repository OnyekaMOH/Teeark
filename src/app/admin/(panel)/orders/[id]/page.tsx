import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { formatDate, formatDateTime, formatNaira } from "@/lib/format";
import { Notice, PageTitle, StatusPill } from "@/components/admin/ui";
import { ORDER_STATUSES } from "@/db/schema";
import { setOrderStatus } from "../actions";


export default async function OrderDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ updated?: string }>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const [order] = await db.select().from(schema.orders).where(eq(schema.orders.id, id)).limit(1);
  if (!order) notFound();
  const items = await db.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, order.id));
  const payments = await db.select().from(schema.payments).where(eq(schema.payments.orderId, order.id));
  const whatsapp = `https://wa.me/${order.phone.replace(/\D/g, "").replace(/^0/, "234")}`;

  return (
    <div className="space-y-8">
      <PageTitle eyebrow={`Created ${formatDateTime(order.createdAt)}`} title={`Order ${order.ref}`} action={<StatusPill status={order.status} />} />
      {sp.updated ? <Notice>Order status updated.</Notice> : null}
      {order.failureReason ? <Notice tone="error">{order.failureReason}</Notice> : null}

      <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <section className="space-y-6">
          <div className="border border-line bg-cream p-5">
            <h2 className="font-display text-2xl">Items</h2>
            <ul className="mt-3 divide-y divide-line text-sm">
              {items.map((i) => (
                <li key={i.id} className="flex justify-between gap-4 py-3">
                  <span>{i.name}<span className="block text-xs text-muted">{i.size ? `UK ${i.size}` : "One size"} · qty {i.qty}</span></span>
                  <span>{formatNaira(i.unitPriceKobo * i.qty)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-1 border-t border-line pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatNaira(order.subtotalKobo)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Delivery fee</dt><dd>{formatNaira(order.deliveryFeeKobo)}</dd></div>
              <div className="flex justify-between font-medium"><dt>Total</dt><dd>{formatNaira(order.totalKobo)}</dd></div>
            </dl>
          </div>

          <div className="border border-line bg-cream p-5">
            <h2 className="font-display text-2xl">Payments</h2>
            {payments.length === 0 ? <p className="mt-2 text-sm text-muted">No payment attempts.</p> : null}
            <ul className="mt-3 divide-y divide-line text-sm">
              {payments.map((p) => (
                <li key={p.id} className="flex justify-between gap-3 py-2">
                  <span className="font-mono text-xs">{p.providerRef}</span>
                  <span className="capitalize">{p.provider} · {p.status} · {formatNaira(p.amountKobo)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <aside className="space-y-6">
          <div className="border border-line bg-cream p-5 text-sm">
            <h2 className="font-display text-2xl">Customer</h2>
            <p className="mt-3 font-medium">{order.fullName}</p>
            <p className="text-muted">{order.email}</p>
            <p className="text-muted">{order.phone}</p>
            <div className="mt-4 flex gap-2">
              <a href={whatsapp} className="bg-brown px-4 py-2 text-cream">WhatsApp</a>
              <a href={`mailto:${order.email}`} className="border border-line px-4 py-2">Email</a>
            </div>
          </div>

          <div className="border border-line bg-cream p-5 text-sm">
            <h2 className="font-display text-2xl">Fulfilment</h2>
            <p className="mt-3">{order.fulfilment === "delivery" ? "Saturday delivery" : "Pickup"}</p>
            {order.deliveryDate ? <p className="text-muted">{formatDate(order.deliveryDate)}</p> : null}
            {order.address ? <p className="mt-2 text-muted">{order.address}</p> : null}
            {order.stockpileRequested ? <p className="mt-2 text-muted">Customer asked for stockpile.</p> : null}
          </div>

          <form action={setOrderStatus} className="border border-line bg-cream p-5 text-sm">
            <input type="hidden" name="id" value={order.id} />
            <h2 className="font-display text-2xl">Update status</h2>
            <label htmlFor="status" className="mt-3 block font-medium">Status</label>
            <select id="status" name="status" defaultValue={order.status} className="input mt-2">
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
              ))}
            </select>
            <button type="submit" className="mt-4 h-11 w-full bg-brown text-cream">Save status</button>
            <p className="mt-3 text-xs text-muted">
              Mark as refunded only after the refund has been sent from your payment provider.
            </p>
          </form>

          <Link href="/admin/orders" className="block text-sm underline underline-offset-4">Back to orders</Link>
        </aside>
      </div>
    </div>
  );
}
