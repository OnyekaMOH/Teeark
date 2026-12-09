import type { Metadata } from "next";
import { AuthForm } from "@/components/store/AuthForm";
import { adminLogin } from "./actions";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-linen px-4">
      <div className="w-full max-w-sm bg-cream p-8">
        <p className="font-display text-2xl font-semibold tracking-[0.2em] text-brown">TEEARK</p>
        <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-muted">Admin</p>
        <h1 className="mt-6 font-display text-3xl">Sign in to manage the store</h1>
        <div className="mt-6">
          <AuthForm
            action={adminLogin}
            submitLabel="Sign in"
            pendingLabel="Signing in…"
            fields={[
              { name: "email", label: "Admin email", type: "email", autoComplete: "username", inputMode: "email" },
              { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
