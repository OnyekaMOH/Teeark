"use client";

import { useActionState } from "react";
import type { TrackState } from "./actions";
import { SubmitButton } from "@/components/store/SubmitButton";

export function TrackForm({
  action,
  initial,
}: {
  action: (prev: TrackState, formData: FormData) => Promise<TrackState>;
  initial: TrackState;
}) {
  const [state, formAction] = useActionState(action, initial);
  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div>
        <label htmlFor="ref" className="text-sm font-medium">Order reference</label>
        <input id="ref" name="ref" required autoCapitalize="characters" placeholder="TK-XXXXXXXX" className="mt-2 h-12 w-full border border-line bg-surface px-4 uppercase focus:border-brown focus:outline-none" />
      </div>
      <div>
        <label htmlFor="email" className="text-sm font-medium">Email used at checkout</label>
        <input id="email" name="email" type="email" required autoComplete="email" inputMode="email" className="mt-2 h-12 w-full border border-line bg-surface px-4 focus:border-brown focus:outline-none" />
      </div>
      {state.error ? <p role="alert" className="text-sm text-danger">{state.error}</p> : null}
      <SubmitButton pendingLabel="Checking…" className="h-14">Show my order</SubmitButton>
    </form>
  );
}
