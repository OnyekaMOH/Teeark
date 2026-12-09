import { and, asc, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { deliveryOptions, CUTOFF_LABEL } from "@/lib/delivery";
import { formatDate, formatNaira } from "@/lib/format";
import { PageTitle, StatusPill } from "@/components/admin/ui";
import { setOrderStatus } from "../orders/actions";


const PAID = ["paid", "fulfilled"] as const;

export default async function DeliveriesPage() {
  const saturdays = deliveryOptions(new Date(), 6);
  const deliveries = await db
    .select()
    .from(schema.orders)
    .where(and(eq(schema.orders.fulfilment, "delivery"), inArray(schema.orders.status, [...PAID])))
    .orderBy(asc(schema.orders.deliveryDate));
  const pickups = await db
    .select()
    .from(schema.orders)
    .where(and(eq(schema.orders.fulfilment, "pickup"), inArray(schema.orders.status, [...PAID])))
    .orderBy(asc(schema.orders.createdAt));

  return (
    <div className="space-y-10">
      <PageTitle eyebrow={`Requests close ${CUTOFF_LABEL}`} title="Deliveries and pickups" />

      {saturdays.map((sat) => {
        const list = deliveries.filter((d) => d.deliveryDate === sat.date);
        return (
          <section key={sat.date} aria-labelledby={`sat-${sat.date}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-brown pb-2">
              <h2 id={`sat-${sat.date}`} className="font-display text-2xl">{formatDate(sat.date)}</h2>
              <p className="text-sm text-muted">{list.length} delivery{list.length === 1 ? "" : "ies"} · cut-off {sat.cutoffLabel}</p>
            </div>
            {list.length === 0 ? <p className="py-4 text-sm text-muted">No deliveries booked.</p> : null}
            <ul className="divide-y divide-line">
              {list.map((o) => (
                <li key={o.id} className="grid gap-2 py-4 md:grid-cols-[1fr_1.4fr_auto] md:items-center md:gap-6">
                  <div className="text-sm">
                    <p className="font-medium">{o.fullName} · {o.ref}</p>
                    <p className="text-muted">{o.phone}</p>
                  </div>
                  <p className="text-sm text-muted">{o.address}</p>
                  <div className="flex items-center gap-3 md:justify-end">
                    <StatusPill status={o.status} />
                    {o.status === "paid" ? (
                      <form action={setOrderStatus}>
                        <input type="hidden" name="id" value={o.id} />
                        <input type="hidden" name="status" value="fulfilled" />
                        <button type="submit" className="border border-line px-3 py-1.5 text-sm hover:bg-linen">Mark delivered</button>
                      </form>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <section aria-labelledby="pickup-h">
        <h2 id="pickup-h" className="font-display text-2xl">Pickups to arrange</h2>
        {pickups.length === 0 ? <p className="py-4 text-sm text-muted">No paid pickups waiting.</p> : null}
        <ul className="mt-3 divide-y divide-line border-y border-line bg-cream">
          {pickups.map((o) => (
            <li key={o.id} className="flex flex-col gap-2 px-4 py-3 text-sm md:flex-row md:items-center md:justify-between">
              <span>{o.fullName} · {o.ref} · {o.phone}</span>
              <span className="flex items-center gap-3">
                <span className="text-muted">{formatNaira(o.totalKobo)}</span>
                {o.status === "paid" ? (
                  <form action={setOrderStatus}>
                    <input type="hidden" name="id" value={o.id} />
                    <input type="hidden" name="status" value="fulfilled" />
                    <button type="submit" className="border border-line px-3 py-1.5 hover:bg-linen">Mark collected</button>
                  </form>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
