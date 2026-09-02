import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart } from "@/components/charts/bar-chart";

export default async function AnalyticsPage() {
  const [tenantsByPlan, sessionsByStatus, assessmentsByStatus, usersByRole] = await Promise.all([
    prisma.tenant.groupBy({ by: ["plan"], _count: { id: true } }),
    prisma.assessmentSession.groupBy({ by: ["status"], _count: { id: true } }),
    prisma.assessment.groupBy({ by: ["status"], _count: { id: true } }),
    prisma.user.groupBy({ by: ["role"], _count: { id: true } }),
  ]);

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Platform Intelligence</h1><p className="text-sm text-slate-500">Distribusi & tren — superadmin executive view</p></div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card><CardHeader><CardTitle className="text-sm">Sessions by Status</CardTitle></CardHeader><CardContent><BarChart data={sessionsByStatus.map((s) => ({ label: s.status, value: s._count.id, max: Math.max(...sessionsByStatus.map((x) => x._count.id)) }))} /></CardContent></Card>
        <Card><CardHeader><CardTitle className="text-sm">Assessments by Status</CardTitle></CardHeader><CardContent className="space-y-1 text-sm">{assessmentsByStatus.map((a) => <div key={a.status} className="flex justify-between"><span>{a.status}</span><Badge>{a._count.id}</Badge></div>)}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-sm">Users by Role</CardTitle></CardHeader><CardContent className="space-y-1 text-sm">{usersByRole.map((u) => <div key={u.role} className="flex justify-between"><span>{u.role}</span><Badge variant="secondary">{u._count.id}</Badge></div>)}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-sm">Tenants by Plan</CardTitle></CardHeader><CardContent className="space-y-1 text-sm">{tenantsByPlan.map((t) => <div key={t.plan} className="flex justify-between"><span>{t.plan}</span><Badge>{t._count.id}</Badge></div>)}</CardContent></Card>
      </div>
    </div>
  );
}
