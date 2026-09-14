import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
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
    prisma.order.findMany({ where: { tenantId: tenant.id }, orderBy: { createdAt: "desc" }, take: 5 }),
  ]);
  const pendingOrder = orders.find((o) => o.status === "PENDING");

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title={`Billing — ${tenant.name}`}
        subtitle={`Plan ${tenant.plan} • ${tenant.active ? "Aktif" : "Nonaktif"} • Kelola tagihan & upgrade`}
        meta={
          <>
            <span className="rounded-full border border-green-200 bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">{tenant.plan}</span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">{userCount}/{limits.maxUsers ?? 3} anggota • {sessionCount}/{limits.maxSessions ?? 20} sesi</span>
          </>
        }
        actions={<Button asChild size="sm" variant="outline" className="rounded-full"><Link href="/dashboard">← Dashboard</Link></Button>}
      />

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
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-2 rounded-full bg-green-600" style={{ width: `${Math.min(100, Math.round((userCount / (limits.maxUsers ?? 3)) * 100))}%` }} /></div>
            </div>
            <div>
              <div className="flex justify-between"><span>Sesi</span><span className="font-mono">{sessionCount}/{limits.maxSessions ?? 20}</span></div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-2 rounded-full bg-teal-600" style={{ width: `${Math.min(100, Math.round((sessionCount / (limits.maxSessions ?? 20)) * 100))}%` }} /></div>
            </div>
            <div className="flex justify-between border-t pt-2"><span>Hasil</span><span className="font-mono">{resultCount}</span></div>
          </CardContent>
        </Card>
        <Card className="border-slate-200/80">
          <CardHeader><CardTitle className="text-sm">Upgrade</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {pendingOrder ? (
              <div className="rounded-xl border-2 border-amber-300 bg-amber-50 p-3">
                <div className="text-xs font-bold text-amber-900">⏳ Menunggu verifikasi</div>
                <div className="mt-1 text-xs leading-relaxed text-amber-800">
                  Order <code className="rounded bg-white px-1 py-0.5 font-mono">{pendingOrder.id.slice(0, 8)}…</code> paket <b>{pendingOrder.plan ?? "PRO"}</b> Rp {(pendingOrder.amount / 100).toLocaleString("id-ID")} status <b>PENDING</b> sejak {new Date(pendingOrder.createdAt).toLocaleString("id-ID")}.
                  <br />Tidak bisa buat order baru — superadmin sedang memverifikasi. Cek di bawah atau hubungi superadmin.
                </div>
                <Button asChild size="sm" className="mt-2 w-full rounded-full bg-amber-600 hover:bg-amber-700"><Link href="/dashboard/billing/checkout">Lihat Status →</Link></Button>
              </div>
            ) : isFree ? (
              <>
                <div className="rounded-xl bg-green-50 p-3 text-xs leading-relaxed text-green-700">FREE terbatas 45/20/3. Upgrade ke PRO untuk 176/225 penuh, laporan lengkap, unlimited anggota, dan retensi lebih lama.</div>
                <Button asChild className="w-full rounded-full bg-green-600 hover:bg-green-700"><Link href="/dashboard/billing/checkout?plan=PRO">Upgrade ke PRO — Rp 199k →</Link></Button>
                <Button asChild variant="outline" className="w-full rounded-full"><Link href="/dashboard/billing/checkout?plan=ENTERPRISE">Hubungi Sales — ENTERPRISE →</Link></Button>
              </>
            ) : (
              <div className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700">Anda sudah {tenant.plan} — akses penuh 176/225. {tenant.plan === "PRO" ? <Link href="/dashboard/billing/checkout?plan=ENTERPRISE" className="underline">Upgrade ke ENTERPRISE →</Link> : "Hubungi superadmin untuk custom."}</div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200/80">
        <CardHeader><CardTitle className="text-sm">Histori Order</CardTitle></CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <div className="py-6 text-center text-sm text-slate-500">Belum ada order — buat via Upgrade di atas (status MANUAL PENDING).</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-left text-slate-500"><tr><th className="px-2 py-1.5">Waktu</th><th className="px-2 py-1.5">Paket</th><th className="px-2 py-1.5">Jumlah</th><th className="px-2 py-1.5">Status</th></tr></thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} className="border-t">
                      <td className="px-2 py-1.5">{new Date(o.createdAt).toLocaleString("id-ID")}<div className="font-mono text-[10px] text-slate-400">{o.id.slice(0, 8)}…</div></td>
                      <td className="px-2 py-1.5"><span className="rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-medium text-green-700">{o.plan ?? "PRO"}</span></td>
                      <td className="px-2 py-1.5 font-mono">Rp {(o.amount / 100).toLocaleString("id-ID")}</td>
                      <td className="px-2 py-1.5"><span className={`rounded-full px-2 py-0.5 text-[11px] ${o.status === "PENDING" ? "bg-amber-100 text-amber-700" : o.status === "PAID" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{o.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="mt-3 text-[11px] text-slate-500">Manual PENDING — superadmin akan verifikasi pembayaran di <code>/superadmin/billing</code>, lalu tenant di-upgrade.</div>
        </CardContent>
      </Card>
    </div>
  );
}
