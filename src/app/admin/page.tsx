import { LogOut, ShieldCheck, Users, Activity, LifeBuoy, WalletCards } from "lucide-react";
import { connection } from "next/server";
import { signOut } from "@/auth";
import { BrandLogo } from "@/components/brand-logo";
import { requireSuperAdmin } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { UserManagement } from "@/app/admin/user-management";

export const instant = false;

export default async function AdminPage() {
  await connection();
  const actor = await requireSuperAdmin();

  const [totalUsers, activeUsers, totalTrades, volume, pendingSupport, users, recentAudit] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { status: "ACTIVE" } }),
    prisma.trade.count(),
    prisma.trade.aggregate({ _sum: { amount: true } }),
    prisma.supportTicket.count({ where: { status: { in: ["OPEN", "IN_PROGRESS"] } } }),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        emailVerified: true,
        createdAt: true,
        _count: { select: { trades: true } },
      },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: {
        actor: { select: { email: true } },
        target: { select: { email: true } },
      },
    }),
  ]);

  const userRows = users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    emailVerified: user.emailVerified?.toISOString() ?? null,
    createdAt: user.createdAt.toISOString(),
    tradeCount: user._count.trades,
  }));

  const metrics = [
    { label: "Total accounts", value: totalUsers.toLocaleString(), detail: `${activeUsers.toLocaleString()} active`, Icon: Users, tone: "text-sky-400" },
    { label: "Demo trades", value: totalTrades.toLocaleString(), detail: "Recorded platform activity", Icon: Activity, tone: "text-emerald-400" },
    { label: "Demo volume", value: `KSh ${volume._sum.amount?.toFixed(2) ?? "0.00"}`, detail: "Simulated trades only", Icon: WalletCards, tone: "text-violet-400" },
    { label: "Open support", value: pendingSupport.toLocaleString(), detail: "Open or in progress", Icon: LifeBuoy, tone: "text-amber-400" },
  ];

  return (
    <main className="min-h-screen bg-[#080d18] text-[#f5f7fa]">
      <header className="border-b border-[#202b3d] bg-[#0d1422] px-4 py-4 md:px-8">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4">
          <div className="flex items-center gap-5"><BrandLogo /><div className="hidden h-8 w-px bg-[#263246] sm:block" /><div className="hidden sm:block"><div className="text-xs font-bold">Platform oversight</div><div className="mt-1 text-[10px] text-[#8290a3]">SUPER ADMIN</div></div></div>
          <div className="flex items-center gap-3"><div className="hidden text-right sm:block"><div className="text-xs font-semibold">{actor.name || actor.email}</div><div className="text-[10px] text-[#8290a3]">{actor.email}</div></div><form action={async () => { "use server"; await signOut({ redirectTo: "/" }); }}><button className="flex h-9 items-center gap-2 rounded-md border border-[#27344a] px-3 text-xs text-[#aab5c5] hover:text-white"><LogOut size={14}/>Sign out</button></form></div>
        </div>
      </header>

      <div className="mx-auto max-w-[1500px] px-4 py-8 md:px-8">
        <div className="mb-7 flex items-start gap-3"><div className="grid size-10 place-items-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-400"><ShieldCheck size={20}/></div><div><h1 className="text-2xl font-bold">Super admin dashboard</h1><p className="mt-1 text-sm text-[#8290a3]">Monitor platform activity and manage user account access.</p></div></div>
        <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map(({ label, value, detail, Icon, tone }) => <article key={label} className="admin-panel"><div className="flex items-center justify-between"><span className="text-xs text-[#8290a3]">{label}</span><Icon size={17} className={tone}/></div><div className="mt-3 break-words text-2xl font-bold">{value}</div><div className="mt-1 text-[11px] text-[#8290a3]">{detail}</div></article>)}
        </div>
        <div className="mb-5 flex items-center justify-between"><h2 className="text-lg font-bold">Account management</h2><span className="rounded-full border border-emerald-500/25 px-3 py-1 text-[10px] text-emerald-400">RBAC enforced</span></div>
        <UserManagement users={userRows} totalUsers={totalUsers} />
        <section className="admin-panel mt-6">
          <h2 className="mb-4 text-lg font-bold">Recent account audit events</h2>
          {recentAudit.length === 0 ? <p className="text-sm text-[#8290a3]">No administrative account changes recorded.</p> : <div className="divide-y divide-[#263246]">{recentAudit.map((event) => <div key={event.id} className="flex flex-col gap-1 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"><span><strong>{event.action.replaceAll("_", " ")}</strong><span className="mx-2 text-[#8290a3]">by {event.actor.email}</span>{event.target && <span className="text-[#8290a3]">for {event.target.email}</span>}</span><time className="text-[#8290a3]">{event.createdAt.toISOString().slice(0, 16).replace("T", " ")}</time></div>)}</div>}
        </section>
        <p className="mt-5 text-xs text-[#8290a3]">Account status changes and email verification changes are recorded in the audit log. Balances and financial records cannot be edited in this dashboard.</p>
      </div>
    </main>
  );
}
