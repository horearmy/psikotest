import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Card, CardContent } from "@/components/ui/card";
import { getRecommendations, explainResult } from "@/features/recommendation/engine";
import { ResultScore } from "@/components/result/result-score";
import { ScoreChart } from "@/components/result/score-chart";
import { StrengthCard } from "@/components/result/strength-card";
import { DevelopmentCard } from "@/components/result/development-card";
import { RecommendationCard } from "@/components/result/recommendation-card";
import { ValidityCard } from "@/components/result/validity-card";
import { AssessmentMetadata } from "@/components/result/assessment-metadata";
import { ShareResult } from "@/components/result/share-result";
import { EPPSAnswerSheet } from "@/components/assessment/epps/EPPSAnswerSheet";
import { EPPSReport } from "@/components/assessment/epps/EPPSReport";
import { ISTProfessionalReport } from "@/components/assessment/ist/ISTProfessionalReport";
import { DownloadPdfButton } from "@/components/result/download-pdf-button";
import { isTrialTenant } from "@/lib/tenant-limits";

export default async function ResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session) redirect("/login");
  const result = await prisma.result.findUnique({
    where: { id },
    include: {
      assessmentVersion: { include: { assessment: true } },
      dimensions: { include: { dimension: true } },
      session: { include: { user: true, assessmentVersion: { include: { sections: { include: { questions: true } } } } } },
    },
  });
  const isSuperAdmin = session.role === "SUPER_ADMIN";
  const isTenantAdmin = session.role === "ADMIN" && result?.session?.tenantId === session.tenantId;
  if (!result || (result.userId !== session.id && !isSuperAdmin && !isTenantAdmin)) redirect("/dashboard");
  const tenant = session.tenantId ? await prisma.tenant.findUnique({ where: { id: session.tenantId } }) : null;
  const isTrial = isTrialTenant(tenant);
  const isFree = tenant?.plan === "FREE" || isTrial;
  const isFreeEpps = isFree && result.assessmentVersion.assessment.code === "EPPS";
  const isFreeIstTrial = isFree && result.assessmentVersion.assessment.code === "IST_AMTHAUER" && (result.assessmentVersion.version === "1.0-trial" || result.session.assessmentVersion.version === "1.0-trial");
  if (isFreeEpps) {
    return (
      <div className="flex min-h-screen flex-col bg-[#f3f9f6]">
        <SiteHeader />
        <main className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-12">
          <div className="rounded-3xl border border-amber-200 bg-white p-8 text-center shadow">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600">🔒</div>
            <h1 className="mt-4 text-xl font-bold">Laporan EPPS Terkunci</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">Akun FREE dapat mengerjakan 225 soal EPPS, tetapi laporan lengkap 15 skala + persentil + interpretasi hanya untuk tenant terdaftar (PRO/ENTERPRISE). Upgrade untuk membuka laporan.</p>
            <a href="/pricing" className="mt-4 inline-flex rounded-full bg-green-600 px-6 py-2 text-sm font-medium text-white">Upgrade ke PRO</a>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }
  if (isFreeIstTrial) {
    const trialScore = result.rawScore ?? 0;
    const trialMax = 45;
    const trialPercent = Math.round((trialScore / trialMax) * 100);
    return (
      <div className="flex min-h-screen flex-col bg-[#f3f9f6]">
        <SiteHeader />
        <main className="w-full flex-1 px-4 py-6 sm:px-6">
          <div className="mx-auto w-full max-w-4xl">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-medium text-amber-800"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-500 text-white">!</span> Mode Trial — Laporan Terbatas</div>
              <a href="/pricing" className="rounded-full bg-green-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-green-700">Upgrade ke PRO untuk laporan lengkap →</a>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
              <div className="space-y-4">
                <Card className="rounded-2xl border-green-200">
                  <CardContent className="p-6 text-center">
                    <div className="text-xs font-semibold tracking-widest text-green-600">SKOR TRIAL (45 soal)</div>
                    <div className="mt-1 text-4xl font-black tracking-tight">{trialScore} <span className="text-lg font-normal text-slate-400">/ {trialMax}</span></div>
                    <div className="mt-1 text-sm font-medium text-slate-600">{result.classification ?? "Selesai"} • {trialPercent}%</div>
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100"><div className="h-2 rounded-full bg-gradient-to-r from-emerald-600 to-teal-700" style={{ width: `${trialPercent}%` }} /></div>
                    <div className="mt-2 text-xs text-slate-500">45 soal trial (5 per subtes) • Hasil trial tetap valid sebagai preview, bukan diagnosis</div>
                  </CardContent>
                </Card>

                <Card className="rounded-2xl">
                  <CardContent className="p-4">
                    <div className="text-sm font-semibold">Ringkasan Trial</div>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">Kamu telah menyelesaikan 45 soal trial IST. Skor di atas adalah preview terbatas. Laporan lengkap 176 soal (9 subtes penuh), profil SW, dan interpretasi detail hanya untuk tenant PRO/ENTERPRISE.</p>
                    <div className="mt-3 rounded-xl bg-green-50 p-3 text-xs leading-relaxed text-green-700 border border-green-200">
                      Jika ingin laporan lengkap 176 soal + histori + verifiable hash, silakan berlangganan paket PRO.
                    </div>
                  </CardContent>
                </Card>

                <div className="relative overflow-hidden rounded-2xl border border-green-100 bg-white p-6">
                  <div className="absolute inset-0 bg-white/70 backdrop-blur-sm flex items-center justify-center p-6">
                    <div className="rounded-2xl border border-amber-200 bg-white p-6 text-center shadow-lg max-w-sm">
                      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-600">🔒</div>
                      <div className="mt-2 text-sm font-bold">Laporan Lengkap Terkunci</div>
                      <div className="mt-1 text-xs leading-relaxed text-slate-600">Profil SW, grafik 9 subtes, interpretasi, dan rekomendasi hanya untuk PRO. Trial hanya menampilkan skor ringkas.</div>
                      <a href="/pricing" className="mt-3 inline-flex rounded-full bg-green-600 px-5 py-2 text-xs font-semibold text-white">Berlangganan PRO →</a>
                    </div>
                  </div>
                  <div className="opacity-30 blur-[2px] pointer-events-none">
                    <h3 className="font-semibold">Profil Lengkap (Preview Terkunci)</h3>
                    <div className="mt-3 h-32 rounded-xl bg-slate-100" />
                    <div className="mt-3 h-20 rounded-xl bg-slate-100" />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <Card className="rounded-2xl">
                  <CardContent className="p-4 text-center">
                    <div className="text-xs font-semibold tracking-widest text-green-600">TRIAL INFO</div>
                    <div className="mt-2 text-sm font-medium">{result.assessmentVersion.assessment.name}</div>
                    <div className="text-xs text-slate-500">Versi: {result.assessmentVersion.version} • 45 soal</div>
                    <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-left">
                      <div>Peserta: <b>{session.name}</b></div>
                      <div>ID: <span className="font-mono">PST-TRIAL-{result.id.slice(0, 8).toUpperCase()}</span></div>
                      <div>Tanggal: {new Date(result.generatedAt).toLocaleDateString("id-ID")}</div>
                    </div>
                    <a href="/pricing" className="mt-3 inline-flex w-full justify-center rounded-full bg-green-600 px-4 py-2 text-xs font-semibold text-white">Ingin lengkap? Berlangganan</a>
                  </CardContent>
                </Card>
                <Card className="rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 p-4 text-white">
                  <div className="text-sm font-bold">Upgrade ke PRO</div>
                  <div className="mt-1 text-xs text-green-100">Buka 176 soal penuh, 9 subtes, SW 100±10, dan laporan verifiable dengan hash QR.</div>
                  <a href="/pricing" className="mt-3 inline-flex rounded-full bg-white px-4 py-1.5 text-xs font-bold text-green-700">Lihat Paket →</a>
                </Card>
              </div>
            </div>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const totalQuestions = result.session.assessmentVersion.sections.reduce((a, s) => a + s.questions.length, 0);
  const answered = result.session.progress ? Math.round((result.session.progress / 100) * totalQuestions) : result.dimensions.reduce((a, d) => a + d.rawScore, 0);
  const isEPPS = result.assessmentVersion.assessment.code === "EPPS";
  function validityText(c?: { validity?: string; consistency?: number }) {
    if (!c) return "pending";
    return c.validity ?? (c.consistency != null && c.consistency < 10 ? "MERAGUKAN" : "DAPAT_DIINTERPRETASI");
  }
  if (isEPPS) {
    const answers = await prisma.answer.findMany({ where: { sessionId: result.sessionId }, orderBy: { question: { sequence: "asc" } }, include: { question: true } });
    const eppsAnswers = answers.map((a) => ({ item_no: (a.question as unknown as { sequence: number }).sequence, selected: (a.response as unknown as string) as "A" | "B", answered_at: a.answeredAt.toISOString() }));
    const eppsMeta = (result.metadata as unknown as { epps?: { r?: Record<string, number>; c?: Record<string, number>; profile?: Record<string, string>; consistency?: number; validity?: string } })?.epps;
    const scales = result.dimensions.map((d) => ({ code: d.dimension.code, name: d.dimension.name, raw: d.rawScore, percentile: d.percentile, category: d.category, r: eppsMeta?.r?.[d.dimension.code] ?? null, c: eppsMeta?.c?.[d.dimension.code] ?? null, profile: eppsMeta?.profile?.[d.dimension.code] as "+" | "-" | "0" | null ?? null }));
    const consistency = (result.metadata as unknown as { epps?: { consistency?: number; validity?: string } })?.epps;
    const eppsScales = scales.length ? scales : ["ACH","DEF","ORD","EXH","AUT","AFF","INT","SUC","DOM","ABA","NUR","CHG","END","HET","AGG"].map((c) => ({ code: c, name: c, raw: null, percentile: null, category: null, r: eppsMeta?.r?.[c] ?? null, c: eppsMeta?.c?.[c] ?? null, profile: eppsMeta?.profile?.[c] as "+" | "-" | "0" | null ?? null }));
    return (
      <div className="flex min-h-screen flex-col bg-[#f3f9f6]">
        <SiteHeader />
        <main className="w-full flex-1 px-4 py-6 sm:px-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-xl font-bold">Laporan EPPS — 225 Item</h1>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-green-600 px-3 py-1 text-xs text-white">{result.assessmentVersion.assessment.name} • {validityText(consistency)}</span>
              <DownloadPdfButton resultId={result.id} label="Unduh PDF" />
            </div>
          </div>
          <EPPSAnswerSheet answers={eppsAnswers} participant={{ name: session.name, testDate: new Date(result.generatedAt).toLocaleDateString("id-ID"), testId: result.id }} />
          <div className="mt-6">
            <EPPSReport participant={{ name: session.name, testDate: new Date(result.generatedAt).toLocaleDateString("id-ID"), testId: result.id }} instrument={{ name: result.assessmentVersion.assessment.name, version: result.assessmentVersion.version, scoringKeyVersion: (result.methodologySnapshot as { scoringVersion?: string })?.scoringVersion, normVersion: (result.methodologySnapshot as { normVersion?: string })?.normVersion }} consistency={consistency ? { score: consistency.consistency ?? null, status: consistency.validity ?? "pending", pairsChecked: 15 } : undefined} scales={eppsScales} total={eppsScales.reduce((a, s) => a + (s.raw ?? 0), 0)} />
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }
  const isIST = result.assessmentVersion.assessment.code === "IST_AMTHAUER" || result.assessmentVersion.assessment.code === "IST";
  if (isIST) {
    const istMeta = result.metadata as { needsReview?: boolean; pendingReviewCount?: number };
    const pendingGe = istMeta?.needsReview ? (istMeta.pendingReviewCount ?? 0) : 0;
    return (
      <div className="flex min-h-screen flex-col bg-[#f3f9f6]">
        <SiteHeader />
        <main className="w-full flex-1 px-4 py-6 sm:px-6">
          <div className="mx-auto w-full max-w-5xl">
            {pendingGe > 0 && (
              <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                <span className="font-semibold">Menunggu review manusia untuk {pendingGe} jawaban GE.</span> Hasil sementara ditampilkan — skor GE (0/1/2) akan final diinput oleh reviewer dan laporan akan diperbarui.
              </div>
            )}
            <ISTProfessionalReport
              result={result as never}
              dimensions={result.dimensions as never}
              session={result.session as never}
              participant={{ name: session.name, id: `PST-${result.id.slice(0, 8).toUpperCase()}` }}
              assessment={{ name: result.assessmentVersion.assessment.name, code: result.assessmentVersion.assessment.code, version: result.assessmentVersion.version }}
            />
            <div className="mt-6 flex justify-center gap-2">
              <DownloadPdfButton resultId={result.id} label="Unduh PDF Profesional" className="px-6 py-2" />
              <a href="/dashboard" className="rounded-full border bg-white px-6 py-2 text-sm">Kembali ke Dashboard</a>
            </div>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }
  const strengths = result.classification === "Average-High" ? ["Kemampuan analitis baik", "Cepat memahami pola", "Problem solving kuat"] : [];
  const developments = result.classification === "Low" ? ["Perlu latihan pola rutin", "Tingkatkan kecepatan pemrosesan"] : ["Konsistensi pada soal kompleks"];
  const recommendations = result.dimensions.flatMap((d) => getRecommendations(d.dimension.code, d.rawScore, d.category));

  return (
    <div className="flex min-h-screen flex-col bg-[#f3f9f6]">
      <SiteHeader />
      <main className="w-full flex-1 px-4 py-6 sm:px-6">
        <div className="sticky top-[68px] z-10 -mx-4 mb-6 flex gap-2 overflow-x-auto border-b border-green-100 bg-white/80 px-4 py-2 backdrop-blur sm:mx-0 sm:rounded-full sm:border sm:px-2">
          <a href="#ringkasan" className="rounded-full bg-green-600 px-3 py-1.5 text-xs font-medium text-white">Ringkasan</a>
          <a href="#skor" className="rounded-full px-3 py-1.5 text-xs hover:bg-green-50">Skor</a>
          <a href="#analisis" className="rounded-full px-3 py-1.5 text-xs hover:bg-green-50">Analisis</a>
          <a href="#rekomendasi" className="rounded-full px-3 py-1.5 text-xs hover:bg-green-50">Rekomendasi</a>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
          <div className="space-y-6">
            <ResultScore score={result.rawScore} category={result.classification} instrument={result.assessmentVersion.assessment.name} />

            <div className="grid gap-4 sm:grid-cols-2">
              <ShareResult resultId={result.id} title={`${result.assessmentVersion.assessment.name} — ${result.classification ?? ""}`} />
              <div className="rounded-2xl border border-green-100 bg-white p-4 text-center">
                <div className="text-xs font-semibold tracking-widest text-green-600">STANDARD SCORE</div>
                <div className="mt-1 text-2xl font-bold">{result.standardScore ?? "-"}</div>
                <div className="text-xs text-slate-500">Percentile {result.percentile ?? "-"}</div>
              </div>
            </div>

            <section id="ringkasan" className="rounded-2xl border border-green-100 bg-white p-6">
              <h2 className="text-lg font-semibold">Ringkasan</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{explainResult(result.rawScore ?? 0, result.classification)} {result.dimensions[0]?.interpretation ?? ""}</p>
            </section>

            <section id="skor" className="rounded-2xl border border-green-100 bg-white p-6">
              <h2 className="text-lg font-semibold">Profil Kemampuan</h2>
              <div className="mt-4">
                <ScoreChart data={result.dimensions.map((d) => ({ label: `${d.dimension.name} (${d.dimension.code})`, value: d.rawScore, max: 5 }))} />
              </div>
            </section>

            <div className="grid gap-4 sm:grid-cols-2">
              <StrengthCard items={strengths} />
              <DevelopmentCard items={developments} />
            </div>

            <section id="rekomendasi">
              <RecommendationCard items={recommendations} />
            </section>

            <div className="rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 p-6 text-white">
              <h3 className="font-semibold">Ingin memahami lebih mendalam?</h3>
              <p className="mt-1 text-sm text-green-100">Lihat laporan lengkap dengan methodology snapshot & validitas.</p>
              <div className="mt-3">
                <DownloadPdfButton resultId={result.id} label="Lihat Laporan Lengkap" variant="outline" className="bg-white text-green-700 hover:bg-green-50" />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <section id="analisis" className="space-y-4">
              <ValidityCard total={totalQuestions || 5} answered={answered || result.dimensions[0]?.rawScore || 0} duration={result.session.expiresAt ? `${Math.round((new Date(result.session.expiresAt).getTime() - new Date(result.session.startedAt).getTime()) / 60000)} menit` : undefined} />
              <AssessmentMetadata
                data={{
                  name: result.assessmentVersion.assessment.name,
                  participant: session.name,
                  idPeserta: `PST-2026-${result.id.slice(0, 8).toUpperCase()}`,
                  instrument: result.assessmentVersion.assessment.code,
                  tanggal: new Date(result.generatedAt).toLocaleDateString("id-ID"),
                  durasi: result.session.completedAt ? `${Math.round((new Date(result.session.completedAt).getTime() - new Date(result.session.startedAt).getTime()) / 60000)} menit` : "-",
                  status: result.session.status,
                }}
              />
              <Card className="rounded-2xl">
                <CardContent className="p-4 text-xs">
                  <div className="font-semibold">Report ID: {result.id}</div>
                  <div className="text-slate-500">Generated {new Date(result.generatedAt).toLocaleString("id-ID")}</div>
                  <div className="mt-2 rounded-xl bg-amber-50 p-3 text-amber-800">Skor bukan diagnosis. Methodology: {(result.methodologySnapshot as { scoringVersion?: string })?.scoringVersion ?? "-"}</div>
                </CardContent>
              </Card>
            </section>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
