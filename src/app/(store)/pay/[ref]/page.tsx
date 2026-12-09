import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { formatNaira } from "@/lib/format";
import { paymentMode } from "@/lib/payments";
import { SubmitButton } from "@/components/store/SubmitButton";
import { simulatePayment } from "./actions";

/**
 * Test-mode payment page. It is used only when no Paystack key is configured,
 * and it is disabled in production. In live mode the customer pays on Paystack's own page.
 */
export default async function TestPaymentPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref: providerRef } = await params;
  if (paymentMode() !== "simulated" || process.env.NODE_ENV === "production") notFound();

  const [payment] = await db.select().from(schema.payments).where(eq(schema.payments.providerRef, providerRef)).limit(1);
  if (!payment) notFound();
  const [order] = await db.select().from(schema.orders).where(eq(schema.orders.id, payment.orderId)).limit(1);
  if (!order) notFound();

  const alreadyDone = payment.status === "success";

  return (
    <div className="mx-auto max-w-xl px-4 py-10 md:py-16">
      <div className="border border-blush-deep bg-surface p-4 text-sm">
        <p className="font-medium">Test payment page</p>
        <p className="mt-1 text-muted">No money moves here. Add a Paystack test key to take real test transactions.</p>
      </div>

      <div className="mt-8 border border-line bg-surface p-6 md:p-8">
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Order {order.ref}</p>
        <h1 className="mt-2 font-display text-3xl">Pay {formatNaira(order.totalKobo)}</h1>
        <dl className="mt-6 space-y-2 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Name</dt><dd>{order.fullName}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{order.fulfilment === "delivery" ? `Saturday ${order.deliveryDate}` : "Pickup"}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Stockpile</dt><dd>{order.stockpileRequested ? "Yes" : "No"}</dd></div>
        </dl>

        {alreadyDone ? (
          <p className="mt-8 border border-success/30 p-4 text-sm text-success">This payment is already confirmed.</p>
        ) : (
          <div className="mt-8 grid gap-3">
            <form action={simulatePayment}>
              <input type="hidden" name="providerRef" value={providerRef} />
              <input type="hidden" name="outcome" value="success" />
              <SubmitButton className="h-14 w-full">Simulate successful payment</SubmitButton>
            </form>
            <form action={simulatePayment}>
              <input type="hidden" name="providerRef" value={providerRef} />
              <input type="hidden" name="outcome" value="failed" />
              <button type="submit" className="h-12 w-full border border-line text-sm hover:bg-linen">Simulate a failed payment</button>
            </form>
          </div>
        )}
      </div>
      <p className="mt-6 text-center text-sm text-muted">
        <Link href={`/track`} className="underline underline-offset-4">Track an order</Link>
      </p>
    </div>
  );
}
