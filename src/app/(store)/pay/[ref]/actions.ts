"use server";

import { redirect } from "next/navigation";
import { confirmPayment } from "@/lib/orders";
import { paymentMode } from "@/lib/payments";
import { db, schema } from "@/db";
import { eq } from "drizzle-orm";

/** Test-mode only. Refuses to run when a live Paystack key is configured or in production. */
export async function simulatePayment(formData: FormData) {
  if (paymentMode() !== "simulated" || process.env.NODE_ENV === "production") {
    throw new Error("Test payments are disabled.");
  }
  const providerRef = String(formData.get("providerRef") ?? "");
  const outcome = formData.get("outcome") === "success" ? "success" : "failed";
  const [payment] = await db.select().from(schema.payments).where(eq(schema.payments.providerRef, providerRef)).limit(1);
  if (!payment) throw new Error("Unknown payment.");

  const result = await confirmPayment(providerRef, outcome, outcome === "success" ? payment.amountKobo : undefined);
  const [order] = await db.select().from(schema.orders).where(eq(schema.orders.id, payment.orderId)).limit(1);
  redirect(`/orders/${order.ref}?result=${result.status}`);
}
