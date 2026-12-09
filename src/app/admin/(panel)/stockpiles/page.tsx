import { desc, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { daysBetween, formatDate, todayLagos } from "@/lib/format";
import { PageTitle, StatCard } from "@/components/admin/ui";
import { markStockpileCollected, runExpiryCheck } from "./actions";


export default async function StockpilesPage() {
  const today = todayLagos();
  const rows = await db
    .select({
      sp: schema.stockpiles,
      email: schema.users.email,
      name: schema.users.name,
      phone: schema.users.phone,
    })
    .from(schema.stockpiles)
    .innerJoin(schema.users, eq(schema.users.id, schema.stockpiles.userId))
    .orderBy(desc(schema.stockpiles.expiresOn))
    .limit(300);

  const ids = rows.map((r) => r.sp.id);
  const items = ids.length
    ? await db.select().from(schema.stockpileItems).where(inArray(schema.stockpileItems.stockpileId, ids))
    : [];

  const active = rows.filter((r) => r.sp.status === "active");
  const expiring = active.filter((r) => daysBetween(today, r.sp.expiresOn) <= 7);
  const expired = rows.filter((r) => r.sp.status === "expired");

  return (
    <div className="space-y-8">
      <PageTitle
        eyebrow="Stockpile"
        title="Stockpiles"
        action={
          <form action={runExpiryCheck}>
            <button type="submit" className="border border-brown px-5 py-3 text-sm text-brown hover:bg-linen">
              Run expiry check now
            </button>
          </form>
        }
      />

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Active" value={String(active.length)} />
        <StatCard label="Ending within 7 days" value={String(expiring.length)} tone={expiring.length ? "alert" : "default"} />
        <StatCard label="Expired" value={String(expired.length)} />
        <StatCard label="Pieces held" value={String(items.reduce((n, i) => n + i.qty, 0))} />
      </section>

      <div className="space-y-4">
        {rows.length === 0 ? <p className="text-sm text-muted">No stockpiles yet. They appear once a customer stockpiles a paid piece.</p> : null}
        {rows.map((r) => {
          const days = daysBetween(today, r.sp.expiresOn);
          const mine = items.filter((i) => i.stockpileId === r.sp.id);
          const status = r.sp.status === "active" && days < 0 ? "Past deadline" : r.sp.status;
          return (
            <article key={r.sp.id} className="border border-line bg-cream p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="font-medium">{r.name}</p>
                  <p className="text-sm text-muted">{r.email}{r.phone ? ` · ${r.phone}` : ""}</p>
                </div>
                <div className="text-sm md:text-right">
                  <p>Started <span className="font-medium">{formatDate(r.sp.startedOn)}</span></p>
                  <p>Expires <span className="font-medium">{formatDate(r.sp.expiresOn)}</span></p>
                  <p className={`mt-1 inline-block px-2 py-0.5 text-[11px] uppercase tracking-wide ${days <= 7 && r.sp.status === "active" ? "bg-gold/25 text-warning" : "bg-linen"}`}>
                    {status}{r.sp.status === "active" && days >= 0 ? ` · ${days} day${days === 1 ? "" : "s"} left` : ""}
                  </p>
                </div>
              </div>
              <ul className="mt-4 divide-y divide-line border-t border-line text-sm">
                {mine.map((i) => (
                  <li key={i.id} className="flex justify-between py-2">
                    <span>{i.name}{i.size ? ` · UK ${i.size}` : ""}</span>
                    <span className="text-muted">qty {i.qty}</span>
                  </li>
                ))}
              </ul>
              {r.sp.status === "active" ? (
                <form action={markStockpileCollected} className="mt-4">
                  <input type="hidden" name="id" value={r.sp.id} />
                  <button type="submit" className="text-sm underline underline-offset-4">Mark as collected</button>
                </form>
              ) : null}
            </article>
          );
        })}
      </div>
      <p className="text-xs text-muted">The expiry check also runs every day automatically. Expired stockpiles cannot be extended.</p>
    </div>
  );
}
