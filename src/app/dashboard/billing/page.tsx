import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function BillingPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const tenant = session.tenantId ? await prisma.tenant.findUnique({ where: { id: session.tenantId } }) : null;
  if (!tenant) redirect("/dashboard");
  const isFree = tenant.plan === "FREE";
  const limits = (tenant.limits as unknown as { maxUsers?: number; maxSessions?: number; retentionDays?: number } | null) ?? { maxUsers: 3, maxSessions: 20, retentionDays: 30 };
  const [userCount, sessionCount, resultCount, orders] = await Promise.all([
    prisma.user.count({ where: { tenantId: tenant.id } }),
    prisma.assessmentSession.count({ where: { tenantId: tenant.id } }),
    prisma.result.count({ where: { session: { tenantId: tenant.id } } }),
    prisma.order.findMany({ where: { userId: session.id }, orderBy: { createdAt: "desc" }, take: 5 }),
  ]);

  return (
    <div className="w-full space-y-6">
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-slate-900 via-violet-900 to-indigo-900 p-6 text-white sm:p-8">
        <div className="absolute -right-10 -top-10 h-[240px] w-[240px] rounded-full bg-white/10 blur-3xl" />
        <h1 className="text-2xl font-bold tracking-tight">Billing — {tenant.name}</h1>
        <p className="text-sm text-violet-200">Plan {tenant.plan} • {tenant.active ? "Aktif" : "Nonaktif"} • Kelola tagihan & upgrade — enterprise</p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-white px-2.5 py-1 font-medium text-violet-700">{tenant.plan}</span>
          <span className="rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">{userCount}/{limits.maxUsers ?? 3} anggota • {sessionCount}/{limits.maxSessions ?? 20} sesi</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className={isFree ? "border-amber-200 bg-amber-50/50" : "border-emerald-200 bg-emerald-50/50"}>
          <CardHeader><CardTitle className="text-sm">Paket Saat Ini</CardTitle></CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tenant.plan}</div>
            <div className="text-xs text-slate-500">{isFree ? "45 soal (5/subtes) • Laporan EPPS terkunci" : "176/225 penuh • Laporan lengkap"}</div>
            <div className="mt-2 text-xs">Retensi {limits.retentionDays ?? 30} hari • Max {limits.maxUsers ?? 3} anggota</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Pemakaian</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div>
              <div className="flex justify-between"><span>Anggota</span><span className="font-mono">{userCount}/{limits.maxUsers ?? 3}</span></div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-2 rounded-full bg-violet-600" style={{ width: `${Math.min(100, Math.round((userCount / (limits.maxUsers ?? 3)) * 100))}%` }} /></div>
            </div>
            <div>
              <div className="flex justify-between"><span>Sesi</span><span className="font-mono">{sessionCount}/{limits.maxSessions ?? 20}</span></div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-2 rounded-full bg-blue-600" style={{ width: `${Math.min(100, Math.round((sessionCount / (limits.maxSessions ?? 20)) * 100))}%` }} /></div>
            </div>
            <div className="flex justify-between border-t pt-2"><span>Hasil</span><span className="font-mono">{resultCount}</span></div>
          </CardContent>
        </Card>
        <Card className="border-violet-100">
          <CardHeader><CardTitle className="text-sm">Upgrade</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {isFree ? (
              <>
                <div className="rounded-xl bg-violet-50 p-3 text-xs leading-relaxed text-violet-700">FREE terbatas 45/20/3. Upgrade ke PRO untuk 176/225 penuh, laporan lengkap, unlimited anggota, dan retensi lebih lama.</div>
                <form action="/api/v1/billing/checkout" method="post">
                  <input type="hidden" name="plan" value="PRO" />
                  <Button type="submit" className="w-full rounded-full bg-violet-600 hover:bg-violet-700">Upgrade ke PRO — Rp 199k</Button>
                </form>
                <form action="/api/v1/billing/checkout" method="post">
                  <input type="hidden" name="plan" value="ENTERPRISE" />
                  <Button variant="outline" type="submit" className="w-full rounded-full">Hubungi Sales — ENTERPRISE</Button>
                </form>
              </>
            ) : (
              <div className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700">Anda sudah {tenant.plan} — akses penuh 176/225. Hubungi superadmin untuk ENTERPRISE custom.</div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-sm">Histori Order</CardTitle></CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <div className="py-6 text-center text-sm text-slate-500">Belum ada order — buat via Upgrade di atas (status MANUAL PENDING).</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-left text-slate-500"><tr><th className="px-2 py-1.5">Waktu</th><th className="px-2 py-1.5">Jumlah</th><th className="px-2 py-1.5">Status</th></tr></thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} className="border-t">
                      <td className="px-2 py-1.5">{new Date(o.createdAt).toLocaleString("id-ID")}</td>
                      <td className="px-2 py-1.5 font-mono">Rp {(o.amount / 100).toLocaleString("id-ID")}</td>
                      <td className="px-2 py-1.5"><span className={`rounded-full px-2 py-0.5 text-[11px] ${o.status === "PENDING" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>{o.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="mt-3 text-[11px] text-slate-500">Manual PENDING — superadmin akan verifikasi pembayaran di <code>/superadmin/billing</code>, lalu tenant di-upgrade.</div>
        </CardContent>
      </Card>

      <div className="flex gap-2">
        <Button asChild variant="outline"><Link href="/dashboard">← Dasbor</Link></Button>
        <Button asChild><Link href="/pricing">Lihat Paket</Link></Button>
      </div>
    </div>
  );
}
