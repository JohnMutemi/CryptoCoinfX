import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { ForgotPasswordForm } from "@/app/forgot-password/forgot-password-form";

export const instant = false;

export default function ForgotPasswordPage() {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link href="/" className="mb-8 inline-flex"><BrandLogo /></Link>
        <h1 className="mb-2 text-2xl font-bold">Reset your password</h1>
        <p className="mb-6 text-sm text-[#8290a3]">Enter your account email. If it is registered, we’ll send a reset link.</p>
        <ForgotPasswordForm />
        <p className="mt-5 text-center text-sm text-[#8290a3]"><Link href="/login" className="text-emerald-400 hover:underline">Back to sign in</Link></p>
      </section>
    </main>
  );
}
