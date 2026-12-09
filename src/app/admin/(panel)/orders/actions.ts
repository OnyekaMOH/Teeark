"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { ORDER_STATUSES, type OrderStatus } from "@/db/schema";
import { notify } from "@/lib/notify";
import { audit } from "@/lib/audit";

export async function setOrderStatus(formData: FormData) {
  const admin = await requireAdmin();
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) as OrderStatus;
  if (!ORDER_STATUSES.includes(status)) throw new Error("Unknown status");
  const [order] = await db.select().from(schema.orders).where(eq(schema.orders.id, id)).limit(1);
  if (!order) throw new Error("Order not found");

  await db
    .update(schema.orders)
    .set({ status, failureReason: status === "refunded" ? null : order.failureReason })
    .where(eq(schema.orders.id, id));

  await audit(admin, "order.status", "order", id, { ref: order.ref, from: order.status, to: status });

  if (status === "fulfilled") {
    await notify("whatsapp", order.phone, "order_fulfilled", `Order ${order.ref} is complete. Thank you for shopping with Teeark.`);
  }
  if (status === "refunded") {
    await notify("email", order.email, "refunded", `Your refund for order ${order.ref} has been processed.`);
  }
  revalidatePath("/admin", "layout");
  redirect(`/admin/orders/${id}?updated=1`);
}
