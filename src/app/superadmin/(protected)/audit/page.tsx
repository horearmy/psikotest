import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function AuditPage() {
  const logs = await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 50, include: { tenant: true } });

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Audit Log</h1><p className="text-sm text-slate-500">50 aktivitas terbaru lintas tenant</p></div>
      <Card>
        <CardHeader><CardTitle>Aktivitas</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-slate-500"><tr><th className="py-2">Waktu</th><th>Action</th><th>Module</th><th>Tenant</th><th>User</th></tr></thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id} className="border-t">
                    <td className="py-2 text-xs">{new Date(l.createdAt).toLocaleString("id-ID")}</td>
                    <td><Badge variant="secondary">{l.action}</Badge></td>
                    <td>{l.module}</td>
                    <td className="text-xs">{l.tenant?.slug ?? l.tenantId ?? "-"}</td>
                    <td className="text-xs">{l.userId?.slice(0, 8) ?? "-"}</td>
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
