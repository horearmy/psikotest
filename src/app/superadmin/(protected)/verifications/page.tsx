import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { VerificationActions } from "./verifications-client";
import { ShieldCheck, Clock, Building2, Mail, ArrowUpRight, AlertTriangle } from "lucide-react";

export default async function VerificationsPage({ searchParams }: { searchParams?: Promise<{ page?: string }> }) {
  const sp = searchParams ? await searchParams : {};
  const page = Math.max(1, parseInt(sp.page || "1", 10) || 1);
  const take = 50;
  const skip = (page - 1) * take;
  const [pending, totalPending, proTotal, enterpriseTotal] = await Promise.all([
    prisma.verificationRequest.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "desc" },
      take,
      skip,
      include: { tenant: true },
    }),
    prisma.verificationRequest.count({ where: { status: "PENDING" } }),
    prisma.verificationRequest.count({ where: { status: "PENDING", plan: "PRO" } }),
    prisma.verificationRequest.count({ where: { status: "PENDING", plan: "ENTERPRISE" } }),
  ]);
  const proCount = proTotal;
  const enterpriseCount = enterpriseTotal;
  const totalPages = Math.max(1, Math.ceil(totalPending / take));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-green-950 via-emerald-950 to-teal-950 p-6 text-white sm:p-8">
        <div className="absolute -right-10 -top-10 h-[300px] w-[300px] rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 h-[200px] w-[200px] rounded-full bg-green-500/20 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-green-700 shadow-lg">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Verifikasi Pendaftar Baru</h1>
              <p className="text-sm text-green-200">Semua pendaftar (FREE/PRO/ENTERPRISE) perlu verifikasi superadmin — FREE 45 trial setelah disetujui</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">● {totalPending} Menunggu</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">{pending.filter((v) => v.plan === "FREE").length} FREE • {proCount} PRO • {enterpriseCount} ENTERPRISE</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 font-medium text-amber-900">Email via Resend → {process.env.SUPERADMIN_EMAIL ?? "superadmin"}</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button asChild size="sm" className="rounded-full bg-white text-green-700 hover:bg-green-50">
              <Link href="/superadmin/tenants">Kelola Tenant →</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* KPI */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center justify-between text-sm font-medium text-green-100">
              <span className="flex items-center gap-2"><Clock className="h-4 w-4" /> Menunggu Verifikasi</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalPending}</div>
            <div className="mt-1 text-xs text-green-200">Butuh aksi Setujui / Tolak + alasan</div>
          </CardContent>
        </Card>
        <Card className="border-green-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-green-100 text-green-600"><Building2 className="h-4 w-4" /></span>
              PRO
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{proCount}</div>
            <div className="mt-1 text-xs text-slate-500">176 soal penuh jika disetujui</div>
          </CardContent>
        </Card>
        <Card className="border-amber-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-100 text-amber-600"><Mail className="h-4 w-4" /></span>
              ENTERPRISE
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{enterpriseCount}</div>
            <div className="mt-1 text-xs text-slate-500">Custom paket & SLA</div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-green-100 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-slate-900 text-white"><ShieldCheck className="h-4 w-4" /></span>
            Pendaftar Menunggu — {pending.length}
          </CardTitle>
          <Badge variant="secondary" className="rounded-full font-mono">{totalPending} pending • hal {page}/{totalPages}</Badge>
        </CardHeader>
        <CardContent>
          {pending.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-slate-50/50 px-6 py-12 text-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600"><ShieldCheck className="h-5 w-5" /></span>
              <div className="mt-3 text-sm font-medium">Tidak ada pendaftar menunggu</div>
              <div className="text-xs text-slate-500">Semua pendaftar sudah diverifikasi.</div>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs text-slate-500">
                  <tr>
                    <th className="px-3 py-2.5 font-medium">Waktu Daftar</th>
                    <th className="px-3 py-2.5 font-medium">Tenant</th>
                    <th className="px-3 py-2.5 font-medium">Paket</th>
                    <th className="px-3 py-2.5 font-medium">Billing Email</th>
                    <th className="px-3 py-2.5 font-medium">Status</th>
                    <th className="px-3 py-2.5 text-right font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {pending.map((v) => (
                    <tr key={v.id} className="border-t transition hover:bg-slate-50/50">
                      <td className="px-3 py-3 text-xs text-slate-600">{new Date(v.createdAt).toLocaleString("id-ID")}</td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-600 to-teal-700 text-xs font-bold text-white">{(v.tenant?.name ?? v.tenantId).slice(0, 1).toUpperCase()}</span>
                          <div>
                            <div className="flex items-center gap-1.5 font-medium leading-none">
                              {v.tenant?.name ?? v.tenantId}
                              {v.notes?.includes("Google OAuth") && (
                                <Badge variant="secondary" className="rounded-full bg-blue-50 text-blue-700 ring-1 ring-blue-200">Google</Badge>
                              )}
                            </div>
                            <div className="mt-0.5 text-xs text-slate-500">{v.tenant?.slug ?? "-"}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3"><Badge variant="secondary" className="rounded-full">{v.plan}</Badge></td>
                      <td className="px-3 py-3 text-xs text-slate-600">{v.tenant?.billingEmail ?? "-"}</td>
                      <td className="px-3 py-3"><span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700"><span className="h-1.5 w-1.5 rounded-full bg-amber-500" />{v.status}</span></td>
                      <td className="px-3 py-3 text-right"><VerificationActions id={v.id} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between text-xs">
              <span className="text-slate-500">Halaman {page} dari {totalPages} • {totalPending} total</span>
              <div className="flex gap-2">
                {page > 1 && <Link href={`/superadmin/verifications?page=${page - 1}`} className="rounded-full border px-3 py-1 hover:bg-slate-50">← Sebelumnya</Link>}
                {page < totalPages && <Link href={`/superadmin/verifications?page=${page + 1}`} className="rounded-full border px-3 py-1 hover:bg-slate-50">Berikutnya →</Link>}
              </div>
            </div>
          )}
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-green-50 p-3 text-xs leading-relaxed text-green-700">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>Semua pendaftar perlu Setujui untuk aktif — termasuk akun Google OAuth (email sudah diverifikasi oleh Google, tetap menunggu persetujuan admin). FREE 45 trial, PRO/ENTERPRISE 176/225 penuh + email notifikasi. Tolak perlu alasan.</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
