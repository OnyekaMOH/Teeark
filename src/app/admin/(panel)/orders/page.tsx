import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { formatDate, formatNaira } from "@/lib/format";
import { PageTitle, StatusPill, STATUS_LABELS } from "@/components/admin/ui";
import { ORDER_STATUSES } from "@/db/schema";


export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const sp = await searchParams;
  const valid = (ORDER_STATUSES as readonly string[]).includes(sp.status ?? "") ? sp.status : undefined;
  const rows = await db
    .select()
    .from(schema.orders)
    .where(valid ? eq(schema.orders.status, valid as (typeof ORDER_STATUSES)[number]) : undefined)
    .orderBy(desc(schema.orders.createdAt))
    .limit(200);

  return (
    <div className="space-y-6">
      <PageTitle eyebrow={`${rows.length} orders`} title="Orders" />
      <nav aria-label="Filter by status" className="flex gap-2 overflow-x-auto pb-1 text-sm">
        <Chip href="/admin/orders" active={!valid}>All</Chip>
        {ORDER_STATUSES.map((s) => (
          <Chip key={s} href={`/admin/orders?status=${s}`} active={valid === s}>{STATUS_LABELS[s]}</Chip>
        ))}
      </nav>

      <ul className="divide-y divide-line border border-line bg-cream">
        {rows.length === 0 ? <li className="p-6 text-sm text-muted">No orders match this filter.</li> : null}
        {rows.map((o) => (
          <li key={o.id}>
            <Link href={`/admin/orders/${o.id}`} className="grid gap-2 px-4 py-4 hover:bg-linen/70 md:grid-cols-[1.2fr_1fr_auto_auto] md:items-center md:gap-6">
              <span className="min-w-0">
                <span className="block font-medium">{o.ref} · {o.fullName}</span>
                <span className="block truncate text-xs text-muted">{o.email} · {o.phone}</span>
              </span>
              <span className="text-sm text-muted">
                {o.fulfilment === "delivery" ? `Delivery ${o.deliveryDate ? formatDate(o.deliveryDate) : ""}` : "Pickup"}
                {o.stockpileRequested ? " · Stockpile" : ""}
              </span>
              <span className="text-sm font-medium md:text-right">{formatNaira(o.totalKobo)}</span>
              <span><StatusPill status={o.status} /></span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link href={href} className={`shrink-0 whitespace-nowrap border px-3 py-1.5 ${active ? "border-brown bg-brown text-cream" : "border-line bg-cream"}`}>
      {children}
    </Link>
  );
}
