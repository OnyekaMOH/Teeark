"use client";

import { useFormStatus } from "react-dom";

export function SubmitButton({
  children,
  pendingLabel = "Please wait…",
  className = "",
  form,
  disabled,
}: {
  children: React.ReactNode;
  pendingLabel?: string;
  className?: string;
  form?: string;
  disabled?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      form={form}
      disabled={pending || disabled}
      className={`inline-flex items-center justify-center gap-2 bg-brown px-6 text-sm font-medium tracking-[0.08em] text-cream transition-all hover:-translate-y-px hover:bg-brown-hover active:translate-y-0 disabled:cursor-not-allowed disabled:bg-muted ${className}`}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
