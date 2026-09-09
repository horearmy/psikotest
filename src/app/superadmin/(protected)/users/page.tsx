import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Shield, Crown, UserCircle } from "lucide-react";

export default async function UsersPage() {
  const users = await prisma.user.findMany({ orderBy: { createdAt: "desc" }, take: 50, include: { tenant: true } });
  const total = users.length;
  const superAdmins = users.filter((u) => u.role === "SUPER_ADMIN").length;
  const admins = users.filter((u) => u.role === "ADMIN").length;

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-slate-900 via-violet-900 to-indigo-900 p-6 text-white sm:p-8">
        <div className="absolute -right-10 -top-10 h-[300px] w-[300px] rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 h-[200px] w-[200px] rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-violet-700 shadow-lg">
            <Users className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Users</h1>
            <p className="text-sm text-violet-200">50 user terbaru lintas tenant • Monitoring global</p>
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">● {total} user</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">{superAdmins} Super Admin • {admins} Admin</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-violet-100">
              <Users className="h-4 w-4" /> Total User (50 terbaru)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{total}</div>
            <div className="mt-1 text-xs text-violet-200">Lintas semua tenant</div>
          </CardContent>
        </Card>
        <Card className="border-violet-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-100 text-amber-600"><Crown className="h-4 w-4" /></span>
              Super Admin
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{superAdmins}</div>
            <div className="mt-1 text-xs text-slate-500">Akses global superadmin</div>
          </CardContent>
        </Card>
        <Card className="border-blue-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-blue-100 text-blue-600"><Shield className="h-4 w-4" /></span>
              Admin / Member
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{total - superAdmins}</div>
            <div className="mt-1 text-xs text-slate-500">{admins} admin • {total - superAdmins - admins} lainnya</div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-violet-100 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-slate-900 text-white"><UserCircle className="h-4 w-4" /></span>
            Daftar User
          </CardTitle>
          <Badge variant="secondary" className="rounded-full">{total} user</Badge>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2.5 font-medium">User</th>
                  <th className="px-3 py-2.5 font-medium">Username</th>
                  <th className="px-3 py-2.5 font-medium">Role</th>
                  <th className="px-3 py-2.5 font-medium">Tenant</th>
                  <th className="px-3 py-2.5 font-medium">Dibuat</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-t transition hover:bg-slate-50/50">
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 text-xs font-bold text-white">{u.name.slice(0, 1).toUpperCase()}</span>
                        <span className="font-medium">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 font-mono text-xs text-slate-600">{u.username}</td>
                    <td className="px-3 py-3"><Badge variant={u.role === "SUPER_ADMIN" ? "default" : "secondary"} className={`rounded-full ${u.role === "SUPER_ADMIN" ? "bg-violet-600 text-white" : ""}`}>{u.role}</Badge></td>
                    <td className="px-3 py-3"><span className="rounded-full bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">{u.tenant?.slug ?? "-"}</span></td>
                    <td className="px-3 py-3 text-xs text-slate-500">{new Date(u.createdAt).toLocaleDateString("id-ID")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
