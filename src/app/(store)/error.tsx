"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function StoreError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Something went wrong</p>
      <h1 className="mt-3 font-display text-4xl">We could not load this page.</h1>
      <p className="mt-4 text-sm leading-relaxed text-muted">
        Your bag and your orders are safe. Try again, or go back to the shop and continue from there.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <button type="button" onClick={reset} className="inline-flex h-12 items-center justify-center bg-brown px-8 text-sm text-cream transition hover:bg-brown-hover">
          Try again
        </button>
        <Link href="/shop" className="inline-flex h-12 items-center justify-center border border-brown px-8 text-sm text-brown transition hover:bg-linen">
          Back to the shop
        </Link>
      </div>
      <p className="mt-8 text-sm text-muted">
        Still stuck? <Link href="/contact" className="underline underline-offset-4 hover:text-brown">Contact us</Link> and we will help you finish.
      </p>
    </div>
  );
}
