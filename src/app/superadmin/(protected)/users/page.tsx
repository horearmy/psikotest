import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Shield, Crown, UserCircle } from "lucide-react";

export default async function UsersPage({ searchParams }: { searchParams?: Promise<{ page?: string }> }) {
  const sp = searchParams ? await searchParams : {};
  const page = Math.max(1, parseInt(sp.page || "1", 10) || 1);
  const take = 50;
  const skip = (page - 1) * take;
  const [users, total, superAdminsTotal, adminsTotal] = await Promise.all([
    prisma.user.findMany({ orderBy: { createdAt: "desc" }, take, skip, include: { tenant: true } }),
    prisma.user.count(),
    prisma.user.count({ where: { role: "SUPER_ADMIN" } }),
    prisma.user.count({ where: { role: "ADMIN" } }),
  ]);
  const superAdmins = superAdminsTotal;
  const admins = adminsTotal;
  const totalPages = Math.max(1, Math.ceil(total / take));

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-green-950 via-emerald-950 to-teal-950 p-6 text-white sm:p-8">
        <div className="absolute -right-10 -top-10 h-[300px] w-[300px] rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 h-[200px] w-[200px] rounded-full bg-green-500/20 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-green-700 shadow-lg">
            <Users className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Users</h1>
            <p className="text-sm text-green-200">{total} user total • Halaman {page}/{totalPages} • Monitoring global</p>
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">● {total} user</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">{superAdmins} Super Admin • {admins} Admin</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-green-100">
              <Users className="h-4 w-4" /> Total User (50 terbaru)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{total}</div>
            <div className="mt-1 text-xs text-green-200">Lintas semua tenant</div>
          </CardContent>
        </Card>
        <Card className="border-green-100 shadow-sm">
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
        <Card className="border-teal-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-teal-100 text-teal-600"><Shield className="h-4 w-4" /></span>
              Admin / Member
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{total - superAdmins}</div>
            <div className="mt-1 text-xs text-slate-500">{admins} admin • {total - superAdmins - admins} lainnya</div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-green-100 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-slate-900 text-white"><UserCircle className="h-4 w-4" /></span>
            Daftar User
          </CardTitle>
          <Badge variant="secondary" className="rounded-full">{total} user • hal {page}/{totalPages}</Badge>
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
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-600 to-teal-700 text-xs font-bold text-white">{u.name.slice(0, 1).toUpperCase()}</span>
                        <span className="font-medium">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 font-mono text-xs text-slate-600">{u.username}</td>
                    <td className="px-3 py-3"><Badge variant={u.role === "SUPER_ADMIN" ? "default" : "secondary"} className={`rounded-full ${u.role === "SUPER_ADMIN" ? "bg-green-600 text-white" : ""}`}>{u.role}</Badge></td>
                    <td className="px-3 py-3"><span className="rounded-full bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">{u.tenant?.slug ?? "-"}</span></td>
                    <td className="px-3 py-3 text-xs text-slate-500">{new Date(u.createdAt).toLocaleDateString("id-ID")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between text-xs">
              <span className="text-slate-500">Halaman {page} dari {totalPages} • {total} total</span>
              <div className="flex gap-2">
                {page > 1 && <Link href={`/superadmin/users?page=${page - 1}`} className="rounded-full border px-3 py-1 hover:bg-slate-50">← Sebelumnya</Link>}
                {page < totalPages && <Link href={`/superadmin/users?page=${page + 1}`} className="rounded-full border px-3 py-1 hover:bg-slate-50">Berikutnya →</Link>}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
