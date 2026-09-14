import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { TenantActions } from "./tenant-actions";
import { Building2, Users, Activity, Award, FileText, Clock, ArrowLeft } from "lucide-react";

export default async function TenantDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams?: Promise<{ page?: string }> }) {
  const { id } = await params;
  const sp = searchParams ? await searchParams : {};
  const page = Math.max(1, parseInt(sp.page || "1", 10) || 1);
  const take = 50;
  const skip = (page - 1) * take;
  const tenant = await prisma.tenant.findUnique({ where: { id } });
  if (!tenant) redirect("/superadmin");

  const [results, sessions, users] = await Promise.all([
    prisma.result.findMany({
      where: { session: { tenantId: id } },
      include: { session: { include: { user: true } }, assessmentVersion: { include: { assessment: true } }, dimensions: { include: { dimension: true } } },
      orderBy: { generatedAt: "desc" },
      take,
      skip,
    }),
    prisma.assessmentSession.findMany({ where: { tenantId: id }, include: { user: true, assessmentVersion: { include: { assessment: true } } }, orderBy: { startedAt: "desc" }, take, skip }),
    prisma.user.findMany({ where: { tenantId: id }, orderBy: { createdAt: "desc" } }),
  ]);

  const avgScore = results.length ? (results.reduce((a, r) => a + (r.rawScore ?? 0), 0) / results.length).toFixed(1) : "-";
  const tStatus = (tenant as unknown as { status?: string }).status ?? (tenant.active ? "ACTIVE" : "SUSPENDED");

  return (
    <div className="space-y-6">
      <Link href="/superadmin/tenants" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-green-700">
        <ArrowLeft className="h-4 w-4" /> Kembali ke Tenants
      </Link>

      {/* Header */}
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-green-950 via-emerald-950 to-teal-950 p-6 text-white sm:p-8">
        <div className="absolute -right-10 -top-10 h-[300px] w-[300px] rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 h-[200px] w-[200px] rounded-full bg-green-500/20 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-green-700 shadow-lg">
              <Building2 className="h-6 w-6" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight">{tenant.name}</h1>
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${tStatus === "ACTIVE" ? "bg-emerald-400 text-emerald-950" : tStatus === "PENDING" ? "bg-amber-400 text-amber-900" : "bg-white/20 text-white"}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${tStatus === "ACTIVE" ? "bg-emerald-700" : tStatus === "PENDING" ? "bg-amber-700" : "bg-white"}`} />
                  {tStatus}
                </span>
              </div>
              <p className="text-sm text-green-200">{tenant.slug} • {tenant.plan} • {tenant.billingEmail ?? "-"} • Dibuat {new Date(tenant.createdAt).toLocaleDateString("id-ID")}</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">{results.length} Hasil</span>
                <span className="rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">{sessions.length} Sesi</span>
                <span className="rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">{users.length} User</span>
              </div>
            </div>
          </div>
          <TenantActions tenantId={tenant.id} tenantName={tenant.name} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-green-100">
              <Award className="h-4 w-4" /> Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{results.length}</div>
            <div className="mt-1 text-xs text-green-200">Avg score {avgScore}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-teal-600 to-cyan-600 text-white shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-teal-100">
              <Activity className="h-4 w-4" /> Sessions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{sessions.length}</div>
            <div className="mt-1 text-xs text-teal-100">{sessions.filter((s) => s.status === "IN_PROGRESS").length} berjalan</div>
          </CardContent>
        </Card>
        <Card className="border-green-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-green-100 text-green-600"><Users className="h-4 w-4" /></span>
              Avg Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{avgScore}</div>
            <div className="mt-1 text-xs text-slate-500">{users.length} user • {sessions.length} sesi</div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-green-100 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-slate-900 text-white"><FileText className="h-4 w-4" /></span>
            Hasil per Tenant
          </CardTitle>
          <Badge variant="secondary" className="rounded-full font-mono">{results.length} hasil</Badge>
        </CardHeader>
        <CardContent>
          {results.length === 0 ? (
            <div className="rounded-2xl border border-dashed bg-slate-50/50 p-8 text-center text-sm text-slate-500">Belum ada hasil untuk tenant ini.</div>
          ) : (
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs text-slate-500">
                  <tr>
                    <th className="px-3 py-2.5 font-medium">Waktu</th>
                    <th className="px-3 py-2.5 font-medium">Peserta</th>
                    <th className="px-3 py-2.5 font-medium">Asesmen</th>
                    <th className="px-3 py-2.5 font-medium">Score</th>
                    <th className="px-3 py-2.5 font-medium">Klasifikasi</th>
                    <th className="px-3 py-2.5 text-right font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r) => (
                    <tr key={r.id} className="border-t transition hover:bg-slate-50/50">
                      <td className="px-3 py-2.5 text-xs text-slate-600">{new Date(r.generatedAt).toLocaleString("id-ID")}</td>
                      <td className="px-3 py-2.5">
                        <div className="font-medium leading-none">{r.session.user.name}</div>
                        <div className="text-xs text-slate-500">{r.session.user.username}</div>
                      </td>
                      <td className="px-3 py-2.5 text-slate-700">{r.assessmentVersion.assessment.name}</td>
                      <td className="px-3 py-2.5 font-mono text-sm">{r.rawScore ?? "-"} {r.percentile ? <span className="text-slate-500">({r.percentile}%)</span> : ""}</td>
                      <td className="px-3 py-2.5">{r.classification ? <Badge className="rounded-full bg-green-600 text-white">{r.classification}</Badge> : <span className="text-slate-400">-</span>}</td>
                      <td className="px-3 py-2.5 text-right">
                        <Button asChild size="sm" variant="outline" className="rounded-full">
                          <Link href={`/superadmin/results/${r.id}`}>Lihat →</Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="rounded-2xl border-green-100 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-green-100 text-green-600"><Users className="h-4 w-4" /></span>
              Users ({users.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {users.length === 0 ? (
              <div className="text-sm text-slate-500">Tidak ada user.</div>
            ) : (
              users.map((u) => (
                <div key={u.id} className="flex items-center justify-between rounded-xl border px-3 py-2 text-sm transition hover:bg-slate-50/50">
                  <span className="font-medium">{u.name} <span className="text-xs font-normal text-slate-500">({u.username})</span></span>
                  <Badge variant="secondary" className="rounded-full text-[11px]">{u.role}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-green-100 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-teal-100 text-teal-600"><Clock className="h-4 w-4" /></span>
              Recent Sessions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {sessions.slice(0, 10).map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-xl border px-3 py-2 text-sm transition hover:bg-slate-50/50">
                <span className="truncate pr-2">{s.assessmentVersion.assessment.name} <span className="text-slate-500">• {s.user.name}</span></span>
                <Badge className={`shrink-0 rounded-full text-white ${s.status === "IN_PROGRESS" ? "bg-amber-500" : s.status === "SCORED" ? "bg-emerald-600" : "bg-slate-500"}`}>{s.status} {s.progress}%</Badge>
              </div>
            ))}
            {sessions.length === 0 && <div className="text-sm text-slate-500">Belum ada sesi.</div>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
