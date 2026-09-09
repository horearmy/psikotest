import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart } from "@/components/charts/bar-chart";
import { BarChart3, PieChart, Users, Building2, TrendingUp, Activity } from "lucide-react";

export default async function AnalyticsPage() {
  const [tenantsByPlan, sessionsByStatus, assessmentsByStatus, usersByRole] = await Promise.all([
    prisma.tenant.groupBy({ by: ["plan"], _count: { id: true } }),
    prisma.assessmentSession.groupBy({ by: ["status"], _count: { id: true } }),
    prisma.assessment.groupBy({ by: ["status"], _count: { id: true } }),
    prisma.user.groupBy({ by: ["role"], _count: { id: true } }),
  ]);

  const totalTenants = tenantsByPlan.reduce((a, t) => a + t._count.id, 0);
  const totalSessions = sessionsByStatus.reduce((a, t) => a + t._count.id, 0);

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-slate-900 via-violet-900 to-indigo-900 p-6 text-white sm:p-8">
        <div className="absolute -right-10 -top-10 h-[300px] w-[300px] rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 h-[200px] w-[200px] rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-violet-700 shadow-lg">
            <BarChart3 className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Platform Intelligence</h1>
            <p className="text-sm text-violet-200">Distribusi & tren — superadmin executive view</p>
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">● {totalTenants} Tenant</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">{totalSessions} Sesi</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">Real-time</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-violet-100">
              <Building2 className="h-4 w-4" /> Tenants
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalTenants}</div>
            <div className="mt-1 text-xs text-violet-200">{tenantsByPlan.map((t) => `${t.plan} ${t._count.id}`).join(" • ")}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-blue-600 to-cyan-600 text-white shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-blue-100">
              <Activity className="h-4 w-4" /> Sessions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalSessions}</div>
            <div className="mt-1 flex items-center gap-1 text-xs text-blue-100"><TrendingUp className="h-3 w-3" /> {sessionsByStatus.length} status</div>
          </CardContent>
        </Card>
        <Card className="border-violet-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-violet-100 text-violet-600"><PieChart className="h-4 w-4" /></span>
              Assessments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{assessmentsByStatus.reduce((a, t) => a + t._count.id, 0)}</div>
            <div className="mt-1 text-xs text-slate-500">{assessmentsByStatus.map((a) => `${a.status} ${a._count.id}`).join(" • ")}</div>
          </CardContent>
        </Card>
        <Card className="border-emerald-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600"><Users className="h-4 w-4" /></span>
              Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{usersByRole.reduce((a, t) => a + t._count.id, 0)}</div>
            <div className="mt-1 text-xs text-slate-500">{usersByRole.map((u) => `${u.role} ${u._count.id}`).join(" • ")}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="rounded-2xl border-violet-100 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-violet-100 text-violet-600"><Activity className="h-3.5 w-3.5" /></span>
              Sessions by Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <BarChart data={sessionsByStatus.map((s) => ({ label: s.status, value: s._count.id, max: Math.max(...sessionsByStatus.map((x) => x._count.id)) }))} />
            <div className="mt-4 space-y-2">
              {sessionsByStatus.map((s) => (
                <div key={s.status} className="flex items-center justify-between rounded-xl border px-3 py-2 text-sm transition hover:bg-slate-50/50">
                  <span className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${s.status === "IN_PROGRESS" ? "bg-amber-500" : s.status === "SCORED" ? "bg-emerald-500" : s.status === "ABANDONED" ? "bg-slate-400" : "bg-violet-500"}`} />
                    {s.status}
                  </span>
                  <Badge variant="secondary" className="rounded-full font-mono">{s._count.id}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-violet-100 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-100 text-blue-600"><PieChart className="h-3.5 w-3.5" /></span>
              Assessments by Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {assessmentsByStatus.map((a) => {
                const total = assessmentsByStatus.reduce((s, x) => s + x._count.id, 0);
                const pct = total ? Math.round((a._count.id / total) * 100) : 0;
                return (
                  <div key={a.status} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium">{a.status}</span>
                      <span className="text-slate-500">{a._count.id} • {pct}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-2 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-violet-100 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600"><Users className="h-3.5 w-3.5" /></span>
              Users by Role
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {usersByRole.map((u) => (
              <div key={u.role} className="flex items-center justify-between rounded-xl border px-3 py-2 text-sm transition hover:bg-slate-50/50">
                <span className="font-medium">{u.role}</span>
                <Badge variant="secondary" className="rounded-full">{u._count.id}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-violet-100 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-100 text-amber-600"><Building2 className="h-3.5 w-3.5" /></span>
              Tenants by Plan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {tenantsByPlan.map((t) => {
              const total = tenantsByPlan.reduce((s, x) => s + x._count.id, 0);
              const pct = total ? Math.round((t._count.id / total) * 100) : 0;
              return (
                <div key={t.plan} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium">{t.plan}</span>
                    <span className="text-slate-500">{t._count.id} • {pct}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-2 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
            <div className="rounded-xl bg-violet-50 p-3 text-xs leading-relaxed text-violet-700">
              <span className="font-semibold">FREE</span> auto 45 soal (5/subtes) • <span className="font-semibold">PRO</span> 176/225 penuh • Enterprise custom
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
