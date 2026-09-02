import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Building2, Users, FileText, Activity, DollarSign, Shield } from "lucide-react";

export default async function SuperadminPage() {

  const [tenantCount, userCount, assessmentCount, sessionCount, resultCount, tenants] = await Promise.all([
    prisma.tenant.count(),
    prisma.user.count(),
    prisma.assessment.count(),
    prisma.assessmentSession.count(),
    prisma.result.count(),
    prisma.tenant.findMany({
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { users: true, assessments: true, sessions: true } } },
    }),
  ]);

  const tenantsByPlan = await prisma.tenant.groupBy({ by: ["plan"], _count: { id: true } });
  const sessionsByStatus = await prisma.assessmentSession.groupBy({ by: ["status"], _count: { id: true } });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-slate-900 text-white"><Shield className="h-4 w-4" /></span>
        <div>
          <h1 className="text-2xl font-bold">Superadmin — Monitoring Pelanggan</h1>
          <p className="text-sm text-slate-500">Global view lintas tenant • login sebagai superadmin/superadmin123</p>
        </div>
      </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card><CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-sm"><Building2 className="h-4 w-4" /> Tenants</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{tenantCount}</CardContent></Card>
          <Card><CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-sm"><Users className="h-4 w-4" /> Users</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{userCount}</CardContent></Card>
          <Card><CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-sm"><FileText className="h-4 w-4" /> Assessments</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{assessmentCount}</CardContent></Card>
          <Card><CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-sm"><Activity className="h-4 w-4" /> Sessions / Results</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{sessionCount} / {resultCount}</CardContent></Card>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <Card><CardHeader><CardTitle className="text-sm">Tenants by Plan</CardTitle></CardHeader><CardContent className="space-y-1 text-sm">{tenantsByPlan.map((t) => <div key={t.plan} className="flex justify-between"><span>{t.plan}</span><Badge variant="secondary">{t._count.id}</Badge></div>)}</CardContent></Card>
          <Card><CardHeader><CardTitle className="text-sm">Sessions by Status</CardTitle></CardHeader><CardContent className="space-y-1 text-sm">{sessionsByStatus.map((s) => <div key={s.status} className="flex justify-between"><span>{s.status}</span><Badge>{s._count.id}</Badge></div>)}</CardContent></Card>
          <Card><CardHeader><CardTitle className="text-sm flex items-center gap-2"><DollarSign className="h-4 w-4" /> Revenue</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Order/Payment masih PENDING (provider MANUAL). Tambah integrasi payment untuk real revenue.</CardContent></Card>
        </div>

        <Card className="mt-6">
          <CardHeader><CardTitle>Pelanggan (Tenants)</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-slate-500"><tr><th className="py-2">Tenant</th><th>Plan</th><th>Active</th><th>Users</th><th>Assessments</th><th>Sessions</th><th>Aksi</th></tr></thead>
                <tbody>
                  {tenants.map((t) => (
                    <tr key={t.id} className="border-t">
                      <td className="py-2"><div className="font-medium">{t.name}</div><div className="text-xs text-slate-500">{t.slug}</div></td>
                      <td><Badge variant="secondary">{t.plan}</Badge></td>
                      <td>{t.active ? "Ya" : "Tidak"}</td>
                      <td>{t._count.users}</td>
                      <td>{t._count.assessments}</td>
                      <td>{t._count.sessions}</td>
                      <td><Button asChild size="sm" variant="outline"><Link href={`/superadmin/tenants/${t.id}`}>Lihat Hasil</Link></Button></td>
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
