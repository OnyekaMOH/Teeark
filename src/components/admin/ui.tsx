import Link from "next/link";

const STATUS_STYLE: Record<string, string> = {
  awaiting_payment: "bg-gold/20 text-warning",
  payment_failed: "bg-rose/15 text-rose",
  paid: "bg-success/15 text-success",
  fulfilled: "bg-sage text-sage-ink",
  cancelled: "bg-line text-muted",
  refund_required: "bg-danger/15 text-danger",
  refunded: "bg-blush-soft text-blush-deep",
};

export const STATUS_LABELS: Record<string, string> = {
  awaiting_payment: "Awaiting payment",
  payment_failed: "Payment failed",
  paid: "Paid",
  fulfilled: "Fulfilled",
  cancelled: "Cancelled",
  refund_required: "Refund needed",
  refunded: "Refunded",
};

export function StatusPill({ status }: { status: string }) {
  return (
    <span className={`inline-block px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide ${STATUS_STYLE[status] ?? "bg-line"}`}>
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}

export function StatCard({
  label,
  value,
  sub,
  href,
  tone = "default",
}: {
  label: string;
  value: string;
  sub?: string;
  href?: string;
  tone?: "default" | "alert";
}) {
  const body = (
    <>
      <p className="text-[11px] uppercase tracking-[0.16em] text-muted">{label}</p>
      <p className={`mt-2 font-display text-3xl leading-none md:text-4xl ${tone === "alert" ? "text-danger" : ""}`}>{value}</p>
      {sub ? <p className="mt-2 text-xs text-muted">{sub}</p> : null}
    </>
  );
  const cls = "block border border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:border-blush-deep md:p-5";
  return href ? <Link href={href} className={cls}>{body}</Link> : <div className={cls}>{body}</div>;
}

export function Notice({ children, tone = "ok" }: { children: React.ReactNode; tone?: "ok" | "error" }) {
  return (
    <p role="status" className={`border px-4 py-3 text-sm ${tone === "ok" ? "border-success/30 bg-cream text-success" : "border-danger/30 bg-cream text-danger"}`}>
      {children}
    </p>
  );
}

export function PageTitle({ eyebrow, title, action }: { eyebrow: string; title: string; action?: React.ReactNode }) {
  return (
    <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">{eyebrow}</p>
        <h1 className="font-display text-4xl">{title}</h1>
      </div>
      {action}
    </header>
  );
}
