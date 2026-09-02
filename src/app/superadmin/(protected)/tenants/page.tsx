import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function TenantsPage() {
  const tenants = await prisma.tenant.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { users: true, assessments: true, sessions: true } } },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Tenants</h1>
        <p className="text-sm text-slate-500">Daftar pelanggan • kelola plan & status aktif</p>
      </div>
      <Card>
        <CardHeader><CardTitle>Daftar Pelanggan</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-slate-500"><tr><th className="py-2">Tenant</th><th>Plan</th><th>Active</th><th>Users</th><th>Assessments</th><th>Sessions</th><th>Aksi</th></tr></thead>
              <tbody>
                {tenants.map((t) => (
                  <tr key={t.id} className="border-t">
                    <td className="py-2"><div className="font-medium">{t.name}</div><div className="text-xs text-slate-500">{t.slug}</div></td>
                    <td><Badge variant="secondary">{t.plan}</Badge></td>
                    <td>{t.active ? <Badge>Ya</Badge> : <Badge variant="secondary">Tidak</Badge>}</td>
                    <td>{t._count.users}</td>
                    <td>{t._count.assessments}</td>
                    <td>{t._count.sessions}</td>
                    <td><Button asChild size="sm" variant="outline"><Link href={`/superadmin/tenants/${t.id}`}>Detail</Link></Button></td>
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
