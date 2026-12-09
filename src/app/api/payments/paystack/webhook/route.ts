import { NextResponse } from "next/server";
import { confirmPaystackReference } from "@/lib/orders";
import { isValidPaystackSignature } from "@/lib/payments";


/**
 * Paystack webhook. Signature is checked first, then the payment is re-verified with Paystack's API
 * before the order changes. A forged request cannot mark an order as paid.
 */
export async function POST(req: Request) {
  const raw = await req.text();
  if (!isValidPaystackSignature(raw, req.headers.get("x-paystack-signature"))) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const event = JSON.parse(raw) as { event: string; data: { reference: string } };
  if (event.event === "charge.success") {
    await confirmPaystackReference(event.data.reference);
  }
  return NextResponse.json({ ok: true });
}
