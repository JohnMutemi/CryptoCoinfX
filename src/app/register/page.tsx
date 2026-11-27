import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import { BrandLogo } from "@/components/brand-logo";
import { RegisterForm } from "@/app/register/register-form";

export const instant = false;

export default async function RegisterPage() {
  await connection();
  const session = await auth();
  if (session?.user) redirect(session.user.role === "SUPER_ADMIN" ? "/admin" : "/dashboard");

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link href="/" className="mb-8 inline-flex"><BrandLogo /></Link>
        <h1 className="mb-2 text-2xl font-bold">Create your account</h1>
        <p className="mb-6 text-sm text-[#8290a3]">Start with a secure account. Trading is simulated only.</p>
        <RegisterForm />
      </section>
    </main>
  );
}
