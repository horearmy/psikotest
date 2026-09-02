import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function SessionsPage() {
  const sessions = await prisma.assessmentSession.findMany({ orderBy: { startedAt: "desc" }, take: 50, include: { user: true, assessmentVersion: { include: { assessment: true } }, tenant: true } });

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Sessions</h1><p className="text-sm text-slate-500">50 sesi terbaru lintas tenant</p></div>
      <Card>
        <CardHeader><CardTitle>Sessions</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-slate-500"><tr><th className="py-2">Waktu</th><th>Tenant</th><th>Peserta</th><th>Assessment</th><th>Status</th><th>Progress</th></tr></thead>
              <tbody>
                {sessions.map((s) => (
                  <tr key={s.id} className="border-t">
                    <td className="py-2 text-xs">{new Date(s.startedAt).toLocaleString("id-ID")}</td>
                    <td className="text-xs">{s.tenant?.slug ?? "-"}</td>
                    <td>{s.user.name}</td>
                    <td>{s.assessmentVersion.assessment.name}</td>
                    <td><Badge>{s.status}</Badge></td>
                    <td>{s.progress}%</td>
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
