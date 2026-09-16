import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Building2, Users, Shield, TrendingUp, ArrowUpRight, Search } from "lucide-react";

export default async function TenantsPage({ searchParams }: { searchParams?: Promise<{ page?: string }> }) {
  const sp = searchParams ? await searchParams : {};
  const page = Math.max(1, parseInt(sp.page || "1", 10) || 1);
  const take = 25;
  const all = await prisma.tenant.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { users: true, assessments: true, sessions: true } } },
  });
  const tenants = all.slice((page - 1) * take, page * take);

  const total = all.length;
  const totalPages = Math.max(1, Math.ceil(total / take));
  const active = all.filter((t) => t.active).length;
  const pending = all.filter((t) => (t as unknown as { status?: string }).status === "PENDING").length;
  const byPlan = all.reduce<Record<string, number>>((acc, t) => {
    acc[t.plan] = (acc[t.plan] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-green-950 via-emerald-950 to-teal-950 p-6 text-white sm:p-8">
        <div className="absolute -right-10 -top-10 h-[300px] w-[300px] rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 h-[200px] w-[200px] rounded-full bg-green-500/20 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-green-700 shadow-lg">
              <Building2 className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Tenants — Pelanggan</h1>
              <p className="text-sm text-green-200">Kelola plan, status verifikasi, & impersonate • Enterprise</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">● {active} Aktif</span>
                {pending > 0 && <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 font-medium text-amber-900">{pending} Pending</span>}
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">{total} Tenant • {Object.entries(byPlan).map(([k, v]) => `${k} ${v}`).join(" • ")}</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button asChild size="sm" className="rounded-full bg-white text-green-700 hover:bg-green-50">
              <Link href="/superadmin/verifications">Verifikasi →</Link>
            </Button>
            <Button asChild size="sm" variant="outline" className="rounded-full border-white/20 bg-white/10 text-white hover:bg-white/20">
              <Link href="/superadmin">Dashboard</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* KPI */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center justify-between text-sm font-medium text-green-100">
              <span className="flex items-center gap-2"><Building2 className="h-4 w-4" /> Total Tenant</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{total}</div>
            <div className="mt-1 flex items-center gap-1 text-xs text-green-200"><TrendingUp className="h-3 w-3" /> {active} aktif • {pending} pending</div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/20">
              <div className="h-1.5 rounded-full bg-white" style={{ width: `${total ? Math.round((active / total) * 100) : 0}%` }} />
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-teal-600 to-cyan-600 text-white shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center justify-between text-sm font-medium text-teal-100">
              <span className="flex items-center gap-2"><Users className="h-4 w-4" /> Rata-rata User</span>
              <Shield className="h-3.5 w-3.5 opacity-60" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{total ? (all.reduce((a, t) => a + t._count.users, 0) / total).toFixed(1) : "0"}</div>
            <div className="mt-1 text-xs text-teal-100">User per tenant • Total {all.reduce((a, t) => a + t._count.users, 0)} user</div>
          </CardContent>
        </Card>
        <Card className="border-green-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-green-100 text-green-600"><Building2 className="h-4 w-4" /></span>
              Distribusi Paket
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(byPlan).map(([plan, count]) => (
                <span key={plan} className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">{plan} {count}</span>
              ))}
              {Object.keys(byPlan).length === 0 && <span className="text-xs text-slate-500">Belum ada tenant</span>}
            </div>
            <div className="mt-2 text-xs text-slate-500">FREE 45 soal • PRO 176 soal • Enterprise custom</div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-green-100 shadow-sm">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-slate-900 text-white"><Building2 className="h-4 w-4" /></span>
            Daftar Pelanggan
          </CardTitle>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600"><Search className="h-3 w-3" /> {total} tenant • hal {page}/{totalPages}</span>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2.5 font-medium">Tenant</th>
                  <th className="px-3 py-2.5 font-medium">Paket</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 font-medium">Aktif</th>
                  <th className="px-3 py-2.5 text-center font-medium">Users</th>
                  <th className="px-3 py-2.5 text-center font-medium">Sesi</th>
                  <th className="px-3 py-2.5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {tenants.map((t) => {
                  const s = (t as unknown as { status?: string }).status ?? (t.active ? "ACTIVE" : "SUSPENDED");
                  return (
                    <tr key={t.id} className="border-t transition hover:bg-slate-50/50">
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-xs font-bold text-white">{t.name.slice(0, 1).toUpperCase()}</span>
                          <div>
                            <div className="font-medium leading-none">{t.name}</div>
                            <div className="text-xs text-slate-500">{t.slug} • {t.billingEmail ?? "-"} • {new Date(t.createdAt).toLocaleDateString("id-ID")}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3"><Badge variant="secondary" className="rounded-full">{t.plan}</Badge></td>
                      <td className="px-3 py-3">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${s === "ACTIVE" ? "bg-emerald-50 text-emerald-700" : s === "PENDING" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600"}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${s === "ACTIVE" ? "bg-emerald-500" : s === "PENDING" ? "bg-amber-500" : "bg-slate-400"}`} />{s}
                        </span>
                      </td>
                      <td className="px-3 py-3">{t.active ? <span className="rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white">Ya</span> : <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">Tidak</span>}</td>
                      <td className="px-3 py-3 text-center font-mono text-sm">{t._count.users}</td>
                      <td className="px-3 py-3 text-center font-mono text-sm">{t._count.sessions}</td>
                      <td className="px-3 py-3 text-right">
                        <Button asChild size="sm" variant="outline" className="rounded-full">
                          <Link href={`/superadmin/tenants/${t.id}`}>Detail →</Link>
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex items-center justify-between text-sm">
            <span className="text-slate-500">Halaman {page} dari {totalPages} • {total} total</span>
            <div className="flex gap-2">
              {page > 1 && <Link href={`/superadmin/tenants?page=${page - 1}`} className="rounded-full border px-3 py-1 hover:bg-slate-50">← Sebelumnya</Link>}
              {page < totalPages && <Link href={`/superadmin/tenants?page=${page + 1}`} className="rounded-full border px-3 py-1 hover:bg-slate-50">Berikutnya →</Link>}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
