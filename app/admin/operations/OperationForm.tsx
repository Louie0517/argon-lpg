"use client";

import { useActionState, type ReactNode } from "react";

type Result = { ok: boolean; message: string } | null;

export default function OperationForm({ action, label, children }: {
  action: (previous: Result, form: FormData) => Promise<Result>;
  label: string;
  children: ReactNode;
}) {
  const [result, submit, pending] = useActionState(action, null);
  return (
    <form action={submit}>
      <fieldset className="d-grid gap-3" disabled={pending}>
        {children}
        <button className="btn btn-primary justify-self-start" type="submit">{pending ? "Saving…" : label}</button>
      </fieldset>
      {result && <p className={`alert mt-3 mb-0 ${result.ok ? "alert-success" : "alert-danger"}`} role={result.ok ? "status" : "alert"}>{result.message}</p>}
    </form>
  );
}
