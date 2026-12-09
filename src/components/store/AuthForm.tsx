"use client";

import { useActionState } from "react";
import { SubmitButton } from "./SubmitButton";

export type FormState = { error?: string; success?: string; fieldErrors?: Record<string, string> };

type Field = { name: string; label: string; type?: string; autoComplete?: string; inputMode?: "tel" | "email" | "text" };

export function AuthForm({
  action,
  fields,
  submitLabel,
  pendingLabel,
  defaultValues = {},
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  fields: Field[];
  submitLabel: string;
  pendingLabel: string;
  defaultValues?: Record<string, string>;
}) {
  const [state, formAction] = useActionState(action, {} as FormState);
  return (
    <form action={formAction} className="flex flex-col gap-4">
      {fields.map((f) => (
        <div key={f.name}>
          <label htmlFor={f.name} className="text-sm font-medium">{f.label}</label>
          <input
            id={f.name}
            name={f.name}
            type={f.type ?? "text"}
            autoComplete={f.autoComplete}
            inputMode={f.inputMode}
            defaultValue={defaultValues[f.name] ?? ""}
            required
            aria-invalid={Boolean(state.fieldErrors?.[f.name])}
            className="mt-2 h-12 w-full border border-line bg-surface px-4 focus:border-brown focus:outline-none aria-[invalid=true]:border-danger"
          />
          {state.fieldErrors?.[f.name] ? <p className="mt-1 text-sm text-danger">{state.fieldErrors[f.name]}</p> : null}
        </div>
      ))}
      {state.error ? <p role="alert" className="text-sm text-danger">{state.error}</p> : null}
      {state.success ? <p role="status" className="text-sm text-success">{state.success}</p> : null}
      <SubmitButton pendingLabel={pendingLabel} className="h-14">{submitLabel}</SubmitButton>
    </form>
  );
}
