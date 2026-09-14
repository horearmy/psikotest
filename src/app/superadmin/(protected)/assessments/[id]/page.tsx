import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { QuestionManager } from "./question-manager";
import { CloneVersionButton } from "./clone-version";
import { VersionActions } from "./version-actions";
import { IST_CONFIG } from "@/lib/assessment/ist/config";
import { FileText, Layers, Clock, ArrowLeft, Sparkles, BarChart3, Settings } from "lucide-react";
import { EppsAdminClient } from "../epps/epps-admin-client";
import { AnswerKeyClient } from "./answer-key-client";

export default async function AssessmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const assessment = await prisma.assessment.findUnique({
    where: { id },
    include: { category: true, tenant: true, versions: { orderBy: { createdAt: "desc" }, include: { sections: true, _count: { select: { questions: true } } } } },
  });
  if (!assessment) return <div className="p-6">Assessment tidak ditemukan</div>;

  const draftVersion = assessment.versions.find((v) => v.status === "DRAFT" || v.status === "REVISION_REQUESTED") ?? assessment.versions[0];
  const currentPublished = assessment.versions.find((v) => v.id === assessment.currentVersionId);
  const sections = draftVersion ? await prisma.assessmentSection.findMany({ where: { versionId: draftVersion.id }, orderBy: { sequence: "asc" } }) : [];
  const questions = draftVersion ? await prisma.question.findMany({ where: { versionId: draftVersion.id }, include: { options: { orderBy: { sequence: "asc" } }, section: true }, orderBy: [{ sectionId: "asc" }, { sequence: "asc" }] }) : [];
  const isIST = assessment.code === "IST_AMTHAUER" || assessment.code === "IST";
  const istNorms = isIST && draftVersion ? await prisma.normTable.findMany({ where: { versionId: draftVersion.id }, orderBy: { rawScore: "asc" } }) : [];
  const istDimensions = isIST && draftVersion ? await prisma.dimension.findMany({ where: { versionId: draftVersion.id }, orderBy: { sequence: "asc" } }) : [];
  const istScoringRules = isIST && draftVersion ? await prisma.scoringRule.findMany({ where: { versionId: draftVersion.id }, orderBy: { dimensionCode: "asc" } }) : [];
  const normBySubtest = isIST ? istNorms.reduce<Record<string, number>>((acc, n) => { const k = (n.population ?? "UNKNOWN").toUpperCase(); acc[k] = (acc[k] ?? 0) + 1; return acc; }, {}) : {};
  const totalQuestions = questions.length;
  const totalSections = sections.length;

  return (
    <div className="space-y-6">
      <Link href="/superadmin/assessments" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-green-700">
        <ArrowLeft className="h-4 w-4" /> Kembali ke Assessments
      </Link>

      {/* Header */}
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-green-950 via-emerald-950 to-teal-950 p-6 text-white sm:p-8">
        <div className="absolute -right-10 -top-10 h-[300px] w-[300px] rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 h-[200px] w-[200px] rounded-full bg-green-500/20 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-green-700 shadow-lg">
              <FileText className="h-6 w-6" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight">{assessment.name}</h1>
                <span className="text-sm text-green-200">({assessment.code})</span>
                <Badge className={`rounded-full ${assessment.status === "PUBLISHED" ? "bg-emerald-400 text-emerald-950" : assessment.status === "DRAFT" ? "bg-amber-400 text-amber-900" : "bg-white/20 text-white"}`}>{assessment.status}</Badge>
              </div>
              <p className="text-sm text-green-200">{assessment.domain} • {assessment.category?.name ?? "-"} • Tenant: {assessment.tenant?.slug ?? "-"} • {assessment.versions.length} versi</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">Current: {currentPublished ? `${currentPublished.version} (${currentPublished.status})` : "— belum ada"}</span>
                <span className="rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">{totalSections} Seksi • {totalQuestions} Soal</span>
              </div>
              <p className="mt-2 max-w-2xl text-xs leading-relaxed text-green-200/80">Draft = masih diedit (bisa tambah soal). Publish = immutable & muncul di katalog publik. Current published: {currentPublished ? `${currentPublished.version} (${currentPublished.status})` : "— belum ada"}</p>
            </div>
          </div>
          <Button asChild variant="outline" size="sm" className="rounded-full border-white/20 bg-white/10 text-white hover:bg-white/20">
            <Link href="/superadmin/assessments">Kembali</Link>
          </Button>
        </div>
      </div>

      {/* KPI */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-green-100">
              <Layers className="h-4 w-4" /> Versi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{assessment.versions.length}</div>
            <div className="mt-1 text-xs text-green-200">{assessment.versions.filter((v) => v.status === "PUBLISHED").length} published • {assessment.versions.filter((v) => v.status === "DRAFT").length} draft</div>
          </CardContent>
        </Card>
        <Card className="border-green-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-green-100 text-green-600"><Settings className="h-4 w-4" /></span>
              Seksi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalSections}</div>
            <div className="mt-1 text-xs text-slate-500">Per subtes • timer {totalSections ? `${Math.round(sections.reduce((a, s) => a + (s.timeLimitSeconds ?? 0), 0) / 60)}′ total` : "belum set"}</div>
          </CardContent>
        </Card>
        <Card className="border-teal-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-teal-100 text-teal-600"><BarChart3 className="h-4 w-4" /></span>
              Soal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalQuestions}</div>
            <div className="mt-1 text-xs text-slate-500">Di draft aktif ({draftVersion?.version ?? "-"})</div>
          </CardContent>
        </Card>
      </div>

      {assessment.code === "EPPS" && (
        <Card className="rounded-2xl border-green-200 bg-gradient-to-br from-green-50/60 to-teal-50/40 shadow-sm">
          <CardHeader><CardTitle className="flex items-center gap-2 text-green-700"><span className="flex h-7 w-7 items-center justify-center rounded-xl bg-green-600 text-white"><FileText className="h-4 w-4" /></span> EPPS — 225 Pasang A/B — Modul Terbaru</CardTitle></CardHeader>
          <CardContent><EppsAdminClient /></CardContent>
        </Card>
      )}

      {(isIST || assessment.code === "EPPS") && <AnswerKeyClient assessmentId={assessment.id} />}

      {isIST && (
        <Card className="rounded-2xl border-green-200 bg-gradient-to-br from-green-50/60 to-teal-50/40 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-700">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-green-600 text-white"><Sparkles className="h-4 w-4" /></span>
              IST — 9 Subtes (72 menit bersih) — Modul Terbaru <span className="ml-2 text-[11px] font-normal text-green-500">v{IST_CONFIG.version}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 sm:grid-cols-3">
              {IST_CONFIG.subtests.map((s) => {
                const dimOk = istDimensions.some((d) => d.code === s.code);
                const ruleOk = istScoringRules.some((r) => r.dimensionCode === s.code);
                const normCount = normBySubtest[s.code] ?? 0;
                const sec = sections.find((x) => x.name.includes(s.code));
                return (
                  <div key={s.code} className="rounded-2xl border bg-white p-3 text-xs shadow-sm transition hover:border-green-200 hover:shadow">
                    <div className="flex justify-between font-bold">{s.code} — {s.name} <span className={`text-[10px] ${dimOk && ruleOk ? "text-emerald-600" : "text-amber-600"}`}>{dimOk && ruleOk ? "●" : "○"}</span></div>
                    <div className="text-slate-500">{s.items} soal · {Math.round(s.durationSeconds / 60)}′{sec?.timeLimitSeconds ? ` (section ${sec.timeLimitSeconds}s ✓)` : " (timer belum set)"} · {s.scoring === "rubric_0_1_2" ? "0/1/2 GE rubrik" : "0/1 dikotomis"}</div>
                    {s.code === "ME" && <div className="text-[11px] text-amber-600">180s hafal + 360s jawab</div>}
                    <div className="mt-1 text-[11px] text-slate-400">Norm RW→SW: {normCount} baris {normCount === 0 && "(perlu isi, population=SE/WA/...)"} · Dim {dimOk ? "✓" : "×"} · Scoring {ruleOk ? "✓" : "×"}</div>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-3 text-xs">
              <div className="rounded-2xl border bg-white p-3 shadow-sm"><div className="font-semibold">Scoring</div><div className="text-slate-600">8 subtes 0/1, GE 0/1/2 rubrik → <code className="rounded bg-slate-100 px-1">HumanReviewTask</code> bila tanpa rubrik. RW per subtes, SW via NormTable (mean 100 SD10). D=(GE+RA)-(AN+ZR) Festigung/Flex, M/W = (WA+GE) vs (SE+AN).</div></div>
              <div className="rounded-2xl border bg-white p-3 shadow-sm"><div className="font-semibold">Norma (RW→SW)</div><div className="text-slate-600">{istNorms.length} baris total — kelompok per subtes via <code className="rounded bg-slate-100 px-1">population</code>=SE/WA/... Simpan <code className="rounded bg-slate-100 px-1">standardScore</code>=SW, <code className="rounded bg-slate-100 px-1">rawScore</code>=RW. Strata usia/pendidikan via <code className="rounded bg-slate-100 px-1">educationGroup/ageBand</code>. {istNorms.length === 0 && "Belum ada — gunakan form Norma IST per-subtes di bawah."}</div></div>
              <div className="rounded-2xl border bg-white p-3 shadow-sm"><div className="font-semibold">Engine</div><div className="text-slate-600"><code className="rounded bg-slate-100 px-1">src/lib/assessment/ist/config.ts</code> durations + <code className="rounded bg-slate-100 px-1">engine.ts:scoreIST</code> (D, M/W, SEM=null). 176 soal, dims {istDimensions.map((d) => d.code).join(", ")}, rules {istScoringRules.length}.</div></div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="rounded-2xl border-green-100 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-slate-900 text-white"><Clock className="h-4 w-4" /></span>
            Versions — Draft vs Publish {isIST && <span className="ml-2 text-xs font-normal text-green-600">• IST multi-paket: {assessment.versions.filter(v=>v.status==="PUBLISHED" && v.version!=="1.0-trial").length} paket published (1.1/1.2/1.3)</span>}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-3 rounded-2xl bg-green-50 p-3 text-xs leading-relaxed text-green-700">
            <strong>DRAFT</strong> = versi kerja, bisa tambah/edit soal & section. <strong>PUBLISHED</strong> = versi final immutable, otomatis jadi <code className="rounded bg-white px-1">currentVersionId</code> dan tampil di katalog publik <code className="rounded bg-white px-1">/assessment</code> & bisa dipakai untuk sesi. Alur: <code className="rounded bg-white px-1">DRAFT → REVIEW → APPROVED → PUBLISHED → ARCHIVED</code>. Publish butuh <code className="rounded bg-white px-1">APPROVED</code> + validasi (ada section & soal, tidak ada duplicate sequence).
            {isIST && <span className="mt-1 block text-green-600">IST: <b>Multi-versi</b> — selain <code className="rounded bg-white px-1">1.0-trial</code> 45 soal (5/subtes) untuk FREE, ada {assessment.versions.filter(v=>v.status==="PUBLISHED" && v.version!=="1.0-trial").length} paket penuh 176 soal (1.1,1.2,1.3) dengan urutan acak per subtes. Peserta baru dapat paket acak (round-robin by attempt) sehingga tidak hanya 1 paket. <code className="rounded bg-white px-1">currentVersionId</code> tetap 1.1, tapi sesi IST akan random.</span>}
          </div>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2.5 font-medium">Version</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 font-medium">Current?</th>
                  <th className="px-3 py-2.5 text-center font-medium">Sections</th>
                  <th className="px-3 py-2.5 text-center font-medium">Questions</th>
                  <th className="px-3 py-2.5 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {assessment.versions.map((v) => (
                  <tr key={v.id} className="border-t transition hover:bg-slate-50/50">
                    <td className="px-3 py-3 font-mono text-xs font-medium">{v.version} {v.id === assessment.currentVersionId && <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">● current</span>}</td>
                    <td className="px-3 py-3"><Badge className={`rounded-full ${v.status === "PUBLISHED" ? "bg-emerald-600 text-white" : v.status === "DRAFT" ? "bg-amber-500 text-white" : v.status === "APPROVED" ? "bg-teal-600 text-white" : "bg-slate-500 text-white"}`}>{v.status}</Badge></td>
                    <td className="px-3 py-3 text-xs">{v.id === assessment.currentVersionId ? <Badge variant="secondary" className="rounded-full bg-emerald-50 text-emerald-700">Ya</Badge> : <span className="text-slate-400">—</span>}</td>
                    <td className="px-3 py-3 text-center font-mono text-sm">{(v as unknown as { sections: unknown[] }).sections?.length ?? v._count.questions > 0 ? 9 : 0}</td>
                    <td className="px-3 py-3 text-center font-mono text-sm">{v._count.questions}</td>
                    <td className="px-3 py-3 text-right"><VersionActions assessmentId={assessment.id} versionId={v.id} status={v.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {draftVersion && (draftVersion.status === "DRAFT" || draftVersion.status === "REVISION_REQUESTED") ? (
        <QuestionManager
          assessmentId={assessment.id}
          versionId={draftVersion.id}
          versionStatus={draftVersion.status}
          sections={sections}
          questions={questions}
          isIST={isIST}
        />
      ) : assessment.versions[0] ? (
        <Card className="rounded-2xl border-green-100 shadow-sm"><CardContent className="flex flex-wrap items-center justify-between gap-4 p-6"><div><div className="font-medium">Assessment sudah published</div><p className="text-sm text-slate-500">Versi published immutable. Clone versi {assessment.versions[0].version} menjadi DRAFT untuk menambahkan soal.</p></div><CloneVersionButton assessmentId={assessment.id} sourceVersionId={assessment.versions[0].id} /></CardContent></Card>
      ) : (
        <Card className="rounded-2xl border-dashed p-8 text-center text-sm text-slate-500">Belum ada version untuk assessment ini.</Card>
      )}
    </div>
  );
}
