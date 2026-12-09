"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { hasGuestOrderAccess } from "@/lib/access";
import { getCurrentUser } from "@/lib/auth";
import { retryPayment } from "@/lib/orders";

export async function retryPaymentAction(formData: FormData) {
  const ref = String(formData.get("ref") ?? "");
  const [order] = await db.select().from(schema.orders).where(eq(schema.orders.ref, ref)).limit(1);
  if (!order) throw new Error("Order not found");
  const user = await getCurrentUser();
  const allowed = (user && order.userId === user.id) || (await hasGuestOrderAccess(ref));
  if (!allowed) throw new Error("Not allowed");

  const host = (await headers()).get("host") ?? "localhost:3000";
  const siteUrl = process.env.SITE_URL || `${host.startsWith("localhost") ? "http" : "https"}://${host}`;
  const { redirectUrl } = await retryPayment(ref, siteUrl);
  redirect(redirectUrl);
}
