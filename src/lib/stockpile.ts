import { and, eq, inArray, lt } from "drizzle-orm";
import { db, schema } from "@/db";
import { addMonthsClamped, daysBetween, todayLagos } from "./format";
import { notify } from "./notify";

const { stockpiles, stockpileItems, users } = schema;

export type StockpileLine = { productId: string | null; name: string; size: string | null; qty: number };

/**
 * Adds fully paid items to the customer's stockpile.
 * The deadline is fixed when the FIRST item is added: one calendar month later.
 * Later additions join the same stockpile and never move the deadline.
 */
export async function addToStockpile(userId: string, orderId: string, lines: StockpileLine[]) {
  const today = todayLagos();
  const stockpile = await db.transaction(async (tx) => {
    const [active] = await tx
      .select()
      .from(stockpiles)
      .where(and(eq(stockpiles.userId, userId), eq(stockpiles.status, "active")))
      .limit(1)
      .for("update");

    if (active) return active;

    const [created] = await tx
      .insert(stockpiles)
      .values({ userId, startedOn: today, expiresOn: addMonthsClamped(today, 1), status: "active" })
      .returning();
    return created;
  });

  await db.insert(stockpileItems).values(
    lines.map((l) => ({
      stockpileId: stockpile.id,
      orderId,
      productId: l.productId,
      name: l.name,
      size: l.size,
      qty: l.qty,
    })),
  );

  const [customer] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (customer) {
    await notify(
      "email",
      customer.email,
      "stockpile_added",
      `${lines.map((l) => l.name).join(", ")} added to your stockpile. Deadline: ${stockpile.expiresOn}.`,
    );
    await notify(
      "whatsapp",
      customer.phone ?? customer.email,
      "stockpile_added",
      `Your items are in your Teeark stockpile. Deadline: ${stockpile.expiresOn}.`,
    );
  }
  await notify("admin", "admin", "stockpile_added", `${customer?.email ?? userId} stockpiled ${lines.length} item(s).`);
}

/**
 * Marks stockpiles whose deadline has passed as expired, and sends reminders for those
 * that end in 7 days or 1 day. Run daily from /api/cron/stockpile.
 */
export async function runStockpileCheck() {
  const today = todayLagos();
  const expired = await db
    .update(stockpiles)
    .set({ status: "expired" })
    .where(and(eq(stockpiles.status, "active"), lt(stockpiles.expiresOn, today)))
    .returning();

  const active = await db.select().from(stockpiles).where(eq(stockpiles.status, "active"));
  const reminders: string[] = [];
  for (const sp of active) {
    const days = daysBetween(today, sp.expiresOn);
    if (days === 7 || days === 1) reminders.push(sp.id);
  }

  for (const sp of expired) {
    const [customer] = await db.select().from(users).where(eq(users.id, sp.userId)).limit(1);
    if (customer) await notify("email", customer.email, "stockpile_expired", `Your stockpile ended on ${sp.expiresOn}.`);
    await notify("admin", "admin", "stockpile_expired", `Stockpile ${sp.id} expired on ${sp.expiresOn}.`);
  }

  if (reminders.length) {
    const rows = await db.select().from(stockpiles).where(inArray(stockpiles.id, reminders));
    for (const sp of rows) {
      const [customer] = await db.select().from(users).where(eq(users.id, sp.userId)).limit(1);
      if (customer) {
        await notify("whatsapp", customer.phone ?? customer.email, "stockpile_expiring", `Your stockpile ends on ${sp.expiresOn}.`);
      }
    }
  }

  return { expired: expired.length, reminders: reminders.length };
}
