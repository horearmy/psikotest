import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Building2, Users, FileText, Activity, DollarSign, Shield, TrendingUp, ArrowUpRight, Clock, Award, BarChart3 } from "lucide-react";

export default async function SuperadminPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam || "1"));
  const limit = 20;
  const [tenantCount, userCount, assessmentCount, sessionCount, resultCount, tenantTotal, activeTenantCount, pendingTenantCount, tenants] = await Promise.all([
    prisma.tenant.count(),
    prisma.user.count(),
    prisma.assessment.count(),
    prisma.assessmentSession.count(),
    prisma.result.count(),
    prisma.tenant.count(),
    prisma.tenant.count({ where: { active: true } }),
    prisma.tenant.count({ where: { status: "PENDING" } }),
    prisma.tenant.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: { _count: { select: { users: true, assessments: true, sessions: true } } },
    }),
  ]);
  const totalPages = Math.max(1, Math.ceil(tenantTotal / limit));

  const tenantsByPlan = await prisma.tenant.groupBy({ by: ["plan"], _count: { id: true } });
  const sessionsByStatus = await prisma.assessmentSession.groupBy({ by: ["status"], _count: { id: true } });
  const recentTenants = tenants.slice(0, 5);
  const activeTenants = activeTenantCount;
  const pendingTenants = pendingTenantCount;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-green-950 via-emerald-950 to-teal-950 p-6 text-white sm:p-8">
        <div className="absolute -right-10 -top-10 h-[300px] w-[300px] rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 h-[200px] w-[200px] rounded-full bg-green-500/20 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-green-700 shadow-lg">
              <Shield className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Superadmin — Command Center</h1>
              <p className="text-sm text-green-200">Monitoring global lintas tenant • Enterprise • Real-time • Audit trail</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">● {activeTenants} Aktif</span>
                {pendingTenants > 0 && <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 font-medium text-amber-900">{pendingTenants} Menunggu Verifikasi</span>}
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">{tenantCount} Tenant • {userCount} User</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button asChild size="sm" className="rounded-full bg-white text-green-700 hover:bg-green-50">
              <Link href="/superadmin/verifications">Verifikasi {pendingTenants > 0 ? `(${pendingTenants})` : ""} →</Link>
            </Button>
            <Button asChild size="sm" variant="outline" className="rounded-full border-white/20 bg-white/10 text-white hover:bg-white/20">
              <Link href="/superadmin/tenants">Kelola Tenant</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* KPI */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center justify-between text-sm font-medium text-green-100">
              <span className="flex items-center gap-2"><Building2 className="h-4 w-4" /> Tenant</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{tenantCount}</div>
            <div className="mt-1 flex items-center gap-1 text-xs text-green-200">
              <TrendingUp className="h-3 w-3" /> {activeTenants} aktif • {pendingTenants} pending
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/20">
              <div className="h-1.5 rounded-full bg-white" style={{ width: `${tenantCount ? Math.round((activeTenants / tenantCount) * 100) : 0}%` }} />
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-0 bg-gradient-to-br from-teal-600 to-cyan-600 text-white shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center justify-between text-sm font-medium text-teal-100">
              <span className="flex items-center gap-2"><Users className="h-4 w-4" /> Pengguna</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{userCount}</div>
            <div className="mt-1 text-xs text-teal-100">Rata-rata {(userCount / Math.max(1, tenantCount)).toFixed(1)} / tenant</div>
            <div className="mt-3 flex gap-1">
              {tenants.slice(0, 4).map((t) => (
                <span key={t.id} className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-[10px] font-bold">
                  {t.name.slice(0, 1).toUpperCase()}
                </span>
              ))}
              {tenantCount > 4 && <span className="flex h-6 items-center text-xs text-teal-200">+{tenantCount - 4}</span>}
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-green-100 text-green-600">
                <FileText className="h-4 w-4" />
              </span>
              Asesmen
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{assessmentCount}</div>
            <div className="mt-1 text-xs text-slate-500">IST • Pauli • EPPS • CFIT</div>
            <div className="mt-3 flex gap-1">
              <span className="rounded-full bg-green-50 px-2 py-1 text-[11px] font-medium text-green-700">Pauli 60′</span>
              <span className="rounded-full bg-teal-50 px-2 py-1 text-[11px] font-medium text-teal-700">IST 71′</span>
              <span className="rounded-full bg-teal-50 px-2 py-1 text-[11px] font-medium text-teal-700">EPPS 225</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                <Activity className="h-4 w-4" />
              </span>
              Sesi / Hasil
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {sessionCount} <span className="text-lg font-normal text-slate-400">/</span> {resultCount}
            </div>
            <div className="mt-1 flex items-center gap-1 text-xs text-slate-500">
              <BarChart3 className="h-3 w-3" /> Konversi {sessionCount ? Math.round((resultCount / sessionCount) * 100) : 0}% • {sessionsByStatus.find((s) => s.status === "IN_PROGRESS")?._count.id ?? 0} berjalan
            </div>
            <div className="mt-3 grid grid-cols-3 gap-1 text-center text-[11px]">
              {sessionsByStatus.slice(0, 3).map((s) => (
                <span key={s.status} className="rounded-lg bg-slate-50 px-1 py-1">
                  <span className="block font-bold">{s._count.id}</span>
                  <span className="text-slate-500">{s.status.slice(0, 6)}</span>
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-green-100 text-green-600">
                <Building2 className="h-3.5 w-3.5" />
              </span>
              Tenant per Paket
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {tenantsByPlan.map((t) => {
                const pct = Math.round((t._count.id / tenantCount) * 100);
                return (
                  <div key={t.plan} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium">{t.plan}</span>
                      <span className="text-slate-500">
                        {t._count.id} • {pct}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-2 rounded-full bg-gradient-to-r from-emerald-600 to-teal-700" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 rounded-xl bg-green-50 p-3 text-xs leading-relaxed text-green-700">
              <span className="font-semibold">FREE</span> auto 45 soal (5/subtes) • <span className="font-semibold">PRO</span> 176/225 penuh • Enterprise custom
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-100 text-teal-600">
                <Clock className="h-3.5 w-3.5" />
              </span>
              Sesi per Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {sessionsByStatus.map((s) => (
                <div key={s.status} className="flex items-center justify-between rounded-xl border px-3 py-2 text-sm">
                  <span className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${s.status === "IN_PROGRESS" ? "bg-amber-500" : s.status === "SCORED" ? "bg-emerald-500" : s.status === "ABANDONED" ? "bg-slate-400" : "bg-green-500"}`} />
                    {s.status}
                  </span>
                  <Badge variant="secondary" className="font-mono">
                    {s._count.id}
                  </Badge>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
              <Award className="h-3 w-3" /> Total {sessionCount} sesi
            </div>
          </CardContent>
        </Card>

        <Card className="border-amber-100 bg-gradient-to-br from-amber-50 to-orange-50 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-500 text-white">
                <DollarSign className="h-4 w-4" />
              </span>
              Pendapatan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Rp —</div>
            <div className="text-xs text-slate-600">Order/Payment masih `PENDING` (provider `MANUAL`).</div>
            <div className="mt-3 rounded-xl bg-white p-3 text-xs leading-relaxed">
              <div className="font-medium">Aksi:</div>
              <div className="text-slate-600">Hubungkan `Resend` + `Midtrans/Xendit` webhook untuk real revenue. Lihat `src/app/api/v1/orders/route.ts:1`.</div>
              <Button asChild size="sm" variant="outline" className="mt-2 w-full rounded-full">
                <Link href="/superadmin/billing">Kelola Billing →</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tenants table — enterprise */}
      <Card className="shadow-sm">
        <CardHeader className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-slate-900 text-white">
              <Building2 className="h-4 w-4" />
            </span>
            Pelanggan Terkini — Halaman {page} / {totalPages}
          </CardTitle>
          <Button asChild size="sm" variant="outline" className="rounded-full">
            <Link href="/superadmin/tenants">Lihat Semua →</Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {recentTenants.map((t) => (
              <Link key={t.id} href={`/superadmin/tenants/${t.id}`} className="group rounded-2xl border p-4 transition hover:border-green-200 hover:bg-green-50/50 hover:shadow-sm">
                <div className="flex items-start justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-sm font-bold text-white">
                    {t.name.slice(0, 1).toUpperCase()}
                  </div>
                  <Badge className={t.active ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-600"}>{t.active ? "Aktif" : "Nonaktif"}</Badge>
                </div>
                <div className="mt-3 font-medium">{t.name}</div>
                <div className="text-xs text-slate-500">{t.slug} • {t.plan}</div>
                <div className="mt-3 flex gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-green-700">
                    <Users className="h-3 w-3" /> {t._count.users}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-1 text-teal-700">
                    <Activity className="h-3 w-3" /> {t._count.sessions}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2 py-1 text-slate-600">
                    <FileText className="h-3 w-3" /> {t._count.assessments}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-slate-500">
                <tr>
                  <th className="py-2 font-medium">Tenant</th>
                  <th className="font-medium">Paket</th>
                  <th className="font-medium">Status</th>
                  <th className="text-center font-medium">Pengguna</th>
                  <th className="text-center font-medium">Sesi</th>
                  <th className="text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {tenants.slice(0, 8).map((t) => (
                  <tr key={t.id} className="border-t transition hover:bg-slate-50/50">
                    <td className="py-3">
                      <div className="font-medium">{t.name}</div>
                      <div className="text-xs text-slate-500">{t.slug} • {new Date(t.createdAt).toLocaleDateString("id-ID")}</div>
                    </td>
                    <td>
                      <Badge variant="secondary" className="rounded-full">
                        {t.plan}
                      </Badge>
                    </td>
                    <td>
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${t.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                        <span className={`h-2 w-2 rounded-full ${t.active ? "bg-emerald-500" : "bg-slate-400"}`} />
                        {t.active ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="text-center font-mono text-sm">{t._count.users}</td>
                    <td className="text-center font-mono text-sm">{t._count.sessions}</td>
                    <td className="text-right">
                      <Button asChild size="sm" variant="outline" className="rounded-full">
                        <Link href={`/superadmin/tenants/${t.id}`}>Detail →</Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>Total {tenantTotal} tenant • Page {page}/{totalPages} • {limit} per halaman</span>
            <div className="flex gap-2">
              {page > 1 && <Link href={`/superadmin?page=${page - 1}`} className="rounded-full border px-3 py-1.5 hover:bg-slate-50">← Prev</Link>}
              {page < totalPages && <Link href={`/superadmin?page=${page + 1}`} className="rounded-full border bg-slate-900 px-3 py-1.5 text-white">Next →</Link>}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
