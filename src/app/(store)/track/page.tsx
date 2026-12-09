import type { Metadata } from "next";
import { trackOrder, type TrackState } from "./actions";
import { TrackForm } from "./TrackForm";

export const metadata: Metadata = { title: "Track an order" };

export default function TrackPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-12 md:py-20">
      <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Orders</p>
      <h1 className="mt-2 font-display text-4xl">Track your order</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Enter the order reference from your confirmation (for example TK-4F2A9C1B) and the email you used at checkout.
      </p>
      <div className="mt-8">
        <TrackForm action={trackOrder} initial={{} as TrackState} />
      </div>
    </div>
  );
}
