import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { ResetPasswordForm } from "@/app/reset-password/reset-password-form";

export const instant = false;

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; token?: string; result?: string }>;
}) {
  const { email, token, result } = await searchParams;
  const validLink = Boolean(email && token && email.length <= 254 && token.length <= 128);

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link href="/" className="mb-8 inline-flex"><BrandLogo /></Link>
        <h1 className="mb-2 text-2xl font-bold">Choose a new password</h1>
        <p className="mb-6 text-sm text-[#8290a3]">Reset links expire after one hour and can only be used once.</p>
        {result && <p role="alert" className="mb-4 text-sm text-red-400">{result === "mismatch" ? "The passwords did not match." : result === "try-again" ? "Too many reset attempts. Wait before trying again." : "This reset link is invalid, expired, or has already been used."}</p>}
        {validLink ? <ResetPasswordForm email={email!} token={token!} /> : <p className="text-sm text-red-400">A valid reset link is required. <Link href="/forgot-password" className="underline">Request another</Link>.</p>}
      </section>
    </main>
  );
}
