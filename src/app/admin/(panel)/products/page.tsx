import Link from "next/link";
import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { availableOf } from "@/lib/catalog";
import { formatNaira } from "@/lib/format";
import { PageTitle, Notice } from "@/components/admin/ui";
import { adjustStock, setProductStatus } from "./actions";


export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const sp = await searchParams;
  const rows = await db.select().from(schema.products).orderBy(desc(schema.products.createdAt));

  return (
    <div className="space-y-6">
      <PageTitle
        eyebrow={`${rows.length} products`}
        title="Products"
        action={
          <Link href="/admin/products/new" className="bg-brown px-5 py-3 text-center text-sm text-cream">
            Add a product
          </Link>
        }
      />
      {sp.saved ? <Notice>Saved. The shop has been updated.</Notice> : null}

      {/* Phones: cards. Desktop: table. */}
      <ul className="space-y-3 md:hidden">
        {rows.map((p) => {
          const left = availableOf(p);
          return (
            <li key={p.id} className="flex gap-4 border border-line bg-cream p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.images[0]} alt="" loading="lazy" decoding="async" className="h-24 w-20 shrink-0 object-cover" />
              <div className="min-w-0 flex-1 space-y-1">
                <Link href={`/admin/products/${p.id}`} className="font-medium underline-offset-4 hover:underline">{p.name}</Link>
                <p className="text-xs text-muted">{p.category} · {p.condition} · {p.status}</p>
                <p className="text-sm">{formatNaira(p.priceKobo)} · <span className={left === 0 ? "text-muted" : "text-brown"}>{left === 0 ? "Sold out" : `${left} available`}</span></p>
                <div className="flex gap-2 pt-1">
                  <StockButtons id={p.id} />
                  <StatusButton id={p.id} status={p.status} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="hidden overflow-x-auto border border-line bg-cream md:block">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="border-b border-line text-left text-[11px] uppercase tracking-[0.12em] text-muted">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Condition</th>
              <th className="px-4 py-3 text-right">Price</th>
              <th className="px-4 py-3 text-center">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const left = availableOf(p);
              return (
                <tr key={p.id} className="border-b border-line last:border-0 align-middle">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.images[0]} alt="" loading="lazy" decoding="async" className="h-14 w-11 object-cover" />
                      <Link href={`/admin/products/${p.id}`} className="font-medium underline-offset-4 hover:underline">{p.name}</Link>
                    </div>
                  </td>
                  <td className="px-4 py-3 capitalize">{p.category}</td>
                  <td className="px-4 py-3 capitalize">{p.condition}</td>
                  <td className="px-4 py-3 text-right">{formatNaira(p.priceKobo)}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={left === 0 ? "text-muted" : "text-brown"}>{left === 0 ? "Sold Out" : `${left} Available`}</span>
                    <span className="block text-xs text-muted">{p.sold} sold of {p.quantity}</span>
                  </td>
                  <td className="px-4 py-3 capitalize">{p.status}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <StockButtons id={p.id} />
                      <StatusButton id={p.id} status={p.status} />
                      <Link href={`/admin/products/${p.id}`} className="border border-line px-3 py-1.5 hover:bg-linen">Edit</Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {rows.length === 0 ? <p className="text-sm text-muted">No products yet. Add your first piece.</p> : null}
    </div>
  );
}

function StockButtons({ id }: { id: string }) {
  return (
    <span className="inline-flex items-center border border-line">
      <form action={adjustStock}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="delta" value="-1" />
        <button type="submit" aria-label="Remove one piece" className="h-9 w-9 hover:bg-linen">−</button>
      </form>
      <form action={adjustStock}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="delta" value="1" />
        <button type="submit" aria-label="Add one piece" className="h-9 w-9 hover:bg-linen">+</button>
      </form>
    </span>
  );
}

function StatusButton({ id, status }: { id: string; status: string }) {
  const next = status === "active" ? "hidden" : "active";
  return (
    <form action={setProductStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={next} />
      <button type="submit" className="border border-line px-3 py-1.5 text-xs hover:bg-linen md:text-sm">
        {status === "active" ? "Hide" : "Show"}
      </button>
    </form>
  );
}
