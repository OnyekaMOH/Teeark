import { createHmac } from "node:crypto";

export type PaymentMode = "simulated" | "paystack";

export function paymentMode(): PaymentMode {
  return process.env.PAYSTACK_SECRET_KEY ? "paystack" : "simulated";
}

type InitArgs = {
  providerRef: string; // unique per attempt
  email: string;
  amountKobo: number;
  siteUrl: string;
};

export async function initializePayment(args: InitArgs): Promise<{ redirectUrl: string }> {
  if (paymentMode() === "simulated") {
    return { redirectUrl: `/pay/${encodeURIComponent(args.providerRef)}` };
  }
  const res = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: args.email,
      amount: args.amountKobo, // Paystack expects the smallest unit (kobo)
      currency: "NGN",
      reference: args.providerRef,
      callback_url: `${args.siteUrl}/checkout/paystack-return`,
    }),
  });
  const json = (await res.json()) as { status: boolean; message?: string; data?: { authorization_url: string } };
  if (!res.ok || !json.status || !json.data) {
    throw new Error(json.message ?? "The payment provider could not start this payment.");
  }
  return { redirectUrl: json.data.authorization_url };
}

/** Server-side check. The browser redirect is never trusted on its own. */
export async function verifyPaystack(reference: string): Promise<{ success: boolean; amountKobo: number }> {
  const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
    cache: "no-store",
  });
  const json = (await res.json()) as { status: boolean; data?: { status: string; amount: number } };
  return {
    success: Boolean(json.status && json.data && json.data.status === "success"),
    amountKobo: json.data?.amount ?? 0,
  };
}

/** Paystack signs webhook bodies with HMAC-SHA512 using the secret key. */
export function isValidPaystackSignature(rawBody: string, signature: string | null): boolean {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key || !signature) return false;
  return createHmac("sha512", key).update(rawBody).digest("hex") === signature;
}
