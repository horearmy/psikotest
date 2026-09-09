import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Users, Building2, FileCheck, Clock, Award, TrendingUp, ArrowRight, Sparkles, BarChart3, BookOpen } from "lucide-react";

export default async function DashboardPage() {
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

  const isDemo = session.username === "demo";
  const pauliResults = isDemo ? [] : results.filter((r) => r.assessmentVersion.assessment.code === "PAULI" || r.assessmentVersion.assessment.slug === "pauli");
  const isTrial = isDemo || tenant?.slug === "demo" || ((tenant?.limits as unknown as Record<string, unknown> | null)?.["trial"] === true);
  const istResults = isDemo ? [] : results.filter((r) => r.assessmentVersion.assessment.code === "IST_AMTHAUER" || r.assessmentVersion.assessment.code === "IST" || r.assessmentVersion.assessment.slug === "ist-amthauer");
  const eppsResults = isDemo ? [] : results.filter((r) => r.assessmentVersion.assessment.code === "EPPS" || r.assessmentVersion.assessment.slug === "epps");
  const isFree = tenant?.plan === "FREE" || isTrial;

  return (
    <div className="w-full space-y-6">
      {/* Header Enterprise */}
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-slate-900 via-violet-900 to-indigo-900 p-6 text-white sm:p-8">
        <div className="absolute -right-10 -top-10 h-[280px] w-[280px] rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 h-[200px] w-[200px] rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-violet-700 shadow-lg">
              <Sparkles className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Dasbor {isParticipant ? "Peserta" : "Tenant"} — Enterprise</h1>
              <p className="text-sm text-violet-200">Halo {session.name} • <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-xs backdrop-blur">{session.role}</span> {tenant ? `• ${tenant.name} (${tenant.slug})` : ""}</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">● {tenant?.plan ?? "FREE"} • {tenant?.active ? "Aktif" : "Nonaktif"}</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400 px-2.5 py-1 font-medium text-emerald-900">{isParticipant ? "Akses Terbatas" : "Akses Tenant"}</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button asChild size="sm" className="rounded-full bg-white text-violet-700 hover:bg-violet-50">
              <Link href="/assessment">Katalog Asesmen →</Link>
            </Button>
            <Button asChild size="sm" variant="outline" className="rounded-full border-white/20 bg-white/10 text-white hover:bg-white/20">
              <Link href="/dashboard/reports">Laporan Saya</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Profil Enterprise */}
      <Card className="border-violet-100 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
              <ShieldCheck className="h-4 w-4" />
            </span>
            Profil Akun — Enterprise
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border bg-violet-50/50 p-4">
            <div className="text-xs text-slate-500">Username</div>
            <div className="font-semibold">{session.username}</div>
            <div className="text-xs text-violet-600">ID: {session.id.slice(0, 8)}…</div>
          </div>
          <div className="rounded-2xl border bg-blue-50/50 p-4">
            <div className="text-xs text-slate-500">Nama Lengkap</div>
            <div className="font-semibold">{session.name}</div>
            <div className="text-xs text-slate-500">Role: {session.role}</div>
          </div>
          <div className="rounded-2xl border bg-emerald-50/50 p-4">
            <div className="text-xs text-slate-500">Tenant</div>
            <div className="font-semibold">{tenant?.name ?? "—"}</div>
            <div className="text-xs text-slate-500">{tenant?.slug ?? "no tenant"} • {tenantUsers ?? 0} anggota</div>
          </div>
          <div className="rounded-2xl border bg-amber-50/50 p-4">
            <div className="text-xs text-slate-500">Plan</div>
            <div className="font-semibold flex items-center gap-1">
              {tenant?.plan ?? "FREE"} {tenant?.active ? <span className="h-2 w-2 rounded-full bg-emerald-500" /> : <span className="h-2 w-2 rounded-full bg-slate-400" />}
            </div>
            <div className="text-xs text-slate-500">{isTrial ? "Trial 45" : isFree ? "FREE" : "Penuh 176/225"} • {tenant?.active ? "Aktif" : "Nonaktif"}</div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Enterprise */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-0 bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/20">
                <FileCheck className="h-4 w-4" />
              </span>
              <TrendingUp className="h-4 w-4 opacity-60" />
            </div>
            <div className="mt-3 text-2xl font-bold">{sessions.length} <span className="text-sm font-normal text-violet-200">/ {results.length} hasil</span></div>
            <div className="text-xs text-violet-200">Sesi & hasil Anda • Konversi {sessions.length ? Math.round((results.length / sessions.length) * 100) : 0}%</div>
          </CardContent>
        </Card>
        <Card className="border-violet-100 shadow-sm">
          <CardContent className="p-5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
              <BarChart3 className="h-4 w-4" />
            </div>
            <div className="mt-3 text-2xl font-bold">{results.length}</div>
            <div className="text-xs text-slate-500">Laporan tersimpan • Pauli {pauliResults.length} • IST {istResults.length} • EPPS {eppsResults.length}</div>
          </CardContent>
        </Card>
        <Card className="border-blue-100 shadow-sm">
          <CardContent className="p-5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
              <Building2 className="h-4 w-4" />
            </div>
            <div className="mt-3 text-lg font-bold">{tenant?.name ?? "Personal"}</div>
            <div className="text-xs text-slate-500">{tenant?.slug ?? "—"} • {tenantUsers ?? 0} anggota • <Link href="/organization" className="text-violet-600 hover:underline">Kelola →</Link></div>
          </CardContent>
        </Card>
      </div>

      {/* Asesmen — 3 kartu enterprise */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="group flex h-full flex-col overflow-hidden rounded-3xl border-violet-100 shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:border-violet-200">
          <div className="mx-3 mt-3 overflow-hidden rounded-2xl border bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element -- local static asset, sizing via CSS */}
            <img src="/images/pauli.png" alt="Pauli" className="h-[140px] w-full object-contain p-2" loading="lazy" />
          </div>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">Pauli — 60′</CardTitle>
            <p className="text-xs leading-relaxed text-slate-500">20 interval ×3′ • Pauligram + 9 skor • Norma terpadu</p>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-between gap-3 pt-0">
            <div className="flex gap-2">
              <Button asChild size="sm" className="flex-1 rounded-full">
                <Link href="/assessment/pauli/session">Mulai Tes</Link>
              </Button>
              <Button asChild size="sm" variant="outline" className="rounded-full">
                <Link href="/assessment/pauli">Panduan</Link>
              </Button>
            </div>
            <div className="text-[11px] text-slate-400">Status: {pauliAssessment?.status ?? "-"} • {pauliResults.length} laporan</div>
          </CardContent>
        </Card>

        <Card className="group flex h-full flex-col overflow-hidden rounded-3xl border-indigo-100 shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:border-indigo-200">
          <div className="mx-3 mt-3 overflow-hidden rounded-2xl border bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element -- local static asset, sizing via CSS */}
            <img src="/images/ist-intelligenz.png" alt="IST" className="h-[140px] w-full object-contain p-2" loading="lazy" />
          </div>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">IST — {isTrial ? "45 Trial" : "71′"} {isTrial && <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-amber-900">TRIAL</span>}</CardTitle>
            <p className="text-xs leading-relaxed text-slate-500">{isTrial ? "45 soal (5/subtes) • 9 subtes • Trial" : "176 soal • 9 subtes • 71′ • Norma 100±10"}</p>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-between gap-3 pt-0">
            <div className="flex gap-2">
              <Button asChild size="sm" className="flex-1 rounded-full bg-indigo-600 hover:bg-indigo-700">
                <Link href="/assessment/ist-amthauer/session">{isTrial ? "Mulai Trial" : "Mulai IST"}</Link>
              </Button>
              <Button asChild size="sm" variant="outline" className="rounded-full">
                <Link href="/assessment/ist-amthauer">Panduan</Link>
              </Button>
            </div>
            <div className="text-[11px] text-slate-400">Status: {istAssessment?.status ?? "-"} • {istResults.length} laporan {isTrial && "• trial"}</div>
          </CardContent>
        </Card>

        <Card className="group flex h-full flex-col overflow-hidden rounded-3xl border-violet-100 shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:border-violet-200">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">EPPS — 225</CardTitle>
            <p className="text-xs leading-relaxed text-slate-500">15 kebutuhan • A/B forced choice • 40-60′ • {isFree ? "FREE laporan terkunci" : "Laporan lengkap"}</p>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-between gap-3 pt-0">
            <div className="flex gap-2">
              <Button asChild size="sm" className="flex-1 rounded-full bg-violet-600 hover:bg-violet-700">
                <Link href="/assessment/epps/session">Mulai EPPS</Link>
              </Button>
              <Button asChild size="sm" variant="outline" className="rounded-full">
                <Link href="/assessment/epps">Panduan</Link>
              </Button>
            </div>
            <div className="text-[11px] text-slate-400">Status: {eppsAssessment?.status ?? "-"} • {isFree ? "FREE 225, laporan PRO" : `${eppsResults.length} laporan`}</div>
          </CardContent>
        </Card>
      </div>

      {/* Laporan 3 kolom enterprise */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="shadow-sm">
          <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><Award className="h-4 w-4 text-violet-600" /> Laporan Pauli</CardTitle></CardHeader>
          <CardContent className="text-xs">
            {isDemo ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">Preview — demo <Link href="/assessment/pauli/report?demo=1" className="text-violet-700 underline">Lihat Preview</Link></div>
            ) : pauliResults.length === 0 ? (
              <span className="text-slate-500">Belum ada — <Link href="/assessment/pauli/session" className="text-violet-600 underline">Mulai Tes</Link></span>
            ) : (
              <div className="space-y-2">
                {pauliResults.slice(0, 3).map((r) => (
                  <Link key={r.id} href={`/assessment/pauli/report?resultId=${r.id}`} className="flex items-center justify-between rounded-xl border px-3 py-2 hover:bg-violet-50">
                    <span>{r.classification ?? "-"} • {r.rawScore?.toLocaleString("id-ID")}</span>
                    <ArrowRight className="h-3 w-3 text-violet-400" />
                  </Link>
                ))}
                <Link href="/dashboard/reports" className="mt-2 flex text-xs text-violet-600 hover:underline">Daftar Laporan →</Link>
              </div>
            )}
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><Award className="h-4 w-4 text-indigo-600" /> Laporan IST</CardTitle></CardHeader>
          <CardContent className="text-xs">
            {isDemo ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">Trial 45 — <Link href="/assessment/ist-amthauer/session" className="text-violet-700 underline">Coba Trial</Link></div>
            ) : istResults.length === 0 ? (
              <span className="text-slate-500">Belum ada — <Link href="/assessment/ist-amthauer/session" className="text-violet-600 underline">Mulai IST</Link></span>
            ) : (
              <div className="space-y-2">
                {istResults.slice(0, 3).map((r) => (
                  <Link key={r.id} href={`/results/${r.id}`} className="flex items-center justify-between rounded-xl border px-3 py-2 hover:bg-indigo-50">
                    <span>{r.classification ?? "Valid"} • {r.rawScore}</span>
                    <ArrowRight className="h-3 w-3 text-indigo-400" />
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><Award className="h-4 w-4 text-violet-600" /> Laporan EPPS</CardTitle></CardHeader>
          <CardContent className="text-xs">
            {isFree ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                <div className="font-semibold text-amber-800">Terkunci — FREE</div>
                <div className="text-slate-600">225 soal dapat dikerjakan, buka laporan dengan PRO</div>
                <Button asChild size="sm" className="mt-2 w-full rounded-full bg-amber-500 hover:bg-amber-600"><Link href="/pricing">Upgrade PRO</Link></Button>
              </div>
            ) : eppsResults.length === 0 ? (
              <span className="text-slate-500">Belum ada — <Link href="/assessment/epps/session" className="text-violet-600 underline">Mulai EPPS</Link></span>
            ) : (
              <div className="space-y-2">
                {eppsResults.slice(0, 3).map((r) => (
                  <Link key={r.id} href={`/results/${r.id}`} className="flex items-center justify-between rounded-xl border px-3 py-2 hover:bg-violet-50">
                    <span>{r.classification ?? "-"} • {r.rawScore}</span>
                    <ArrowRight className="h-3 w-3 text-violet-400" />
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Akses Cepat & Tenant */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="shadow-sm">
          <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><Building2 className="h-4 w-4 text-violet-600" /> Tenant</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="rounded-2xl border bg-violet-50/50 p-4">
              <div className="font-semibold">{tenant?.name ?? "Personal"}</div>
              <div className="text-slate-500">{tenant?.slug ?? "—"} • {tenantUsers ?? 0} anggota • Plan {tenant?.plan ?? "FREE"}</div>
              <div className="mt-2 flex gap-2">
                <Button asChild size="sm" variant="outline" className="rounded-full"><Link href="/organization">Kelola</Link></Button>
                <Button asChild size="sm" variant="ghost" className="rounded-full"><Link href="/dashboard/profile">Profil</Link></Button>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-xl bg-violet-50 p-2"><div className="font-bold text-violet-700">{sessions.length}</div><div className="text-slate-500">Sesi</div></div>
              <div className="rounded-xl bg-emerald-50 p-2"><div className="font-bold text-emerald-600">{results.length}</div><div className="text-slate-500">Hasil</div></div>
              <div className="rounded-xl bg-blue-50 p-2"><div className="font-bold text-blue-600">{tenantUsers ?? 0}</div><div className="text-slate-500">Anggota</div></div>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><Clock className="h-4 w-4" /> Aktivitas Terbaru</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-xs">
            {sessions.slice(0, 5).map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-xl border px-3 py-2 hover:bg-slate-50">
                <span className="truncate font-medium">{s.assessmentVersion.assessment.name}</span>
                <span className={`rounded-full px-2 py-0.5 text-[11px] ${s.status === "SCORED" ? "bg-emerald-100 text-emerald-700" : s.status === "IN_PROGRESS" ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-600"}`}>{s.status}</span>
              </div>
            ))}
            {sessions.length === 0 && <div className="py-6 text-center text-slate-500">Belum ada aktivitas — <Link href="/assessment" className="text-violet-600 underline">Mulai tes pertama</Link></div>}
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><BookOpen className="h-4 w-4" /> Akses Cepat Enterprise</CardTitle></CardHeader>
          <CardContent className="grid gap-2 text-xs">
            <Link href="/assessment" className="flex items-center justify-between rounded-xl border px-3 py-2.5 hover:bg-violet-50 hover:border-violet-200"><span className="flex items-center gap-2"><FileCheck className="h-4 w-4 text-violet-600" /> Katalog Asesmen</span><ArrowRight className="h-3 w-3 text-slate-400" /></Link>
            <Link href="/dashboard/reports" className="flex items-center justify-between rounded-xl border px-3 py-2.5 hover:bg-violet-50"><span className="flex items-center gap-2"><BarChart3 className="h-4 w-4 text-indigo-600" /> Laporan Saya</span><ArrowRight className="h-3 w-3" /></Link>
            <Link href="/dashboard/profile" className="flex items-center justify-between rounded-xl border px-3 py-2.5 hover:bg-violet-50"><span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Profil & Keamanan</span><ArrowRight className="h-3 w-3" /></Link>
            {isAdmin && <Link href="/organization" className="flex items-center justify-between rounded-xl border bg-violet-50 px-3 py-2.5 hover:bg-violet-100"><span className="flex items-center gap-2"><Building2 className="h-4 w-4 text-violet-600" /> Kelola Tenant</span><ArrowRight className="h-3 w-3" /></Link>}
          </CardContent>
        </Card>
      </div>

      {/* Tenant monitoring untuk ADMIN */}
      {isAdmin && tenant && (
        <Card className="shadow-sm">
          <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><Users className="h-4 w-4" /> Monitoring Tenant — {tenant.name}</CardTitle></CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2 text-xs">
            <div>
              <div className="font-medium">Sesi Terbaru</div>
              <div className="mt-2 space-y-1">
                {tenantSessions.slice(0, 5).map((s) => (
                  <div key={s.id} className="flex justify-between rounded-lg border px-2 py-1.5">
                    <span className="truncate">{(s as unknown as { user: { name: string } }).user?.name ?? s.userId} • {s.assessmentVersion.assessment.name}</span>
                    <span className="text-slate-500">{s.progress}% • {s.status}</span>
                  </div>
                ))}
                {tenantSessions.length === 0 && <div className="text-slate-500">Belum ada</div>}
              </div>
            </div>
            <div>
              <div className="font-medium">Hasil Pauli</div>
              <div className="mt-2 space-y-1">
                {tenantResults.slice(0, 5).map((r) => (
                  <div key={r.id} className="flex justify-between rounded-lg border px-2 py-1.5">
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
