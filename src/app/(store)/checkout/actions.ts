"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { readCart, writeCart } from "@/lib/cart";
import { createOrder } from "@/lib/orders";
import { headers } from "next/headers";
import { grantOrderAccess } from "@/lib/access";

export type CheckoutState = { error?: string; fieldErrors?: Record<string, string> };

const schema = z
  .object({
    fullName: z.string().trim().min(2, "Please enter your full name.").max(80),
    email: z.string().trim().toLowerCase().email("Please enter a valid email address."),
    phone: z
      .string()
      .trim()
      .regex(/^(\+?234|0)[789]\d{9}$/, "Enter a Nigerian phone number, for example 08012345678."),
    fulfilment: z.enum(["delivery", "pickup"]),
    deliveryDate: z.string().optional(),
    address: z.string().trim().max(300).optional(),
    stockpile: z.literal("on").optional(),
  })
  .superRefine((v, ctx) => {
    if (v.fulfilment === "delivery") {
      if (!v.deliveryDate) ctx.addIssue({ code: "custom", path: ["deliveryDate"], message: "Choose a Saturday for delivery." });
      if (!v.address || v.address.length < 10) {
        ctx.addIssue({ code: "custom", path: ["address"], message: "Enter a full delivery address." });
      }
    }
  });

export async function placeOrder(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const parsed = schema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { error: "Please check the highlighted fields.", fieldErrors };
  }

  const lines = await readCart();
  if (lines.length === 0) return { error: "Your bag is empty." };

  const user = await getCurrentUser();
  const data = parsed.data;
  const requestHeaders = await headers();
  const host = requestHeaders.get("host") ?? "localhost:3000";
  const proto = host.startsWith("localhost") ? "http" : "https";
  const siteUrl = process.env.SITE_URL ?? `${proto}://${host}`;

  let redirectUrl: string;
  let orderRef: string;
  try {
    const result = await createOrder({
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      fulfilment: data.fulfilment,
      deliveryDate: data.deliveryDate ?? null,
      address: data.address ?? null,
      stockpileRequested: data.stockpile === "on",
      userId: user?.id ?? null,
      lines,
      siteUrl,
    });
    redirectUrl = result.redirectUrl;
    orderRef = result.ref;
  } catch (err) {
    return { error: err instanceof Error ? err.message : "We could not start your order. Please try again." };
  }

  // The order now holds the items. Stock is still NOT reserved until the payment is verified.
  await writeCart([]);
  await grantOrderAccess(orderRef);
  redirect(redirectUrl);
}
