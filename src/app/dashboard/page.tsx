import { TradingDashboard } from "@/components/dashboard/trading-dashboard";
import { requireUser } from "@/lib/authorization";
import { redirect } from "next/navigation";
import { connection } from "next/server";

export const instant = false;

export default async function DashboardPage() {
  await connection();
  const user = await requireUser();
  if (user.role === "SUPER_ADMIN") redirect("/admin");
  return <TradingDashboard user={{ name: user.name ?? null, email: user.email ?? "" }} />;
}
