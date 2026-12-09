import { getSettings } from "@/lib/settings";
import { PageTitle, Notice } from "@/components/admin/ui";
import { saveSettings } from "./actions";


export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const [s, sp] = await Promise.all([getSettings(), searchParams]);
  const feeNaira = Math.round(Number(s.delivery_fee_kobo) / 100);

  return (
    <div className="space-y-8">
      <PageTitle eyebrow="Store" title="Settings" />
      {sp.saved ? <Notice>Settings saved. The site has been updated.</Notice> : null}
      {sp.error ? <Notice tone="error">{sp.error}</Notice> : null}

      <form action={saveSettings} className="grid max-w-3xl gap-6">
        <fieldset className="grid gap-4 border border-line bg-cream p-5 md:grid-cols-2 md:p-6">
          <legend className="font-display text-2xl">Delivery and pickup</legend>
          <Row label="Saturday delivery fee (₦)" name="delivery_fee_naira" type="number" defaultValue={String(feeNaira)} help="Shown to customers before they pay." />
          <Row label="Pickup hours" name="pickup_hours" defaultValue={s.pickup_hours} />
          <div className="md:col-span-2">
            <label htmlFor="pickup_address" className="mb-1.5 block text-sm font-medium">Pickup address</label>
            <textarea id="pickup_address" name="pickup_address" rows={2} className="input" defaultValue={s.pickup_address} />
          </div>
        </fieldset>

        <fieldset className="grid gap-4 border border-line bg-cream p-5 md:grid-cols-2 md:p-6">
          <legend className="font-display text-2xl">Contact</legend>
          <Row label="WhatsApp number" name="whatsapp_number" defaultValue={s.whatsapp_number} help="Digits only, with country code. Used for the WhatsApp buttons." />
          <Row label="Support email" name="support_email" type="email" defaultValue={s.support_email} />
          <Row label="Instagram handle" name="instagram_handle" defaultValue={s.instagram_handle} help="Without the @." />
        </fieldset>

        <fieldset className="grid gap-4 border border-line bg-cream p-5 md:p-6">
          <legend className="font-display text-2xl">Stockpile note</legend>
          <div>
            <label htmlFor="stockpile_policy_note" className="mb-1.5 block text-sm font-medium">Shown on the account page</label>
            <textarea id="stockpile_policy_note" name="stockpile_policy_note" rows={3} className="input" defaultValue={s.stockpile_policy_note} />
          </div>
        </fieldset>

        <div>
          <button type="submit" className="h-12 bg-brown px-10 text-sm text-cream">Save settings</button>
        </div>
      </form>

      <section className="max-w-3xl border border-line bg-cream p-5 text-sm md:p-6">
        <h2 className="font-display text-2xl">Payments and integrations</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-muted">
          <li>Payment mode: {process.env.PAYSTACK_SECRET_KEY ? "Paystack (live keys)" : "Test mode. Add PAYSTACK_SECRET_KEY to take real payments."}</li>
          <li>Paystack webhook URL: <code className="break-all">/api/payments/paystack/webhook</code></li>
          <li>Daily stockpile check: <code>/api/cron/stockpile</code> (protect with CRON_SECRET)</li>
        </ul>
      </section>
    </div>
  );
}

function Row({ label, name, help, ...rest }: { label: string; name: string; help?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium">{label}</label>
      <input id={name} name={name} className="input" {...rest} />
      {help ? <p className="mt-1 text-xs text-muted">{help}</p> : null}
    </div>
  );
}
