import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { hasGuestOrderAccess } from "@/lib/access";
import { getCurrentUser } from "@/lib/auth";
import { formatDate, formatNaira } from "@/lib/format";
import { SubmitButton } from "@/components/store/SubmitButton";
import { retryPaymentAction } from "./actions";

export const metadata: Metadata = { title: "Order status" };

const STATUS_COPY: Record<string, { title: string; body: string }> = {
  awaiting_payment: { title: "Awaiting payment", body: "Your order is saved. Pay to confirm it." },
  payment_failed: { title: "Payment not completed", body: "Your payment did not go through. You can try again." },
  paid: { title: "Payment confirmed", body: "Thank you. We will message you on WhatsApp with dispatch or pickup details." },
  fulfilled: { title: "Completed", body: "Your order has been delivered or collected." },
  cancelled: { title: "Cancelled", body: "This order was cancelled. Contact us if you have questions." },
  refund_required: { title: "Refund in progress", body: "This piece sold out before your payment was confirmed. We are refunding you and will confirm by WhatsApp." },
  refunded: { title: "Refunded", body: "Your refund has been processed." },
};

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ ref: string }>;
  searchParams: Promise<{ result?: string }>;
}) {
  const [{ ref }, sp] = await Promise.all([params, searchParams]);
  const [order] = await db.select().from(schema.orders).where(eq(schema.orders.ref, ref)).limit(1);
  if (!order) notFound();

  const user = await getCurrentUser();
  const allowed = (user && order.userId === user.id) || (await hasGuestOrderAccess(order.ref));
  if (!allowed) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="font-display text-3xl">Find your order</h1>
        <p className="mt-3 text-sm text-muted">To see this order, enter the order reference and email on the tracking page.</p>
        <Link href="/track" className="mt-6 inline-flex h-12 items-center bg-brown px-8 text-sm text-cream">Track an order</Link>
      </div>
    );
  }

  const items = await db.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, order.id));
  const copy = STATUS_COPY[order.status] ?? STATUS_COPY.awaiting_payment;
  const canPay = order.status === "awaiting_payment" || order.status === "payment_failed";

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:px-8 md:py-14">
      <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Order {order.ref}</p>
      <h1 className="mt-2 font-display text-4xl md:text-5xl">{copy.title}</h1>
      <p className="mt-3 text-muted">{copy.body}</p>

      {sp.result === "already_paid" || sp.result === "paid" ? (
        <p className="mt-6 border border-success/30 bg-surface p-4 text-sm text-success">Your payment is confirmed. A receipt has been sent to your email.</p>
      ) : null}
      {order.status === "refund_required" && order.failureReason ? (
        <p className="mt-6 border border-danger/30 bg-surface p-4 text-sm text-danger">{order.failureReason}</p>
      ) : null}

      <ol className="mt-8 grid grid-cols-4 text-center text-[11px] uppercase tracking-[0.12em] text-muted">
        {["Ordered", "Paid", order.fulfilment === "delivery" ? "Delivery" : "Pickup", "Done"].map((step, i) => {
          const reached =
            i === 0 ||
            (i === 1 && ["paid", "fulfilled"].includes(order.status)) ||
            (i >= 2 && order.status === "fulfilled");
          return (
            <li key={step} className={`border-t-2 pt-3 ${reached ? "border-brown text-espresso" : "border-line"}`}>{step}</li>
          );
        })}
      </ol>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="font-display text-2xl">Items</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line text-sm">
            {items.map((i) => (
              <li key={i.id} className="flex justify-between gap-4 py-3">
                <span>
                  {i.name}
                  <span className="block text-muted">{i.size ? `UK ${i.size}` : "One size"} · qty {i.qty}</span>
                </span>
                <span>{formatNaira(i.unitPriceKobo * i.qty)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatNaira(order.subtotalKobo)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{order.fulfilment === "delivery" ? formatNaira(order.deliveryFeeKobo) : "Pickup"}</dd></div>
            <div className="flex justify-between border-t border-line pt-2 font-medium"><dt>Total</dt><dd>{formatNaira(order.totalKobo)}</dd></div>
          </dl>
        </section>

        <section className="space-y-4 text-sm">
          <h2 className="font-display text-2xl">Details</h2>
          <p><span className="text-muted">Name</span><br />{order.fullName}</p>
          <p><span className="text-muted">Fulfilment</span><br />
            {order.fulfilment === "delivery"
              ? `Saturday delivery, ${order.deliveryDate ? formatDate(order.deliveryDate) : "to be confirmed"}`
              : "Pickup. We will confirm the time on WhatsApp."}
          </p>
          {order.address ? <p><span className="text-muted">Address</span><br />{order.address}</p> : null}
          <p><span className="text-muted">Stockpile</span><br />{order.stockpileRequested ? "Paid pieces will be added to your stockpile." : "Not stockpiled."}</p>
        </section>
      </div>

      {canPay ? (
        <form action={retryPaymentAction} className="mt-10">
          <input type="hidden" name="ref" value={order.ref} />
          <SubmitButton pendingLabel="Starting payment…" className="h-14 w-full md:w-auto md:px-12">
            Pay {formatNaira(order.totalKobo)}
          </SubmitButton>
        </form>
      ) : null}

      <p className="mt-10 text-sm text-muted">
        Questions about this order? <Link href="/contact" className="underline underline-offset-4">Contact us</Link>.
      </p>
    </div>
  );
}
