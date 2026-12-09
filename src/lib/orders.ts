import { randomBytes } from "node:crypto";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import type { CartLine } from "./cart";
import { isAllowedDeliveryDate } from "./delivery";
import { notify } from "./notify";
import { initializePayment, paymentMode, verifyPaystack } from "./payments";
import { addToStockpile } from "./stockpile";
import { getSettings } from "./settings";

const { orders, orderItems, payments, products } = schema;

export class StockShortageError extends Error {
  constructor(public productName: string) {
    super(`Not enough stock left for ${productName}`);
  }
}

export function makeOrderRef() {
  return `TK-${randomBytes(4).toString("hex").toUpperCase()}`;
}

export type CheckoutInput = {
  fullName: string;
  email: string;
  phone: string;
  fulfilment: "delivery" | "pickup";
  deliveryDate: string | null;
  address: string | null;
  stockpileRequested: boolean;
  userId: string | null;
  lines: CartLine[];
  siteUrl: string;
};

/**
 * Creates an order that is NOT yet paid. Stock is not touched here.
 * Stock is only deducted when a payment is confirmed (see confirmPayment).
 */
export async function createOrder(input: CheckoutInput) {
  const productIds = [...new Set(input.lines.map((l) => l.productId))];
  const rows = await db
    .select()
    .from(products)
    .where(and(inArray(products.id, productIds), eq(products.status, "active")));
  const byId = new Map(rows.map((p) => [p.id, p]));

  const items = input.lines.map((line) => {
    const product = byId.get(line.productId);
    if (!product) throw new Error("An item in your cart is no longer available.");
    if (product.quantity - product.sold < line.qty) {
      throw new Error(`${product.name} is no longer available in that quantity.`);
    }
    if (line.size && product.sizes.length && !product.sizes.includes(line.size)) {
      throw new Error(`${product.name} is not available in size ${line.size}.`);
    }
    return { product, line };
  });

  const subtotalKobo = items.reduce((sum, { product, line }) => sum + product.priceKobo * line.qty, 0);
  const settings = await getSettings();
  const deliveryFeeKobo = input.fulfilment === "delivery" ? Number(settings.delivery_fee_kobo) : 0;

  if (input.fulfilment === "delivery") {
    if (!input.deliveryDate || !isAllowedDeliveryDate(input.deliveryDate)) {
      throw new Error("Please choose one of the available Saturdays for delivery.");
    }
  }

  const ref = makeOrderRef();
  const providerRef = `${ref}-${Date.now().toString(36)}`;

  const [order] = await db
    .insert(orders)
    .values({
      ref,
      userId: input.userId,
      email: input.email,
      fullName: input.fullName,
      phone: input.phone,
      fulfilment: input.fulfilment,
      deliveryDate: input.fulfilment === "delivery" ? input.deliveryDate : null,
      address: input.fulfilment === "delivery" ? input.address : null,
      subtotalKobo,
      deliveryFeeKobo,
      totalKobo: subtotalKobo + deliveryFeeKobo,
      stockpileRequested: input.stockpileRequested && Boolean(input.userId),
      status: "awaiting_payment",
    })
    .returning();

  await db.insert(orderItems).values(
    items.map(({ product, line }) => ({
      orderId: order.id,
      productId: product.id,
      name: product.name,
      size: line.size,
      unitPriceKobo: product.priceKobo,
      qty: line.qty,
    })),
  );

  const payment = await startPayment(order.id, providerRef, input.email, order.totalKobo, input.siteUrl);
  return { ...payment, ref: order.ref };
}

/** Starts (or restarts, after a failure) a payment attempt for an order. */
export async function startPayment(orderId: string, providerRef: string, email: string, amountKobo: number, siteUrl: string) {
  await db.insert(payments).values({
    orderId,
    provider: paymentMode(),
    providerRef,
    amountKobo,
    status: "initialized",
  });
  try {
    const { redirectUrl } = await initializePayment({ providerRef, email, amountKobo, siteUrl });
    return { redirectUrl };
  } catch (err) {
    await db.update(payments).set({ status: "failed" }).where(eq(payments.providerRef, providerRef));
    throw err;
  }
}

export async function retryPayment(orderRef: string, siteUrl: string) {
  const [order] = await db.select().from(orders).where(eq(orders.ref, orderRef)).limit(1);
  if (!order || (order.status !== "awaiting_payment" && order.status !== "payment_failed")) {
    throw new Error("This order cannot be paid again.");
  }
  if (order.fulfilment === "delivery" && order.deliveryDate && !isAllowedDeliveryDate(order.deliveryDate)) {
    throw new Error("The delivery Saturday for this order has passed. Please place a new order.");
  }
  const providerRef = `${order.ref}-${Date.now().toString(36)}`;
  return startPayment(order.id, providerRef, order.email, order.totalKobo, siteUrl);
}

export type PaymentOutcome = "success" | "failed";

/**
 * The only place where an order becomes paid. Called from the verified webhook,
 * the verified return URL, or the test-mode payment page.
 * Stock is deducted in one database transaction with a conditional UPDATE, so two
 * customers can never both take the last piece.
 */
export async function confirmPayment(providerRef: string, outcome: PaymentOutcome, paidKobo?: number) {
  if (outcome === "failed") {
    const [pay] = await db.select().from(payments).where(eq(payments.providerRef, providerRef)).limit(1);
    if (!pay || pay.status === "success") return { status: "ignored" as const };
    await db.update(payments).set({ status: "failed" }).where(eq(payments.providerRef, providerRef));
    await db
      .update(orders)
      .set({ status: "payment_failed" })
      .where(and(eq(orders.id, pay.orderId), eq(orders.status, "awaiting_payment")));
    return { status: "failed" as const };
  }

  let result: { orderId: string; alreadyPaid: boolean };
  try {
    result = await db.transaction(async (tx) => {
      const [pay] = await tx.select().from(payments).where(eq(payments.providerRef, providerRef)).for("update").limit(1);
      if (!pay) throw new Error(`Unknown payment reference ${providerRef}`);
      if (pay.status === "success") return { orderId: pay.orderId, alreadyPaid: true };

      const [order] = await tx.select().from(orders).where(eq(orders.id, pay.orderId)).for("update").limit(1);
      if (paidKobo !== undefined && paidKobo !== order.totalKobo) {
        throw new Error(`Amount mismatch: paid ${paidKobo}, expected ${order.totalKobo}`);
      }

      const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, order.id)).orderBy(asc(orderItems.name));
      for (const item of items) {
        if (!item.productId) throw new StockShortageError(item.name);
        const updated = await tx.execute(sql`
          UPDATE products
          SET sold = sold + ${item.qty}, updated_at = now()
          WHERE id = ${item.productId}
            AND status = 'active'
            AND quantity - sold >= ${item.qty}
          RETURNING id
        `);
        if (updated.length === 0) throw new StockShortageError(item.name);
      }

      await tx.update(payments).set({ status: "success" }).where(eq(payments.providerRef, providerRef));
      await tx
        .update(orders)
        .set({ status: "paid", paidAt: new Date(), failureReason: null })
        .where(eq(orders.id, order.id));
      return { orderId: order.id, alreadyPaid: false };
    });
  } catch (err) {
    if (err instanceof StockShortageError) {
      // The customer has paid but the item sold out first. Record it so an admin refunds.
      const [pay] = await db.select().from(payments).where(eq(payments.providerRef, providerRef)).limit(1);
      if (pay) {
        await db
          .update(payments)
          .set({ status: "success" })
          .where(eq(payments.providerRef, providerRef));
        await db
          .update(orders)
          .set({ status: "refund_required", failureReason: err.message })
          .where(eq(orders.id, pay.orderId));
        const [order] = await db.select().from(orders).where(eq(orders.id, pay.orderId)).limit(1);
        await notify("email", order.email, "refund_required", `Sorry, ${err.productName} sold out before your payment was confirmed. A refund is on its way.`);
        await notify("admin", "admin", "refund_required", `${order.ref}: ${err.message}. Refund the customer.`);
      }
      return { status: "refund_required" as const };
    }
    throw err;
  }

  if (result.alreadyPaid) return { status: "already_paid" as const };

  const [order] = await db.select().from(orders).where(eq(orders.id, result.orderId)).limit(1);
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));

  await notify("email", order.email, "payment_received", `Thank you ${order.fullName}. Payment of ₦${(order.totalKobo / 100).toLocaleString()} for order ${order.ref} is confirmed.`);
  await notify("whatsapp", order.phone, "payment_received", `Payment received for order ${order.ref}. We will message you with dispatch or pickup details.`);
  await notify("admin", "admin", "new_paid_order", `${order.ref} paid by ${order.fullName} (${order.fulfilment}).`);

  if (order.stockpileRequested && order.userId) {
    await addToStockpile(
      order.userId,
      order.id,
      items.map((i) => ({ productId: i.productId, name: i.name, size: i.size, qty: i.qty })),
    );
  }
  return { status: "paid" as const, ref: order.ref };
}

/** Used by the Paystack return page and webhook: verify with Paystack before trusting anything. */
export async function confirmPaystackReference(providerRef: string) {
  const { success, amountKobo } = await verifyPaystack(providerRef);
  return confirmPayment(providerRef, success ? "success" : "failed", success ? amountKobo : undefined);
}

export async function updateOrderStatus(orderId: string, status: (typeof schema.orders.$inferSelect)["status"]) {
  await db.update(orders).set({ status }).where(eq(orders.id, orderId));
}
