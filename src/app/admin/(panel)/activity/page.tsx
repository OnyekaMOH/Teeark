import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { formatDateTime } from "@/lib/format";
import { PageTitle } from "@/components/admin/ui";

export default async function ActivityPage() {
  const rows = await db.select().from(schema.auditLogs).orderBy(desc(schema.auditLogs.createdAt)).limit(200);
  return (
    <div className="space-y-6">
      <PageTitle eyebrow="Accountability" title="Activity log" />
      <p className="text-sm text-muted">Every admin change and sign-in is recorded here with the time, the person and the network address.</p>
      <div className="overflow-x-auto border border-line bg-surface">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b border-line text-left text-[11px] uppercase tracking-[0.12em] text-muted">
            <tr>
              <th className="px-4 py-3">When</th>
              <th className="px-4 py-3">Who</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">Details</th>
              <th className="px-4 py-3">Network</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td className="px-4 py-6 text-muted" colSpan={6}>No activity yet.</td></tr>
            ) : null}
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-line align-top last:border-0">
                <td className="whitespace-nowrap px-4 py-3">{formatDateTime(r.createdAt)}</td>
                <td className="px-4 py-3">{r.actorEmail ?? "system"}</td>
                <td className="px-4 py-3 font-mono text-xs">{r.action}</td>
                <td className="px-4 py-3">{r.entity}{r.entityId ? <span className="block font-mono text-[11px] text-muted">{r.entityId.slice(0, 8)}</span> : null}</td>
                <td className="px-4 py-3 text-xs text-muted">{r.detail ? JSON.stringify(r.detail) : "-"}</td>
                <td className="px-4 py-3 font-mono text-xs text-muted">{r.ip ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
