import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Users, Building2, FileCheck, Clock, Award, ArrowRight, BookOpen, ClipboardList, BarChart3, ShieldCheck } from "lucide-react";
import { isTrialTenant } from "@/lib/tenant-limits";

export default async function DashboardPage({ searchParams }: { searchParams?: Promise<{ demo?: string }> }) {
  const sp = searchParams ? await searchParams : {};
  const session = await getSession();
  if (!session) redirect("/login");

  const isAdmin = ["ADMIN", "MANAGER", "SUPER_ADMIN"].includes(session.role);
  const isParticipant = !isAdmin;

  const [sessions, results, tenant, tenantUsers, pauliAssessment, istAssessment, eppsAssessment] = await Promise.all([
    prisma.assessmentSession.findMany({ where: { userId: session.id }, include: { assessmentVersion: { include: { assessment: true } } }, orderBy: { startedAt: "desc" }, take: 10 }),
    prisma.result.findMany({ where: { userId: session.id }, include: { assessmentVersion: { include: { assessment: true } } }, orderBy: { generatedAt: "desc" }, take: 10 }),
    session.tenantId ? prisma.tenant.findUnique({ where: { id: session.tenantId } }) : null,
    session.tenantId ? prisma.user.count({ where: { tenantId: session.tenantId } }) : null,
    prisma.assessment.findUnique({ where: { code: "PAULI" } }),
    prisma.assessment.findFirst({ where: { OR: [{ code: "IST_AMTHAUER" }, { code: "IST" }, { slug: "ist-amthauer" }] } }),
    prisma.assessment.findFirst({ where: { OR: [{ code: "EPPS" }, { slug: "epps" }] } }),
  ]);

  let tenantSessions: typeof sessions = [];
  let tenantResults: typeof results = [];
  if (isAdmin && session.tenantId) {
    [tenantSessions, tenantResults] = await Promise.all([
      prisma.assessmentSession.findMany({ where: { tenantId: session.tenantId }, include: { assessmentVersion: { include: { assessment: true } }, user: true }, orderBy: { startedAt: "desc" }, take: 10 }),
      prisma.result.findMany({ where: { assessmentVersion: { assessment: { code: "PAULI" } }, session: { tenantId: session.tenantId } }, include: { assessmentVersion: { include: { assessment: true } }, user: true }, orderBy: { generatedAt: "desc" }, take: 5 }),
    ]);
  }

  const isDemoUser = sp.demo === "1";
  const isTrial = isTrialTenant(tenant);
  const pauliResults = isDemoUser ? [] : results.filter((r) => r.assessmentVersion.assessment.code === "PAULI" || r.assessmentVersion.assessment.slug === "pauli");
  const istResults = isDemoUser ? [] : results.filter((r) => r.assessmentVersion.assessment.code === "IST_AMTHAUER" || r.assessmentVersion.assessment.code === "IST" || r.assessmentVersion.assessment.slug === "ist-amthauer");
  const eppsResults = isDemoUser ? [] : results.filter((r) => r.assessmentVersion.assessment.code === "EPPS" || r.assessmentVersion.assessment.slug === "epps");
  const isFree = tenant?.plan === "FREE" || isTrial;

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title={isParticipant ? "Dashboard Peserta" : "Dashboard Tenant"}
        subtitle={<>Halo {session.name} • <span className="font-mono">{session.role}</span>{tenant ? ` • ${tenant.name}` : ""}</>}
        meta={
          <>
            <span className="rounded-full border border-green-200 bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">{tenant?.plan ?? "FREE"}</span>
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${tenant?.active ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-slate-100 text-slate-600"}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${tenant?.active ? "bg-emerald-500" : "bg-slate-400"}`} />
              {tenant?.active ? "Aktif" : "Nonaktif"}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">{isParticipant ? "Akses Peserta" : "Akses Tenant"}</span>
          </>
        }
        actions={
          <>
            <Button asChild size="sm" className="rounded-full"><Link href="/assessment">Katalog Asesmen <ArrowRight className="ml-1 h-3.5 w-3.5" /></Link></Button>
            <Button asChild size="sm" variant="outline" className="rounded-full"><Link href="/dashboard/reports">Laporan Saya</Link></Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={FileCheck} label="Sesi Anda" value={sessions.length} hint={`${results.length} hasil • konversi ${sessions.length ? Math.round((results.length / sessions.length) * 100) : 0}%`} accent="pine" />
        <StatCard icon={BarChart3} label="Laporan tersimpan" value={results.length} hint={`Pauli ${pauliResults.length} • IST ${istResults.length} • EPPS ${eppsResults.length}`} accent="emerald" />
        <StatCard icon={Building2} label="Tenant" value={tenant?.name ?? "Personal"} hint={`${tenant?.slug ?? "—"} • ${tenantUsers ?? 0} anggota`} accent="teal" />
        <StatCard icon={Users} label="Akses" value={isParticipant ? "Peserta" : session.role} hint={isTrial ? "Trial 45 soal" : isFree ? "Plan FREE" : "Akses penuh"} accent="slate" />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="group flex h-full flex-col overflow-hidden border-slate-200/80 transition hover:-translate-y-0.5 hover:shadow-card-hover">
          <div className="mx-3 mt-3 overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
            {/* eslint-disable-next-line @next/next/no-img-element -- local static asset, sizing via CSS */}
            <img src="/images/pauli.png" alt="Pauli" className="h-[110px] w-full object-contain p-2" loading="lazy" />
          </div>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">Pauli</CardTitle>
            <p className="text-xs leading-relaxed text-slate-500">20 interval × 3′ • Pauligram + 9 skor • Norma terpadu</p>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-between gap-3 pt-0">
            <div className="flex gap-2">
              <Button asChild size="sm" className="flex-1 rounded-full"><Link href="/assessment/pauli/session">Mulai Tes</Link></Button>
              <Button asChild size="sm" variant="outline" className="rounded-full"><Link href="/assessment/pauli">Panduan</Link></Button>
            </div>
            <div className="text-[11px] text-slate-400">Status: {pauliAssessment?.status ?? "-"} • {pauliResults.length} laporan</div>
          </CardContent>
        </Card>

        <Card className="group flex h-full flex-col overflow-hidden border-slate-200/80 transition hover:-translate-y-0.5 hover:shadow-card-hover">
          <div className="mx-3 mt-3 overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
            {/* eslint-disable-next-line @next/next/no-img-element -- local static asset, sizing via CSS */}
            <img src="/images/ist-intelligenz.png" alt="IST" className="h-[110px] w-full object-contain p-2" loading="lazy" />
          </div>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              IST {isTrial && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700 ring-1 ring-amber-200">TRIAL 45</span>}
            </CardTitle>
            <p className="text-xs leading-relaxed text-slate-500">{isTrial ? "45 soal (5/subtes) • 9 subtes" : "176 soal • 9 subtes • 71′ • Norma 100±10"}</p>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-between gap-3 pt-0">
            <div className="flex gap-2">
              <Button asChild size="sm" className="flex-1 rounded-full"><Link href="/assessment/ist-amthauer/session">{isTrial ? "Mulai Trial" : "Mulai IST"}</Link></Button>
              <Button asChild size="sm" variant="outline" className="rounded-full"><Link href="/assessment/ist-amthauer">Panduan</Link></Button>
            </div>
            <div className="text-[11px] text-slate-400">Status: {istAssessment?.status ?? "-"} • {istResults.length} laporan</div>
          </CardContent>
        </Card>

        <Card className="group flex h-full flex-col overflow-hidden border-slate-200/80 transition hover:-translate-y-0.5 hover:shadow-card-hover">
          <div className="mx-3 mt-3 overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
            {/* eslint-disable-next-line @next/next/no-img-element -- local static asset, sizing via CSS */}
            <img src="/images/epps.png" alt="EPPS" className="h-[110px] w-full object-contain p-2" loading="lazy" />
          </div>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">EPPS</CardTitle>
            <p className="text-xs leading-relaxed text-slate-500">15 kebutuhan • A/B forced choice • 40-60′ • {isFree ? "FREE laporan terkunci" : "Laporan lengkap"}</p>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-between gap-3 pt-0">
            <div className="flex gap-2">
              <Button asChild size="sm" className="flex-1 rounded-full"><Link href="/assessment/epps/session">Mulai EPPS</Link></Button>
              <Button asChild size="sm" variant="outline" className="rounded-full"><Link href="/assessment/epps">Panduan</Link></Button>
            </div>
            <div className="text-[11px] text-slate-400">Status: {eppsAssessment?.status ?? "-"} • {isFree ? "FREE 225, laporan PRO" : `${eppsResults.length} laporan`}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-slate-200/80">
          <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-sm"><Award className="h-4 w-4 text-green-600" /> Laporan Pauli</CardTitle></CardHeader>
          <CardContent className="text-xs">
            {isDemoUser ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">Preview — demo <Link href="/assessment/pauli/report?demo=1" className="text-green-700 underline">Lihat Preview</Link></div>
            ) : pauliResults.length === 0 ? (
              <span className="text-slate-500">Belum ada — <Link href="/assessment/pauli/session" className="text-green-600 underline">Mulai Tes</Link></span>
            ) : (
              <div className="space-y-2">
                {pauliResults.slice(0, 3).map((r) => (
                  <Link key={r.id} href={`/assessment/pauli/report?resultId=${r.id}`} className="flex items-center justify-between rounded-xl border px-3 py-2 transition hover:bg-slate-50">
                    <span>{r.classification ?? "-"} • {r.rawScore?.toLocaleString("id-ID")}</span>
                    <ArrowRight className="h-3 w-3 text-slate-400" />
                  </Link>
                ))}
                <Link href="/dashboard/reports" className="mt-2 flex text-xs text-green-600 hover:underline">Daftar Laporan →</Link>
              </div>
            )}
          </CardContent>
        </Card>
        <Card className="border-slate-200/80">
          <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-sm"><Award className="h-4 w-4 text-teal-600" /> Laporan IST</CardTitle></CardHeader>
          <CardContent className="text-xs">
            {isDemoUser ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">Trial 45 — <Link href="/assessment/ist-amthauer/session" className="text-green-700 underline">Coba Trial</Link></div>
            ) : istResults.length === 0 ? (
              <span className="text-slate-500">Belum ada — <Link href="/assessment/ist-amthauer/session" className="text-green-600 underline">Mulai IST</Link></span>
            ) : (
              <div className="space-y-2">
                {istResults.slice(0, 3).map((r) => (
                  <Link key={r.id} href={`/results/${r.id}`} className="flex items-center justify-between rounded-xl border px-3 py-2 transition hover:bg-slate-50">
                    <span>{r.classification ?? "Valid"} • {r.rawScore}</span>
                    <ArrowRight className="h-3 w-3 text-slate-400" />
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        <Card className="border-slate-200/80">
          <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-sm"><Award className="h-4 w-4 text-green-600" /> Laporan EPPS</CardTitle></CardHeader>
          <CardContent className="text-xs">
            {isFree ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                <div className="font-semibold text-amber-800">Terkunci — FREE</div>
                <div className="text-slate-600">225 soal dapat dikerjakan, buka laporan dengan PRO</div>
                <Button asChild size="sm" className="mt-2 w-full rounded-full bg-amber-500 hover:bg-amber-600"><Link href="/pricing">Upgrade PRO</Link></Button>
              </div>
            ) : eppsResults.length === 0 ? (
              <span className="text-slate-500">Belum ada — <Link href="/assessment/epps/session" className="text-green-600 underline">Mulai EPPS</Link></span>
            ) : (
              <div className="space-y-2">
                {eppsResults.slice(0, 3).map((r) => (
                  <Link key={r.id} href={`/results/${r.id}`} className="flex items-center justify-between rounded-xl border px-3 py-2 transition hover:bg-slate-50">
                    <span>{r.classification ?? "-"} • {r.rawScore}</span>
                    <ArrowRight className="h-3 w-3 text-slate-400" />
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-slate-200/80">
          <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-sm"><Building2 className="h-4 w-4 text-green-600" /> Tenant</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <div className="font-semibold text-slate-900">{tenant?.name ?? "Personal"}</div>
              <div className="text-slate-500">{tenant?.slug ?? "—"} • {tenantUsers ?? 0} anggota • Plan {tenant?.plan ?? "FREE"}</div>
              <div className="mt-2 flex gap-2">
                <Button asChild size="sm" variant="outline" className="rounded-full"><Link href="/organization">Kelola</Link></Button>
                <Button asChild size="sm" variant="ghost" className="rounded-full"><Link href="/dashboard/profile">Profil</Link></Button>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-xl bg-slate-50 p-2 ring-1 ring-slate-100"><div className="font-bold text-slate-900">{sessions.length}</div><div className="text-slate-500">Sesi</div></div>
              <div className="rounded-xl bg-slate-50 p-2 ring-1 ring-slate-100"><div className="font-bold text-slate-900">{results.length}</div><div className="text-slate-500">Hasil</div></div>
              <div className="rounded-xl bg-slate-50 p-2 ring-1 ring-slate-100"><div className="font-bold text-slate-900">{tenantUsers ?? 0}</div><div className="text-slate-500">Anggota</div></div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200/80">
          <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-sm"><Clock className="h-4 w-4" /> Aktivitas Terbaru</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-xs">
            {sessions.slice(0, 5).map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2 transition hover:bg-slate-50">
                <span className="truncate font-medium text-slate-700">{s.assessmentVersion.assessment.name}</span>
                <span className={`rounded-full px-2 py-0.5 text-[11px] ${s.status === "SCORED" ? "bg-emerald-50 text-emerald-700" : s.status === "IN_PROGRESS" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600"}`}>{s.status}</span>
              </div>
            ))}
            {sessions.length === 0 && <div className="py-6 text-center text-slate-500">Belum ada aktivitas — <Link href="/assessment" className="text-green-600 underline">Mulai tes pertama</Link></div>}
          </CardContent>
        </Card>
        <Card className="border-slate-200/80">
          <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-sm"><BookOpen className="h-4 w-4" /> Akses Cepat</CardTitle></CardHeader>
          <CardContent className="grid gap-2 text-xs">
            <Link href="/assessment" className="flex items-center justify-between rounded-xl border px-3 py-2.5 transition hover:bg-slate-50"><span className="flex items-center gap-2"><ClipboardList className="h-4 w-4 text-green-600" /> Katalog Asesmen</span><ArrowRight className="h-3 w-3 text-slate-400" /></Link>
            <Link href="/dashboard/reports" className="flex items-center justify-between rounded-xl border px-3 py-2.5 transition hover:bg-slate-50"><span className="flex items-center gap-2"><BarChart3 className="h-4 w-4 text-teal-600" /> Laporan Saya</span><ArrowRight className="h-3 w-3 text-slate-400" /></Link>
            <Link href="/dashboard/profile" className="flex items-center justify-between rounded-xl border px-3 py-2.5 transition hover:bg-slate-50"><span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Profil & Keamanan</span><ArrowRight className="h-3 w-3 text-slate-400" /></Link>
            {isAdmin && <Link href="/organization" className="flex items-center justify-between rounded-xl border bg-slate-50/60 px-3 py-2.5 transition hover:bg-slate-100"><span className="flex items-center gap-2"><Building2 className="h-4 w-4 text-green-600" /> Kelola Tenant</span><ArrowRight className="h-3 w-3 text-slate-400" /></Link>}
          </CardContent>
        </Card>
      </div>

      {isAdmin && tenant && (
        <Card className="border-slate-200/80">
          <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-sm"><Users className="h-4 w-4" /> Monitoring Tenant — {tenant.name}</CardTitle></CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2 text-xs">
            <div>
              <div className="font-medium text-slate-700">Sesi Terbaru</div>
              <div className="mt-2 space-y-1">
                {tenantSessions.slice(0, 5).map((s) => (
                  <div key={s.id} className="flex justify-between rounded-lg border border-slate-100 px-2 py-1.5">
                    <span className="truncate">{(s as unknown as { user: { name: string } }).user?.name ?? s.userId} • {s.assessmentVersion.assessment.name}</span>
                    <span className="text-slate-500">{s.progress}% • {s.status}</span>
                  </div>
                ))}
                {tenantSessions.length === 0 && <div className="text-slate-500">Belum ada</div>}
              </div>
            </div>
            <div>
              <div className="font-medium text-slate-700">Hasil Pauli</div>
              <div className="mt-2 space-y-1">
                {tenantResults.slice(0, 5).map((r) => (
                  <div key={r.id} className="flex justify-between rounded-lg border border-slate-100 px-2 py-1.5">
                    <span>{(r as unknown as { user: { name: string } }).user?.name ?? r.userId}</span>
                    <span className="font-mono">{r.rawScore ?? "-"} • {r.classification ?? "-"}</span>
                  </div>
                ))}
                {tenantResults.length === 0 && <div className="text-slate-500">Belum ada</div>}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
