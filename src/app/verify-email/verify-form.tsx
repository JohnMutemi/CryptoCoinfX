"use client";

import { verifyEmailAction } from "@/lib/auth-actions";

export function VerifyEmailForm({ email, token }: { email: string; token: string }) {
  return (
    <form action={verifyEmailAction}>
      <input type="hidden" name="email" value={email} />
      <input type="hidden" name="token" value={token} />
      <button className="auth-submit">Verify email address</button>
    </form>
  );
}
