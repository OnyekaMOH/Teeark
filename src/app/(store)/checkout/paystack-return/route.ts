import { NextResponse } from "next/server";
import { db, schema } from "@/db";
import { eq } from "drizzle-orm";
import { confirmPaystackReference } from "@/lib/orders";


/** Customer lands here after paying on Paystack. The payment is verified server-side before we show anything. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const reference = url.searchParams.get("reference") ?? url.searchParams.get("trxref");
  if (!reference) return NextResponse.redirect(new URL("/track", url));

  const result = await confirmPaystackReference(reference);
  const [payment] = await db.select().from(schema.payments).where(eq(schema.payments.providerRef, reference)).limit(1);
  const [order] = payment
    ? await db.select().from(schema.orders).where(eq(schema.orders.id, payment.orderId)).limit(1)
    : [];
  const target = order ? `/orders/${order.ref}?result=${result.status}` : "/track";
  return NextResponse.redirect(new URL(target, url));
}
