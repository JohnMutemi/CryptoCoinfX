"use client";

import { useActionState } from "react";
import { changePasswordAction, updateProfileAction, type AuthFormState } from "@/lib/auth-actions";

const initialState: AuthFormState = {};

export function ProfileForm({ name }: { name: string }) {
  const [state, action, pending] = useActionState(updateProfileAction, initialState);
  return (
    <form action={action} className="space-y-4">
      <label className="block text-sm text-[#aab5c5]">Display name<input required name="name" defaultValue={name} minLength={2} maxLength={80} className="auth-input" /></label>
      {state.error && <p role="alert" className="text-sm text-red-400">{state.error}</p>}
      {state.success && <p role="status" className="text-sm text-emerald-300">{state.success}</p>}
      <button disabled={pending} className="auth-submit">{pending ? "Saving..." : "Save profile"}</button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePasswordAction, initialState);
  return (
    <form action={action} className="space-y-4">
      <label className="block text-sm text-[#aab5c5]">Current password<input required name="currentPassword" type="password" autoComplete="current-password" className="auth-input" /></label>
      <label className="block text-sm text-[#aab5c5]">New password<input required name="newPassword" type="password" autoComplete="new-password" minLength={12} maxLength={128} className="auth-input" /></label>
      <label className="block text-sm text-[#aab5c5]">Confirm new password<input required name="confirmPassword" type="password" autoComplete="new-password" minLength={12} maxLength={128} className="auth-input" /></label>
      {state.error && <p role="alert" className="text-sm text-red-400">{state.error}</p>}
      {state.success && <p role="status" className="text-sm text-emerald-300">{state.success}</p>}
      <button disabled={pending} className="auth-submit">{pending ? "Changing..." : "Change password"}</button>
    </form>
  );
}
