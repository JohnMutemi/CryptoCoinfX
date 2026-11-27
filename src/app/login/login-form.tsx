"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, type AuthFormState } from "@/lib/auth-actions";

const initialState: AuthFormState = {};

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, initialState);

  return (
    <form action={action} className="space-y-4">
      <label className="block text-sm text-[#aab5c5]">
        Email address
        <input required name="email" type="email" autoComplete="email" className="auth-input" />
      </label>
      <label className="block text-sm text-[#aab5c5]">
        Password
        <input required name="password" type="password" autoComplete="current-password" className="auth-input" />
      </label>
      {state.error && <div role="alert" className="space-y-2 text-sm text-red-400"><p>{state.error}</p><p><Link href="/forgot-password" className="text-emerald-400 underline">Forgot password?</Link> · <Link href="/verify-email" className="text-emerald-400 underline">Resend verification</Link></p></div>}
      <button disabled={pending} className="auth-submit">{pending ? "Signing in..." : "Sign in"}</button>
      <p className="text-center text-sm text-[#8290a3]">New to CryptoCoinFX? <Link href="/register" className="text-emerald-400 hover:underline">Create an account</Link></p>
    </form>
  );
}
