import Link from "next/link";
import type { Metadata } from "next";
import { AuthForm } from "@/components/store/AuthForm";
import { login } from "../actions";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-12 md:py-20">
      <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Account</p>
      <h1 className="mt-2 font-display text-4xl">Sign in</h1>
      <p className="mt-3 text-sm text-muted">See your orders, track your stockpile and request delivery or pickup.</p>
      <div className="mt-8">
        <AuthForm
          action={login}
          submitLabel="Sign in"
          pendingLabel="Signing in…"
          fields={[
            { name: "email", label: "Email", type: "email", autoComplete: "email", inputMode: "email" },
            { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
          ]}
        />
      </div>
      <p className="mt-8 text-sm text-muted">
        New here? <Link href="/account/register" className="text-espresso underline underline-offset-4">Create an account</Link>
      </p>
      <p className="mt-3 text-sm text-muted">
        You can also <Link href="/shop" className="underline underline-offset-4">shop as a guest</Link> without an account.
      </p>
    </div>
  );
}
