import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import { BrandLogo } from "@/components/brand-logo";
import { LoginForm } from "@/app/login/login-form";

export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ registered?: string; verified?: string; reset?: string; passwordChanged?: string }>;
}) {
  await connection();
  const session = await auth();
  if (session?.user.status === "ACTIVE") redirect(session.user.role === "SUPER_ADMIN" ? "/admin" : "/dashboard");
  const { registered, verified, reset, passwordChanged } = await searchParams;

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link href="/" className="mb-8 inline-flex"><BrandLogo /></Link>
        <h1 className="mb-2 text-2xl font-bold">Welcome back</h1>
        <p className="mb-6 text-sm text-[#8290a3]">Sign in to your CryptoCoinFX account.</p>
        {registered && <p role="status" className="mb-4 rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">Account created. Sign in to continue.</p>}
        {verified && <p role="status" className="mb-4 rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">Email verified. You can now sign in.</p>}
        {reset && <p role="status" className="mb-4 rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">Password reset. Sign in with your new password.</p>}
        {passwordChanged && <p role="status" className="mb-4 rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">Password changed. Sign in again; other sessions have been revoked.</p>}
        <LoginForm />
      </section>
    </main>
  );
}
