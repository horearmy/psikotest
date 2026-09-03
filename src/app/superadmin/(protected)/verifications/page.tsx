import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function VerificationsPage() {
  const pending = await prisma.user.findMany({
    where: { role: "PARTICIPANT" },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { tenant: true },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Verifikasi Pendaftar Baru</h1>
        <p className="text-sm text-slate-500">50 pendaftar terbaru • verifikasi manual oleh superadmin sebelum akses penuh</p>
      </div>
      <Card>
        <CardHeader><CardTitle>Pendaftar Baru</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-slate-500"><tr><th className="py-2">Waktu Daftar</th><th>Nama</th><th>Username</th><th>Email</th><th>Tenant</th><th>Status</th></tr></thead>
              <tbody>
                {pending.map((u) => (
                  <tr key={u.id} className="border-t">
                    <td className="py-2 text-xs">{new Date(u.createdAt).toLocaleString("id-ID")}</td>
                    <td className="font-medium">{u.name}</td>
                    <td className="text-xs">{u.username}</td>
                    <td className="text-xs">{u.email ?? "-"}</td>
                    <td className="text-xs">{u.tenant?.slug ?? "-"}</td>
                    <td><Badge variant="secondary">Menunggu Verifikasi</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 text-xs text-slate-500">Fitur verifikasi: superadmin dapat menghubungi pendaftar, cek tenant, dan ubah role jika perlu via database. Workflow approval formal dapat ditambah (APPROVE/REJECT) sesuai kebutuhan.</div>
        </CardContent>
      </Card>
    </div>
  );
}
