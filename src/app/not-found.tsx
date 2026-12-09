import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Not found</p>
      <h1 className="mt-2 font-display text-4xl">This page has moved on.</h1>
      <p className="mt-3 text-sm text-muted">The piece or page you are looking for is no longer here.</p>
      <Link href="/shop" className="mt-8 inline-flex h-12 items-center bg-brown px-8 text-sm text-cream">Browse the shop</Link>
    </div>
  );
}
