"use client";

import { resetPasswordAction } from "@/lib/auth-actions";

export function ResetPasswordForm({ email, token }: { email: string; token: string }) {
  return (
    <form action={resetPasswordAction} className="space-y-4">
      <input type="hidden" name="email" value={email} />
      <input type="hidden" name="token" value={token} />
      <label className="block text-sm text-[#aab5c5]">New password<input required name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} className="auth-input" /></label>
      <label className="block text-sm text-[#aab5c5]">Confirm new password<input required name="confirmPassword" type="password" autoComplete="new-password" minLength={12} maxLength={128} className="auth-input" /></label>
      <p className="text-xs text-[#8290a3]">Use at least 12 characters with uppercase, lowercase, a number, and a symbol.</p>
      <button className="auth-submit">Update password</button>
    </form>
  );
}
