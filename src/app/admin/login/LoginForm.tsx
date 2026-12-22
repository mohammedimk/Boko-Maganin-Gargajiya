"use client";

import { useActionState } from "react";

type State = { error?: string } | undefined;

export default function LoginForm({ action, initialError, disabled }: { action: (s: State, f: FormData) => Promise<State>; initialError?: string; disabled: boolean }) {
  const [state, formAction, pending] = useActionState(action, initialError ? { error: initialError } : undefined);
  return (
    <form action={formAction} className="card mt-6 space-y-4 p-5">
      {state?.error && <p role="alert" className="rounded-lg border-2 border-red-700 bg-red-50 p-3 text-sm font-semibold">{state.error}</p>}
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required className="input" />
      </div>
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="input" />
      </div>
      <button type="submit" disabled={pending || disabled} className="btn btn-primary w-full">{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
