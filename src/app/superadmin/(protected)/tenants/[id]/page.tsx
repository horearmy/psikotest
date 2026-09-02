import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

export default async function TenantDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tenant = await prisma.tenant.findUnique({ where: { id } });
  if (!tenant) redirect("/superadmin");

  const [results, sessions, users] = await Promise.all([
    prisma.result.findMany({
      where: { session: { tenantId: id } },
      include: { session: { include: { user: true } }, assessmentVersion: { include: { assessment: true } }, dimensions: { include: { dimension: true } } },
      orderBy: { generatedAt: "desc" },
      take: 50,
    }),
    prisma.assessmentSession.findMany({ where: { tenantId: id }, include: { user: true, assessmentVersion: { include: { assessment: true } } }, orderBy: { startedAt: "desc" }, take: 50 }),
    prisma.user.findMany({ where: { tenantId: id }, orderBy: { createdAt: "desc" } }),
  ]);

  const avgScore = results.length ? (results.reduce((a, r) => a + (r.rawScore ?? 0), 0) / results.length).toFixed(1) : "-";

  return (
    <div className="space-y-6">
      <Link href="/superadmin" className="text-sm text-slate-500 hover:text-slate-900">← Kembali</Link>
      <h1 className="text-2xl font-bold">{tenant.name} <span className="text-sm font-normal text-slate-500">({tenant.slug} • {tenant.plan})</span></h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardHeader><CardTitle className="text-sm">Results</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{results.length}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-sm">Sessions</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{sessions.length}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-sm">Avg Score</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{avgScore}</CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Hasil per Tenant</CardTitle></CardHeader>
        <CardContent>
          {results.length === 0 ? <div className="text-sm text-slate-500">Belum ada hasil untuk tenant ini.</div> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-slate-500"><tr><th className="py-2">Waktu</th><th>Peserta</th><th>Assessment</th><th>Score</th><th>Klasifikasi</th><th>Aksi</th></tr></thead>
                <tbody>
                  {results.map((r) => (
                    <tr key={r.id} className="border-t">
                      <td className="py-2 text-xs">{new Date(r.generatedAt).toLocaleString("id-ID")}</td>
                      <td>{r.session.user.name} <span className="text-xs text-slate-500">({r.session.user.username})</span></td>
                      <td>{r.assessmentVersion.assessment.name}</td>
                      <td>{r.rawScore ?? "-"} {r.percentile ? `(${r.percentile}%)` : ""}</td>
                      <td>{r.classification ? <Badge>{r.classification}</Badge> : "-"}</td>
                      <td><Link href={`/results/${r.id}`} className="text-xs text-slate-900 underline">Detail</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card><CardHeader><CardTitle className="text-sm">Users ({users.length})</CardTitle></CardHeader><CardContent className="space-y-1 text-sm">{users.map((u) => <div key={u.id} className="flex justify-between border-b py-1"><span>{u.name} ({u.username})</span><Badge variant="secondary">{u.role}</Badge></div>)}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-sm">Recent Sessions</CardTitle></CardHeader><CardContent className="space-y-1 text-sm">{sessions.slice(0, 10).map((s) => <div key={s.id} className="flex justify-between border-b py-1"><span>{s.assessmentVersion.assessment.name} • {s.user.name}</span><Badge>{s.status} {s.progress}%</Badge></div>)}</CardContent></Card>
      </div>
    </div>
  );
}
