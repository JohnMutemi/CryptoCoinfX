"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction, type AuthFormState } from "@/lib/auth-actions";

const initialState: AuthFormState = {};

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, initialState);

  return (
    <form action={action} className="space-y-4">
      <label className="block text-sm text-[#aab5c5]">
        Full name
        <input required name="name" autoComplete="name" maxLength={80} className="auth-input" />
      </label>
      <label className="block text-sm text-[#aab5c5]">
        Email address
        <input required name="email" type="email" autoComplete="email" maxLength={254} className="auth-input" />
      </label>
      <label className="block text-sm text-[#aab5c5]">
        Password
        <input required name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} className="auth-input" />
        <span className="mt-1 block text-xs text-[#8290a3]">12+ characters with uppercase, lowercase, a number, and a symbol.</span>
      </label>
      <label className="block text-sm text-[#aab5c5]">
        Confirm password
        <input required name="confirmPassword" type="password" autoComplete="new-password" minLength={12} maxLength={128} className="auth-input" />
      </label>
      {state.error && <p role="alert" className="text-sm text-red-400">{state.error}</p>}
      {state.success && <p role="status" className="text-sm text-emerald-300">{state.success} <Link href="/login" className="underline">Sign in</Link></p>}
      <button disabled={pending || Boolean(state.success)} className="auth-submit">{pending ? "Creating account..." : "Create account"}</button>
      <p className="text-center text-sm text-[#8290a3]">Already registered? <Link href="/login" className="text-emerald-400 hover:underline">Sign in</Link></p>
    </form>
  );
}
