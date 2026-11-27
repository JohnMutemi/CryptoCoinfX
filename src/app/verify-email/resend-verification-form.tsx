"use client";

import { useActionState } from "react";
import { resendVerificationAction, type AuthFormState } from "@/lib/auth-actions";

const initialState: AuthFormState = {};

export function ResendVerificationForm() {
  const [state, action, pending] = useActionState(resendVerificationAction, initialState);
  return (
    <form action={action} className="space-y-4">
      <label className="block text-sm text-[#aab5c5]">Account email<input required name="email" type="email" autoComplete="email" className="auth-input" /></label>
      {state.error && <p role="alert" className="text-sm text-red-400">{state.error}</p>}
      {state.success && <p role="status" className="text-sm text-emerald-300">{state.success}</p>}
      <button disabled={pending} className="auth-submit">{pending ? "Sending..." : "Resend verification email"}</button>
    </form>
  );
}
