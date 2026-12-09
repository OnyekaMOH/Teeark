import Link from "next/link";
import type { Metadata } from "next";
import { AuthForm } from "@/components/store/AuthForm";
import { register } from "../actions";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-12 md:py-20">
      <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Account</p>
      <h1 className="mt-2 font-display text-4xl">Create your account</h1>
      <p className="mt-3 text-sm text-muted">Free. Keep orders, pickup and delivery details, and a stockpile of paid pieces in one place.</p>
      <div className="mt-8">
        <AuthForm
          action={register}
          submitLabel="Create account"
          pendingLabel="Creating account…"
          fields={[
            { name: "name", label: "Full name", autoComplete: "name" },
            { name: "email", label: "Email", type: "email", autoComplete: "email", inputMode: "email" },
            { name: "phone", label: "Phone (WhatsApp)", type: "tel", autoComplete: "tel", inputMode: "tel" },
            { name: "password", label: "Password (8+ characters)", type: "password", autoComplete: "new-password" },
          ]}
        />
      </div>
      <p className="mt-8 text-sm text-muted">
        Already have an account? <Link href="/account/login" className="text-espresso underline underline-offset-4">Sign in</Link>
      </p>
    </div>
  );
}
