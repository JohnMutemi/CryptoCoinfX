"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { updateUserAccount } from "@/app/admin/actions";

export type AdminUser = {
  id: string;
  name: string | null;
  email: string;
  role: string;
  status: string;
  emailVerified: string | null;
  createdAt: string;
  tradeCount: number;
};

export function UserManagement({ users, totalUsers }: { users: AdminUser[]; totalUsers: number }) {
  const [query, setQuery] = useState("");
  const filteredUsers = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return users;
    return users.filter((user) =>
      [user.name, user.email, user.role, user.status].some((value) => value?.toLowerCase().includes(term)),
    );
  }, [query, users]);

  return (
    <section className="admin-panel">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold">User accounts</h2>
          <p className="mt-1 text-xs text-[#8290a3]">Showing {users.length} of {totalUsers} accounts · balances cannot be edited here</p>
        </div>
        <label className="relative block sm:w-72">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8290a3]" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search users" className="admin-search" />
        </label>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-[#263246] text-[10px] uppercase tracking-wider text-[#8290a3]">
            <tr><th className="px-3 py-3">User</th><th className="px-3 py-3">Role</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Email</th><th className="px-3 py-3">Joined</th><th className="px-3 py-3">Trades</th><th className="px-3 py-3">Actions</th></tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.id} className="border-b border-[#202b3d] last:border-0">
                <td className="px-3 py-3"><div className="font-semibold">{user.name || "Unnamed user"}</div><div className="mt-1 text-xs text-[#8290a3]">{user.email}</div></td>
                <td className="px-3 py-3"><span className="rounded-full border border-[#263246] px-2 py-1 text-[10px]">{user.role.replace("_", " ")}</span></td>
                <td className="px-3 py-3"><span className={user.status === "ACTIVE" ? "text-xs text-emerald-400" : "text-xs text-red-400"}>{user.status}</span></td>
                <td className="px-3 py-3 text-xs">{user.emailVerified ? <span className="text-emerald-400">Verified</span> : <span className="text-amber-400">Unverified</span>}</td>
                <td className="px-3 py-3 text-xs text-[#aab5c5]">{user.createdAt.slice(0, 10)}</td>
                <td className="px-3 py-3 text-xs">{user.tradeCount}</td>
                <td className="px-3 py-3">
                  {user.role === "SUPER_ADMIN" ? <span className="text-[10px] text-[#8290a3]">Protected</span> : <div className="flex flex-wrap gap-2">
                    <form action={updateUserAccount}>
                      <input type="hidden" name="userId" value={user.id} />
                      <input type="hidden" name="status" value={user.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE"} />
                      <button className="admin-action">{user.status === "ACTIVE" ? "Suspend" : "Restore"}</button>
                    </form>
                    <form action={updateUserAccount}>
                      <input type="hidden" name="userId" value={user.id} />
                      <input type="hidden" name="verify" value={user.emailVerified ? "false" : "true"} />
                      <button className="admin-action">{user.emailVerified ? "Unverify" : "Verify"}</button>
                    </form>
                  </div>}
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 && <tr><td colSpan={7} className="px-3 py-10 text-center text-sm text-[#8290a3]">No accounts match your search.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
