import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { BrandLogo } from "@/components/brand-logo";
import { PasswordForm, ProfileForm } from "@/app/account/account-forms";
import { requireUser } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { signOutAction } from "@/lib/session-actions";

export const instant = false;

export default async function AccountPage() {
  await connection();
  const sessionUser = await requireUser();
  const user = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: { name: true, email: true, emailVerified: true, createdAt: true },
  });
  if (!user) redirect("/login");

  return (
    <main className="min-h-screen bg-[#080d18] px-4 py-8 text-[#f5f7fa]">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8 flex items-center justify-between"><Link href="/dashboard"><BrandLogo /></Link><form action={signOutAction}><button className="admin-action">Sign out</button></form></header>
        <h1 className="text-2xl font-bold">Account settings</h1>
        <p className="mt-1 text-sm text-[#8290a3]">Manage your profile and account security.</p>
        <section className="admin-panel mt-6"><h2 className="mb-5 text-lg font-bold">Profile</h2><p className="mb-4 text-sm text-[#aab5c5]">Email: {user.email} · {user.emailVerified ? "Verified" : "Unverified"} · Member since {user.createdAt.toISOString().slice(0, 10)}</p><ProfileForm name={user.name ?? ""} /></section>
        <section className="admin-panel mt-5"><h2 className="mb-5 text-lg font-bold">Change password</h2><PasswordForm /></section>
      </div>
    </main>
  );
}
