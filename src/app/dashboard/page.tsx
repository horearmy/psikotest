import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Users, Building2, FileCheck, Clock, Award } from "lucide-react";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const isAdmin = ["ADMIN", "MANAGER", "SUPER_ADMIN"].includes(session.role);
  const isParticipant = !isAdmin;

  const [sessions, results, tenant, tenantUsers, pauliAssessment, istAssessment] = await Promise.all([
    prisma.assessmentSession.findMany({ where: { userId: session.id }, include: { assessmentVersion: { include: { assessment: true } } }, orderBy: { startedAt: "desc" }, take: 10 }),
    prisma.result.findMany({ where: { userId: session.id }, include: { assessmentVersion: { include: { assessment: true } } }, orderBy: { generatedAt: "desc" }, take: 10 }),
    session.tenantId ? prisma.tenant.findUnique({ where: { id: session.tenantId } }) : null,
    session.tenantId ? prisma.user.count({ where: { tenantId: session.tenantId } }) : null,
    prisma.assessment.findUnique({ where: { code: "PAULI" } }),
    prisma.assessment.findFirst({ where: { OR: [{ code: "IST_AMTHAUER" }, { code: "IST" }, { slug: "ist-amthauer" }] } }),
  ]);

  // Untuk ADMIN: monitoring tenant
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

  return (
    <div className="mx-auto w-full max-w-6xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Dasbor {isParticipant ? "Peserta" : "Tenant"}</h1>
            <p className="text-sm text-slate-500">Halo {session.name} · <span className="rounded-full bg-violet-50 px-2 py-0.5 font-mono text-xs text-violet-700">{session.role}</span> {tenant ? `· ${tenant.name} (${tenant.slug})` : ""}</p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            {tenant && <span className="rounded-full border bg-white px-3 py-1.5">Plan {tenant.plan} · {tenant.active ? "Aktif" : "Nonaktif"}</span>}
            <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-emerald-700">Akses {isParticipant ? "Terbatas" : "Tenant"}</span>
          </div>
        </div>

        {/* Profil Akun */}
        <Card className="mt-6">
          <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><ShieldCheck className="h-4 w-4 text-violet-600" /> Profil Akun</CardTitle></CardHeader>
          <CardContent className="grid gap-3 text-xs sm:grid-cols-3">
            <div><div className="text-slate-500">Username</div><div className="font-semibold">{session.username}</div></div>
            <div><div className="text-slate-500">Nama</div><div className="font-semibold">{session.name}</div></div>
            <div><div className="text-slate-500">Tenant</div><div className="font-semibold">{tenant?.name ?? "—"} <span className="text-slate-400">({session.tenantId ?? "no tenant"})</span></div></div>
          </CardContent>
        </Card>

        {/* Pauli + IST — untuk semua role */}
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Card className="border-violet-200 bg-gradient-to-br from-violet-600 to-indigo-600 text-white overflow-hidden">
            <div className="mx-3 mt-3 overflow-hidden rounded-2xl border border-white/20 bg-white">
              <img src="/images/pauli.png" alt="Pauli Kraepelin Test" className="h-[140px] w-full object-contain p-2" loading="lazy" />
            </div>
            <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-white">Tes Pauli — 60 menit</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs leading-relaxed text-violet-100">20 interval × 3 menit • Pauligram X=Interval Y=Pencapaian • 9 skor turunan • Norma PANDUAN-PAULI-TERPADU</p>
              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm" className="rounded-full bg-white text-violet-700 hover:bg-violet-50"><Link href="/assessment/pauli/session">Mulai Tes</Link></Button>
                <Button asChild size="sm" variant="outline" className="rounded-full border-white/30 bg-white/10 text-white hover:bg-white/20"><Link href="/assessment/pauli/report?demo=1">Lihat Laporan Demo</Link></Button>
                <Button asChild size="sm" variant="outline" className="rounded-full border-white/30 bg-white/10 text-white hover:bg-white/20"><Link href="/assessment/pauli/analyze">Input Manual</Link></Button>
              </div>
              {pauliAssessment && <div className="text-[11px] text-violet-200">Asesmen: {pauliAssessment.name} · {pauliAssessment.status}</div>}
            </CardContent>
          </Card>
          <Card className="border-indigo-200 bg-gradient-to-br from-indigo-600 to-violet-600 text-white overflow-hidden">
            <div className="mx-3 mt-3 overflow-hidden rounded-2xl border border-white/20 bg-white">
              <img src="/images/ist-intelligenz.png" alt="IST Intelligenz Struktur Test" className="h-[140px] w-full object-contain p-2" loading="lazy" />
            </div>
            <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-white">Tes IST — {isTrial ? "45 soal trial" : "71 menit"}</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs leading-relaxed text-violet-100">
                {isTrial ? "45 soal trial (5 per subtes) • 9 subtes SE/WA/AN/GE/RA/ZR/FA/WU/ME • versi 1.0-trial — Versi penuh 176 soal untuk tenant berlisensi" : "176 soal • 9 subtes SE/WA/AN/GE/RA/ZR/FA/WU/ME • 71 menit bersih • Norma RW→SW (100±10)"}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm" className="rounded-full bg-white text-violet-700 hover:bg-violet-50"><Link href="/assessment/ist-amthauer/session">{isTrial ? "Mulai Trial IST" : "Mulai IST"}</Link></Button>
                <Button asChild size="sm" variant="outline" className="rounded-full border-white/30 bg-white/10 text-white hover:bg-white/20"><Link href="/assessment/ist-amthauer">Lihat Panduan</Link></Button>
              </div>
              {istAssessment ? <div className="text-[11px] text-violet-200">Asesmen: {istAssessment.name} · {istAssessment.status}{isTrial ? " · trial 1.0-trial" : ""}</div> : <div className="text-[11px] text-violet-200">IST belum tersedia — hubungi superadmin untuk publish versi 1.0 / 1.0-trial</div>}
              {istResults.length > 0 && <div className="text-[11px] text-violet-200">{istResults.length} hasil IST tersimpan — <Link href="/dashboard/reports" className="underline">lihat laporan</Link></div>}
            </CardContent>
          </Card>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><Award className="h-4 w-4 text-violet-600" /> Laporan Pauli Anda</CardTitle></CardHeader>
            <CardContent className="text-xs text-slate-600">
              {isDemo ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                  <div className="font-semibold text-amber-800">Mode Preview — Akun Demo</div>
                  <div className="mt-1 leading-relaxed">Akun demo hanya menampilkan <b>preview</b> Pauli (data deterministik), bukan hasil tes & laporan asesmen lain yang tersimpan.</div>
                  <Button asChild size="sm" className="mt-2 rounded-full"><Link href="/assessment/pauli/report?demo=1">Lihat Preview</Link></Button>
                </div>
              ) : pauliResults.length === 0 ? (
                <span>Belum ada laporan Pauli — kerjakan tes atau lihat demo.</span>
              ) : (
                <div className="space-y-1">
                  {pauliResults.slice(0,3).map((r)=> <div key={r.id} className="flex justify-between border-b py-1"><span>{r.classification ?? "-"} · {r.rawScore?.toLocaleString("id-ID")}</span><Link href={`/assessment/pauli/report?resultId=${r.id}`} className="text-violet-700 underline">Lihat</Link></div>)}
                </div>
              )}
              {!isDemo && (
                <div className="mt-3 flex gap-2">
                  <Button asChild size="sm" variant="outline" className="rounded-full"><Link href="/dashboard/reports">Daftar Laporan</Link></Button>
                  <Button asChild size="sm" variant="ghost" className="rounded-full"><Link href="/assessment/pauli/report?demo=1">Demo</Link></Button>
                </div>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><Building2 className="h-4 w-4 text-violet-600" /> {isAdmin ? "Ringkasan Tenant" : "Akses Cepat"}</CardTitle></CardHeader>
            <CardContent className="text-xs">
              {isAdmin && tenant ? (
                <div className="space-y-2">
                  <div className="flex justify-between border-b py-1"><span className="text-slate-500">Anggota</span><span className="font-semibold flex items-center gap-1"><Users className="h-3 w-3" /> {tenantUsers ?? "-"}</span></div>
                  <div className="flex justify-between border-b py-1"><span className="text-slate-500">Sesi Tenant</span><span className="font-semibold">{tenantSessions.length} terbaru</span></div>
                  <div className="flex justify-between border-b py-1"><span className="text-slate-500">Plan</span><span className="font-semibold">{tenant.plan}</span></div>
                  <Link href="/organization" className="mt-2 flex rounded-xl border px-3 py-2 hover:bg-violet-50">Kelola Tenant →</Link>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link href="/assessment" className="rounded-xl border px-3 py-2 hover:bg-violet-50">Katalog Asesmen →</Link>
                  <Link href="/assessment/pauli" className="rounded-xl border px-3 py-2 hover:bg-violet-50">Panduan Pauli →</Link>
                  <Link href="#results" className="rounded-xl border px-3 py-2 hover:bg-violet-50">Riwayat Hasil →</Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* ADMIN: Monitoring Tenant */}
        {isAdmin && tenant && (
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Clock className="h-4 w-4" /> Sesi Tenant Terbaru</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm">
                {tenantSessions.length===0 && <div className="text-slate-500">Belum ada sesi tenant</div>}
                {tenantSessions.map(s=> <div key={s.id} className="flex justify-between border-b py-2"><span className="truncate">{(s as unknown as {user:{name:string}}).user?.name ?? s.userId} · {s.assessmentVersion.assessment.name} · {s.status}</span><span className="text-slate-500">{s.progress}%</span></div>)}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><FileCheck className="h-4 w-4" /> Hasil Pauli Tenant</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm">
                {tenantResults.length===0 && <div className="text-slate-500">Belum ada hasil Pauli tenant</div>}
                {tenantResults.map(r=> <div key={r.id} className="flex justify-between border-b py-2"><span>{(r as unknown as {user:{name:string}}).user?.name ?? r.userId} · {r.rawScore?.toLocaleString("id-ID")} · {r.classification ?? "-"}</span><span className="text-slate-500">{new Date(r.generatedAt).toLocaleDateString("id-ID")}</span></div>)}
              </CardContent>
            </Card>
          </div>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Clock className="h-4 w-4" /> Sesi Terbaru (Saya)</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              {isDemo ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs">Preview — sesi tidak disimpan untuk akun demo. <Link href="/assessment/pauli/session" className="text-violet-700 underline">Coba Tes Pauli</Link></div>
              ) : sessions.length===0 ? (
                <div className="text-slate-500">Belum ada sesi</div>
              ) : (
                sessions.map(s=> <div key={s.id} className="flex justify-between border-b py-2"><span className="truncate">{s.assessmentVersion.assessment.name} · {s.status} · {s.progress}%</span><Link href={`/results/${s.id}`} className="text-slate-600 underline">view</Link></div>)
              )}
            </CardContent>
          </Card>
          <Card id="results">
            <CardHeader><CardTitle className="flex items-center gap-2"><Award className="h-4 w-4" /> Hasil (Saya)</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              {isDemo ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs">Preview — hasil tidak disimpan untuk akun demo. <Link href="/assessment/pauli/report?demo=1" className="text-violet-700 underline">Lihat Preview Pauli</Link></div>
              ) : results.length===0 ? (
                <div className="text-slate-500">Belum ada hasil</div>
              ) : (
                results.map(r=> <div key={r.id} className="flex justify-between border-b py-2"><span className="truncate">{r.assessmentVersion.assessment.name} · {r.rawScore} · {r.classification ?? "-"}</span><Link href={`/results/${r.id}`} className="text-slate-900 font-medium">Detail →</Link></div>)
              )}
            </CardContent>
          </Card>
        </div>
        <div className="mt-6 flex gap-2">
          <Button asChild><Link href="/assessment">Jelajahi Asesmen</Link></Button>
          <form action="/api/auth/logout" method="post"><Button variant="outline" type="submit">Keluar</Button></form>
        </div>
    </div>
  );
}
