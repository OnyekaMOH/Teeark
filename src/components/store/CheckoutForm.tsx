"use client";

import { useActionState, useState } from "react";
import { placeOrder, type CheckoutState } from "@/app/(store)/checkout/actions";
import { formatNaira } from "@/lib/format";
import { SubmitButton } from "./SubmitButton";
import { Store, Truck, type LucideIcon } from "lucide-react";

type Option = { date: string; label: string; cutoffLabel: string };

type Props = {
  saturdays: Option[];
  deliveryFeeKobo: number;
  pickupAddress: string;
  pickupHours: string;
  defaults: { fullName: string; email: string; phone: string; loggedIn: boolean };
  subtotalKobo: number;
};

const initial: CheckoutState = {};

export function CheckoutForm(props: Props) {
  const [state, action] = useActionState(placeOrder, initial);
  const [fulfilment, setFulfilment] = useState<"delivery" | "pickup">("delivery");
  const fe = state.fieldErrors ?? {};
  const fee = fulfilment === "delivery" ? props.deliveryFeeKobo : 0;
  const total = props.subtotalKobo + fee;

  return (
    <form action={action} className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
      <div className="flex flex-col gap-10">
        {/* Contact */}
        <section aria-labelledby="contact-h">
          <h2 id="contact-h" className="font-display text-2xl">Your details</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Full name" name="fullName" defaultValue={props.defaults.fullName} error={fe.fullName} autoComplete="name" />
            <Field label="Phone (WhatsApp)" name="phone" type="tel" defaultValue={props.defaults.phone} error={fe.phone} autoComplete="tel" inputMode="tel" placeholder="08012345678" />
            <Field className="sm:col-span-2" label="Email" name="email" type="email" defaultValue={props.defaults.email} error={fe.email} autoComplete="email" inputMode="email" />
          </div>
        </section>

        {/* Fulfilment */}
        <section aria-labelledby="fulfil-h">
          <h2 id="fulfil-h" className="font-display text-2xl">Delivery or pickup</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <ChoiceCard
              icon={Truck}
              name="fulfilment"
              value="delivery"
              checked={fulfilment === "delivery"}
              onChange={() => setFulfilment("delivery")}
              title="Saturday delivery"
              detail={`${formatNaira(props.deliveryFeeKobo)} delivery fee`}
            />
            <ChoiceCard
              icon={Store}
              name="fulfilment"
              value="pickup"
              checked={fulfilment === "pickup"}
              onChange={() => setFulfilment("pickup")}
              title="Pickup"
              detail="No delivery fee"
            />
          </div>

          {fulfilment === "delivery" ? (
            <div className="mt-6 space-y-6">
              <fieldset>
                <legend className="text-sm font-medium">Choose a Saturday</legend>
                <p className="mt-1 text-xs text-muted">Delivery requests close Friday 7pm (Lagos time). Later requests move to the following Saturday.</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {props.saturdays.map((s, i) => (
                    <label key={s.date} className="cursor-pointer">
                      <input type="radio" name="deliveryDate" value={s.date} defaultChecked={i === 0} className="peer sr-only" />
                      <span className="flex items-center justify-between border border-line bg-surface px-4 py-3.5 text-sm transition peer-checked:border-brown peer-checked:ring-1 peer-checked:ring-brown peer-focus-visible:outline-2 peer-focus-visible:outline-blush-deep">
                        <span className="font-medium">{s.label}</span>
                        <span className="text-xs text-muted">Order by {s.cutoffLabel}</span>
                      </span>
                    </label>
                  ))}
                </div>
                {fe.deliveryDate ? <p className="mt-2 text-sm text-danger">{fe.deliveryDate}</p> : null}
              </fieldset>
              <Field
                label="Delivery address"
                name="address"
                as="textarea"
                placeholder="House number, street, area, city"
                error={fe.address}
                autoComplete="street-address"
              />
            </div>
          ) : (
            <div className="mt-6 border border-line bg-linen p-4 text-sm">
              <p className="font-medium">Pickup</p>
              <p className="mt-1 text-muted">{props.pickupAddress}</p>
              <p className="mt-1 text-muted">{props.pickupHours}</p>
              <p className="mt-2 text-xs text-muted">We will confirm your pickup time on WhatsApp.</p>
            </div>
          )}
        </section>

        {/* Stockpile */}
        <section aria-labelledby="stock-h">
          <h2 id="stock-h" className="font-display text-2xl">Stockpile</h2>
          {props.defaults.loggedIn ? (
            <label className="mt-4 flex cursor-pointer items-start gap-3 border border-line bg-surface p-4 text-sm">
              <input type="checkbox" name="stockpile" className="mt-1 h-4 w-4 accent-brown" />
              <span>
                <span className="font-medium">Keep these paid pieces in my stockpile.</span>
                <span className="mt-1 block text-muted">
                  Your stockpile lasts one calendar month from your first stockpiled purchase. Later purchases share that deadline and cannot extend it.
                </span>
              </span>
            </label>
          ) : (
            <p className="mt-3 text-sm text-muted">
              Stockpiling is available to account holders. <a href="/account/register" className="underline underline-offset-4">Create a free account</a> to use it.
            </p>
          )}
        </section>

        {state.error ? (
          <div role="alert" className="border border-danger/30 bg-surface p-4 text-sm text-danger">
            <p>{state.error}</p>
            <p className="mt-2 text-espresso">
              If the problem continues, <a href="/contact" className="underline underline-offset-4">message us on WhatsApp</a> and we will take your order by hand.
            </p>
          </div>
        ) : null}
      </div>

      {/* Summary */}
      <aside className="h-fit border border-line bg-surface p-6 lg:sticky lg:top-28">
        <h2 className="font-display text-2xl">Summary</h2>
        <dl className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Items</dt><dd>{formatNaira(props.subtotalKobo)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{fulfilment === "delivery" ? formatNaira(props.deliveryFeeKobo) : "Pickup"}</dd></div>
          <div className="flex justify-between border-t border-line pt-3 text-base"><dt className="font-medium">Total</dt><dd className="font-medium">{formatNaira(total)}</dd></div>
        </dl>
        <p className="mt-4 text-xs leading-relaxed text-muted">
          You will pay on a secure payment page. Your order is confirmed only after the payment is verified.
        </p>
        <SubmitButton pendingLabel="Starting payment…" className="mt-6 h-14 w-full">
          Pay {formatNaira(total)}
        </SubmitButton>
      </aside>
    </form>
  );
}

function Field({
  label,
  name,
  error,
  as = "input",
  className = "",
  ...rest
}: {
  label: string;
  name: string;
  error?: string;
  as?: "input" | "textarea";
  className?: string;
} & React.InputHTMLAttributes<HTMLInputElement> & { placeholder?: string }) {
  const id = `f-${name}`;
  const common = `mt-2 w-full border bg-surface px-4 py-3 text-[15px] focus:border-brown focus:outline-none ${error ? "border-danger" : "border-line"}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      {as === "textarea" ? (
        <textarea id={id} name={name} rows={3} className={common} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-e` : undefined} defaultValue="" placeholder={rest.placeholder} />
      ) : (
        <input id={id} name={name} className={common} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-e` : undefined} {...rest} />
      )}
      {error ? <p id={`${id}-e`} className="mt-1.5 text-sm text-danger">{error}</p> : null}
    </div>
  );
}

function ChoiceCard({
  icon: Icon,
  name,
  value,
  checked,
  onChange,
  title,
  detail,
}: {
  icon: LucideIcon;
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  detail: string;
}) {
  return (
    <label className="cursor-pointer">
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="peer sr-only" />
      <span className="flex items-start gap-3 border border-line bg-surface p-4 transition hover:-translate-y-px hover:border-brown peer-checked:border-brown peer-checked:ring-1 peer-checked:ring-brown peer-focus-visible:outline-2 peer-focus-visible:outline-blush-deep">
        <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brown" aria-hidden="true" />
        <span className="flex flex-col gap-1">
          <span className="font-medium">{title}</span>
          <span className="text-sm text-muted">{detail}</span>
        </span>
      </span>
    </label>
  );
}
