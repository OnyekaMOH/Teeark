"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { grantOrderAccess } from "@/lib/access";
import { allowRequest, clientIp } from "@/lib/rate-limit";

export type TrackState = { error?: string };

/** Checks the reference AND the email together. The email never goes into a URL. */
export async function trackOrder(_prev: TrackState, formData: FormData): Promise<TrackState> {
  const ref = String(formData.get("ref") ?? "").trim().toUpperCase();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!ref || !email) return { error: "Enter both the order reference and your email." };
  if (!(await allowRequest(`track:${await clientIp()}`, 10, 900))) {
    return { error: "Too many lookups. Please wait a few minutes and try again." };
  }

  const [order] = await db.select().from(schema.orders).where(eq(schema.orders.ref, ref)).limit(1);
  if (!order || order.email.toLowerCase() !== email) {
    return { error: "We could not find an order matching those details." };
  }
  await grantOrderAccess(order.ref);
  redirect(`/orders/${order.ref}`);
}
