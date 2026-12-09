"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { runStockpileCheck } from "@/lib/stockpile";
import { audit } from "@/lib/audit";

export async function runExpiryCheck() {
  const admin = await requireAdmin();
  const result = await runStockpileCheck();
  await audit(admin, "stockpile.expiry_check", "stockpile", null, result);
  revalidatePath("/admin/stockpiles");
  revalidatePath("/admin", "layout");
}

/** Used when the customer has collected everything in the stockpile. Ends the stockpile early. */
export async function markStockpileCollected(formData: FormData) {
  const admin = await requireAdmin();
  const id = String(formData.get("id"));
  await db.update(schema.stockpiles).set({ status: "collected" }).where(eq(schema.stockpiles.id, id));
  await audit(admin, "stockpile.collected", "stockpile", id);
  revalidatePath("/admin/stockpiles");
}
