import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { VerifyEmailForm } from "@/app/verify-email/verify-form";
import { ResendVerificationForm } from "@/app/verify-email/resend-verification-form";

export const instant = false;

export default async function VerifyEmailPage({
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
        <h1 className="mb-2 text-2xl font-bold">Verify your email</h1>
        <p className="mb-6 text-sm text-[#8290a3]">Confirm your email address to activate sign-in.</p>
        {result === "invalid" && <p role="alert" className="mb-4 text-sm text-red-400">This verification link is invalid or expired. Request a new one from the sign-in page.</p>}
        {validLink ? <VerifyEmailForm email={email!} token={token!} /> : <ResendVerificationForm />}
        <p className="mt-5 text-center text-sm text-[#8290a3]"><Link href="/login" className="text-emerald-400 hover:underline">Back to sign in</Link></p>
      </section>
    </main>
  );
}
