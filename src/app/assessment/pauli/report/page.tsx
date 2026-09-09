import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { analyzePauli, intervalsFromPerformances, seededDemoPerformances } from "@/lib/assessment/pauli/engine";
import { buildChartViewModel } from "@/lib/assessment/pauli/chart-adapter";
import { PauliPerformanceChart } from "@/components/assessments/pauli/charts/PauliPerformanceChart";
import { PauliErrorChart, PauliCorrectionChart, PauliSpeedChart, PauliAccuracyChart, PauliDeviationChart, PauliSpeedAccuracyMatrix } from "@/components/assessments/pauli/charts/PauliSecondaryCharts";
import { PauliChartExport } from "@/components/assessments/pauli/charts/PauliChartExport";
import { prisma } from "@/lib/prisma";

export default async function PauliReportPage({
  searchParams,
}: {
  searchParams: Promise<{ correct?: string; attempt?: string; corrections?: string; intervals?: string; demo?: string; seed?: string; pages?: string; resultId?: string }>;
}) {
  const { correct, attempt, corrections, intervals, demo, seed, pages, resultId } = await searchParams;
  const pageCountParam = pages ? Number(pages) : null;
  const totalCorrections = Number(corrections || 0);

  let rawIntervals: Array<{ intervalNumber?: number; performance?: number | null; attempt?: number; correct?: number; wrong?: number | null; corrected?: number | null }> = [];
  try {
    if (intervals) rawIntervals = JSON.parse(decodeURIComponent(intervals));
  } catch {}

  // Laporan hanya untuk tenant terdaftar — demo hanya preview 15 menit, bukan full
  const { getSession: getS0 } = await import("@/lib/auth");
  const _sessionEarly = await getS0().catch(() => null);
  let isDemoMode = demo === "1";
  // Untuk demo, hanya paksa demo jika tidak ada data aktual (agar hasil 15 menit yang baru tetap tampil sebagai preview)
  if (_sessionEarly?.username === "demo" && rawIntervals.length === 0 && !attempt && !resultId) isDemoMode = true;
  const isDemoPreview = _sessionEarly?.username === "demo";
  let performances: Array<number | null> = [];
  let wrongs: Array<number | null> | undefined;
  let correcteds: Array<number | null> | undefined;
  let loadedFromDb = false;
  let loadedResultId: string | null = resultId ?? null;
  if (isDemoMode) loadedResultId = null; // preview tidak pakai resultId
  void loadedResultId; // assigned elsewhere, kept for API

  // Jika resultId ada, load spesifik (dari daftar Laporan)
  if (!isDemoMode && resultId) {
    try {
      const { getSession } = await import("@/lib/auth");
      const s = await getSession().catch(() => null);
      if (s) {
        const { prisma } = await import("@/lib/prisma");
        const res = await prisma.result.findFirst({ where: { id: resultId, userId: s.id } });
        const meta = res?.metadata as { periods?: number[]; wrongPerInterval?: number[]; correctedPerInterval?: number[] } | null;
        if (meta?.periods && Array.isArray(meta.periods) && meta.periods.length === 20) {
          performances = meta.periods as Array<number | null>;
          wrongs = (meta.wrongPerInterval as Array<number | null>) ?? undefined;
          correcteds = (meta.correctedPerInterval as Array<number | null>) ?? undefined;
          loadedFromDb = true;
        }
      }
    } catch {}
  }

  // Jika tidak ada data query dan bukan demo, coba baca data test sebelumnya dari DB (untuk "tidak dapat membaca data test sebelumnya")
  if (!isDemoMode && !loadedFromDb && rawIntervals.length === 0 && !attempt) {
    try {
      const { getSession } = await import("@/lib/auth");
      const s = await getSession().catch(() => null);
      if (s) {
        const { prisma } = await import("@/lib/prisma");
        const latest = await prisma.result.findFirst({
          where: { userId: s.id, assessmentVersion: { assessment: { code: "PAULI" } } },
          orderBy: { generatedAt: "desc" },
        });
        const meta = latest?.metadata as { periods?: number[]; wrongPerInterval?: number[]; correctedPerInterval?: number[] } | null;
        if (latest && meta?.periods && Array.isArray(meta.periods) && meta.periods.length === 20) {
          performances = meta.periods as Array<number | null>;
          wrongs = (meta.wrongPerInterval as Array<number | null>) ?? undefined;
          correcteds = (meta.correctedPerInterval as Array<number | null>) ?? undefined;
loadedFromDb = true;
           // loadedResultId removed - not used for rendering
        } else {
          // akun demo yang belum pernah tes → tampilkan demo agar tidak kosong (sesuai "akun demo tidak dapat melihat laporan")
          isDemoMode = true;
          const sd = seed ? Number(seed) : 42;
          performances = seededDemoPerformances(Number.isFinite(sd) ? sd : 42);
          wrongs = performances.map(() => null);
          correcteds = performances.map(() => null);
        }
      } else {
        isDemoMode = true;
        const sd = seed ? Number(seed) : 42;
        performances = seededDemoPerformances(Number.isFinite(sd) ? sd : 42);
        wrongs = performances.map(() => null);
        correcteds = performances.map(() => null);
      }
    } catch {
      isDemoMode = true;
      const sd = seed ? Number(seed) : 42;
      performances = seededDemoPerformances(Number.isFinite(sd) ? sd : 42);
      wrongs = performances.map(() => null);
      correcteds = performances.map(() => null);
    }
  }

  if (isDemoMode && performances.length === 0) {
    const s = seed ? Number(seed) : 42;
    performances = seededDemoPerformances(Number.isFinite(s) ? s : 42);
    wrongs = performances.map(() => null);
    correcteds = performances.map(() => null);
  } else if (!loadedFromDb && rawIntervals.length > 0) {
    if (rawIntervals[0] && "attempt" in rawIntervals && (rawIntervals[0] as { attempt?: unknown }).attempt !== undefined) {
      performances = rawIntervals.map((r) => (r.attempt != null ? Number(r.attempt) : null));
      wrongs = rawIntervals.map((r) => (r.correct != null && r.attempt != null ? Math.max(0, Number(r.attempt) - Number(r.correct)) : null));
      correcteds = rawIntervals.map(() => null);
    } else {
      performances = rawIntervals.map((r) => (r.performance != null ? Number(r.performance) : null));
      wrongs = rawIntervals.map((r) => (r.wrong != null ? Number(r.wrong) : null));
      correcteds = rawIntervals.map((r) => (r.corrected != null ? Number(r.corrected) : null));
      while (performances.length < 20) {
        performances.push(null);
        if (wrongs) wrongs.push(null);
        if (correcteds) correcteds.push(null);
      }
    }
  } else if (!loadedFromDb) {
    const totalAttempt = Number(attempt || 0);
    const per = Math.ceil(totalAttempt / 20) || 0;
    performances = Array.from({ length: 20 }, (_, i) => {
      const rem = Math.max(0, totalAttempt - i * per);
      return Math.min(per, rem) || null;
    });
    wrongs = performances.map((p) => (p != null && Number(correct) ? Math.round((1 - Number(correct) / Math.max(1, totalAttempt)) * p) : null));
  }

  const pauliIntervals = intervalsFromPerformances(performances, { wrongs: (wrongs as Array<number | null> | undefined), correcteds: (correcteds as Array<number | null> | undefined) });
  if (totalCorrections > 0 && correcteds?.every((c) => c == null)) {
    pauliIntervals[0].corrected = totalCorrections;
    if (correcteds) (correcteds as Array<number | null>)[0] = totalCorrections;
  }

  const { metrics, patterns, validation, config } = analyzePauli({ intervals: pauliIntervals, pageCount: pageCountParam });

  // Build chart view model — Sec 32-33: no calc in UI
  const wrongsNonNull: Array<number | null> = (wrongs ?? []) as Array<number | null>;
  const correctedsNonNull: Array<number | null> = (correcteds ?? []) as Array<number | null>;
  const vm = buildChartViewModel(performances, metrics, wrongsNonNull, correctedsNonNull);

  const totalAttempt = metrics.totalPerformance;
  const totalWrong = metrics.totalWrong ?? Math.max(0, totalAttempt - Number(correct || totalAttempt));
  const displayAccuracy = totalAttempt ? ((totalAttempt - totalWrong) / totalAttempt) * 100 : null;
  const hasTrench = metrics.missingIntervalCount > 0 && metrics.missingIntervalCount < 20;
  const tinggi = metrics.high;
  const meanOutput = metrics.meanPerformance ?? 0;
  const sd = metrics.standardDeviation ?? 0;
  const cv = metrics.coefficientVariation ?? 0;
  const consistencyIndex = cv != null ? Math.max(0, 100 - cv) : 0;
  const enduranceIndex = metrics.enduranceIndex;

  const energi = totalAttempt < 2500 ? "Rendah" : totalAttempt < 3000 ? "Sedang" : "Tinggi";
  const ketelitian = displayAccuracy != null && displayAccuracy >= 95 ? "Tinggi" : displayAccuracy != null && displayAccuracy >= 85 ? "Sedang" : "Perlu perhatian";
  const pengendalian = cv < 10 ? "Stabil" : cv < 15 ? "Cukup stabil" : cv < 25 ? "Fluktuatif" : "Labil";
  const vitalitas = enduranceIndex != null && enduranceIndex > 95 ? "Baik" : enduranceIndex != null && enduranceIndex > 85 ? "Cukup" : "Menurun";

  const statusColor = validation.status === "VALID" ? "bg-emerald-500" : validation.status === "INCOMPLETE" ? "bg-amber-500" : validation.status === "MISMATCH" ? "bg-red-500" : "bg-slate-400";

  // For mismatch banner
  const diff = validation.grandTotal.difference ?? null;

  // Deviation distances for secondary chart: collect from intervals (first 16 if present)
  const deviationDistances: Array<number | null> = pauliIntervals.map((it) => it.deviationDistance ?? null).filter((_, i) => i < 16);
  while (deviationDistances.length < 16) deviationDistances.push(null);
  const hasDeviationData = deviationDistances.some((v) => v != null);

  // ── Pedoman Acuan — Sec 17 & 41: analisa berbasis ReferenceDomain KINERJA ──
  let pedomanDoc: { code: string; version: string } | null = null;
  let pedomanAnalyses: Array<{ code: string; name: string; score: number | null; rawLabel: string; level1: string; level2: string; level3: string; definition: string; formula: string }> = [];
  let pedomanAvailable = false;
  try {
    const doc = await prisma.referenceDocument.findUnique({ where: { code: "PEDOMAN-ASMINAT-v1.0" } });
    if (doc) {
      pedomanDoc = { code: doc.code, version: doc.version };
      const construct = await prisma.referenceConstruct.findFirst({ where: { documentId: doc.id, code: "KINERJA" } });
      if (construct) {
        const domains = await prisma.referenceDomain.findMany({
          where: { constructId: construct.id },
          include: { templates: true },
          orderBy: { sequence: "asc" },
        });
        // Map metrik Pauli → domain pedoman
        const scoreMap: Record<string, { score: number | null; label: string }> = {
          KINERJA_PRODUKTIVITAS: { score: totalAttempt, label: `ΣP ${totalAttempt}` },
          KINERJA_KECEPATAN: { score: meanOutput || null, label: `Mean ${meanOutput.toFixed(1)} (${(meanOutput / 3).toFixed(1)}/menit)` },
          KINERJA_KETELITIAN: { score: metrics.errorRate ?? (totalAttempt ? (totalWrong / totalAttempt) * 100 : null), label: `Error ${metrics.errorRate?.toFixed(1) ?? ((totalWrong / Math.max(1, totalAttempt)) * 100).toFixed(1)}%` },
          KINERJA_KEAJEGAN: { score: cv || null, label: `CV ${cv.toFixed(2)}%` },
          KINERJA_KETAHANAN: { score: enduranceIndex, label: `Endurance ${enduranceIndex?.toFixed(1) ?? "-"}%` },
          KINERJA_KEULETAN: { score: metrics.meanAbsoluteChange ?? null, label: `|Δ| ${metrics.meanAbsoluteChange?.toFixed(2) ?? "-"}` },
          KINERJA_SIKAP_TEKANAN: { score: metrics.slope, label: `Slope ${metrics.slope?.toFixed(3) ?? "-"}` },
          KINERJA_PENGENDALIAN_EMOSI: { score: cv || null, label: `CV ${cv.toFixed(2)}%` },
        };
        pedomanAnalyses = domains
          .filter((d) => d.code in scoreMap)
          .map((d) => {
            const entry = scoreMap[d.code];
            const t1 = d.templates.find((t) => t.level === 1)?.template ?? "Skor mentah {score} pada {domain} tercatat; kategori: {category}.";
            const t2 = d.templates.find((t) => t.level === 2)?.template ?? "Hasil tersebut menggambarkan kecenderungan pada {domain} (skor {score}, {category}).";
            const t3 = d.templates.find((t) => t.level === 3)?.template ?? "";
            // Kategori aktual dari 8-parameter terpadu Sec 3/14 (bukan hard-code generik)
            const catMap: Record<string, string | null> = {
              KINERJA_PRODUKTIVITAS: metrics.sigmaCategory,
              KINERJA_KECEPATAN: metrics.haCategory,
              KINERJA_KETELITIAN: metrics.saCategory,
              KINERJA_KEAJEGAN: metrics.tiCategory,
              KINERJA_KETAHANAN: metrics.trCategory,
              KINERJA_KEULETAN: metrics.tiCategory,
              KINERJA_SIKAP_TEKANAN: metrics.paCategory,
              KINERJA_PENGENDALIAN_EMOSI: metrics.siCategory,
            };
            const rawCat = catMap[d.code] ?? null;
            const category = rawCat ? `${rawCat}${rawCat === "Kurang" && d.code === "KINERJA_PENGENDALIAN_EMOSI" && metrics.siQuadrants.total != null ? ` (${metrics.siQuadrants.total < 2.6 ? "tegang" : "labil"})` : ""}` : "terukur";
            const replace = (tpl: string) => tpl.replaceAll("{score}", entry.score != null ? String(entry.score.toFixed ? entry.score.toFixed(2) : entry.score) : "—").replaceAll("{category}", category).replaceAll("{domain}", d.name);
            const meta = (d.metadata as Record<string, unknown>) ?? {};
            return {
              code: d.code,
              name: d.name,
              score: entry.score,
              rawLabel: entry.label,
              level1: replace(t1),
              level2: replace(t2),
              level3: t3 ? replace(t3) : "",
              definition: `${String(meta.dataObserved ?? "")} → ${String(meta.meaning ?? "")}`.replace(/^ → /, ""),
              formula: String(meta.formula ?? ""),
            };
          });
        pedomanAvailable = pedomanAnalyses.length > 0;
      }
    }
  } catch {
    // pedoman belum di-seed — fallback deskriptif tetap tampil
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <div className="rounded-3xl bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 p-8 text-white shadow-xl">
        <div className="flex flex-wrap items-center gap-2 text-xs tracking-widest">
          <span>CONFIDENTIAL • {config.testCode} {config.assessmentVersion} • {config.scoringVersion}{pedomanDoc ? ` • ${pedomanDoc.code}` : ""}</span>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${statusColor}`}>{validation.status}</span>
          <span className={`rounded-full px-2 py-0.5 ${pedomanAvailable ? "bg-emerald-400 text-white" : "bg-white/20"}`}>{pedomanAvailable ? `NORM ${pedomanDoc?.version ?? "TERPADU"}` : "DESCRIPTIVE_ONLY"}</span>
        </div>
        <h1 className="mt-2 text-3xl font-bold">Laporan Hasil Tes Pauli</h1>
        <p className="text-sm text-violet-100">60 menit • 20 interval × 3 menit • Pauligram reproducible • Audit trail</p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-white/20 px-3 py-1">Tinggi: {tinggi ?? "-"}</span>
          <span className={`rounded-full px-3 py-1 ${hasTrench ? "bg-red-500" : "bg-white/20"}`}>Parit: {hasTrench ? `${metrics.missingIntervalCount} interval kosong` : "Tidak ada"}</span>
          <span className="rounded-full bg-white/20 px-3 py-1">Interval: {metrics.completedIntervalCount}/{metrics.configuredIntervalCount}</span>
          <span className="rounded-full bg-white/20 px-3 py-1">Slope: {metrics.slope != null ? metrics.slope.toFixed(2) : "-"}</span>
        </div>
        {validation.errors.length > 0 && <div className="mt-3 rounded-xl bg-red-500/20 p-2 text-xs">⚠ {validation.errors.join("; ")}</div>}
        {validation.status === "MISMATCH" && <div className="mt-2 rounded-xl bg-red-500/20 p-2 text-xs">Grand total mismatch: sumber ≠ ΣP</div>}
      </div>

      {isDemoPreview && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-center">
          <div className="text-sm font-bold text-amber-800">Preview — Akun Demo</div>
          <p className="mt-1 text-xs leading-relaxed text-amber-700">Anda melihat preview terbatas (KPI & Pauligram). Daftar akun terdaftar untuk laporan penuh: 9 skor turunan, pedoman 8 aspek, korelasi holistik & profil organisasional.</p>
          <Button asChild size="sm" className="mt-3 rounded-full"><Link href="/register">Daftar untuk Laporan Penuh</Link></Button>
        </div>
      )}

      <div className="rounded-2xl border bg-white p-4">
        <div className="flex flex-wrap gap-2 text-xs">
          <a href="#kpi" className="rounded-full bg-violet-600 px-3 py-1.5 text-white">KPI</a>
          <a href="#kurva" className="rounded-full border px-3 py-1.5 hover:bg-violet-50">Kurva</a>
          <a href="#interval" className="rounded-full border px-3 py-1.5 hover:bg-violet-50">20 Interval</a>
          <a href="#analytics" className="rounded-full border px-3 py-1.5 hover:bg-violet-50">Analytics</a>
          <a href="#pedoman" className="rounded-full border bg-violet-600 text-white px-3 py-1.5">Pedoman</a>
          <a href="#patterns" className="rounded-full border px-3 py-1.5 hover:bg-violet-50">Stat</a>
        </div>
      </div>

      {/* KPI — Sec 20 */}
      <section id="kpi" className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-xs">TOTAL</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalPerformance.toLocaleString("id-ID")}</div>
            <div className="text-xs text-slate-500">Performance</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-xs">MEAN</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.meanPerformance != null ? metrics.meanPerformance.toFixed(2) : "-"}</div>
            <div className="text-xs text-slate-500">/ interval</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-xs">PEAK</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.maxPerformance ?? "-"}</div>
            <div className="text-xs text-slate-500">Interval {metrics.peakPositions.join(", ") || "-"}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-xs">RANGE</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tinggi ?? "-"}</div>
            <div className="text-xs text-slate-500">Max – Min</div>
          </CardContent>
        </Card>
      </section>

      {/* PERFORMANCE CURVE — Sec 4 utama, X=interval Y=prestasi */}
      <section id="kurva" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Analisis Grafik Kerja</h2>
          <PauliChartExport filenamePrefix={`PAULI-${metrics.totalPerformance}`} />
        </div>
        <p className="text-xs text-slate-500">Profil performa sepanjang pengerjaan — X: Interval (3 menit) · Y: Pencapaian</p>
        <PauliPerformanceChart vm={vm} sourceTotal={metrics.sourceTotal} calculated={metrics.totalPerformance} diff={diff} />
        {/* Phase cards — Sec 44 */}
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border bg-white p-4 text-center">
            <div className="text-xs font-semibold tracking-widest text-slate-500">FASE AWAL</div>
            <div className="text-xs text-slate-400">1–5</div>
            <div className="mt-1 text-sm font-bold">Mean: {metrics.earlyMean?.toFixed(1) ?? "-"}</div>
          </div>
          <div className="rounded-2xl border bg-white p-4 text-center">
            <div className="text-xs font-semibold tracking-widest text-slate-500">FASE TENGAH</div>
            <div className="text-xs text-slate-400">6–15</div>
            <div className="mt-1 text-sm font-bold">Mean: {metrics.middleMean?.toFixed(1) ?? "-"} · Peak {metrics.maxPerformance ?? "-"}</div>
          </div>
          <div className="rounded-2xl border bg-white p-4 text-center">
            <div className="text-xs font-semibold tracking-widest text-slate-500">FASE AKHIR</div>
            <div className="text-xs text-slate-400">16–20</div>
            <div className="mt-1 text-sm font-bold">Mean: {metrics.lateMean?.toFixed(1) ?? "-"}</div>
          </div>
        </div>
        {/* Pattern summary — Sec 42-43 */}
        <div className="rounded-2xl border bg-white p-4">
          <h4 className="text-sm font-semibold">Pola Grafik</h4>
          <div className="mt-2 flex flex-wrap gap-2">
            {patterns.map((p) => (
              <span key={p.code} className="rounded-full bg-violet-600 px-3 py-1 text-xs font-medium text-white">
                {p.code}
              </span>
            ))}
            {!patterns.length && <span className="text-xs text-slate-400">Tidak ada pola — data kurang</span>}
          </div>
          <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
            <div className="flex justify-between border-b py-1">
              <span className="text-slate-500">Trend teknis</span>
              <span className="font-semibold">{vm.trend?.type ?? "-"}</span>
            </div>
            <div className="flex justify-between border-b py-1">
              <span className="text-slate-500">Puncak</span>
              <span className="font-semibold">Interval {metrics.peakPositions.join(", ") || "-"} — {metrics.maxPerformance ?? "-"}</span>
            </div>
            <div className="flex justify-between border-b py-1">
              <span className="text-slate-500">Terendah</span>
              <span className="font-semibold">Interval {metrics.lowestPositions.join(", ") || "-"} — {metrics.minPerformance ?? "-"}</span>
            </div>
            <div className="flex justify-between border-b py-1">
              <span className="text-slate-500">Variasi</span>
              <span className="font-semibold">CV {cv.toFixed(2)}%</span>
            </div>
          </div>
          {/* variability bar — Sec 19 */}
          <div className="mt-3">
            <div className="text-xs text-slate-500">Variability</div>
            <div className="mt-1 h-2 rounded-full bg-slate-100">
              <div className="h-2 rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-red-400" style={{ width: "100%", opacity: 0.3 }} />
            </div>
            <div className="relative h-3">
              <div className="absolute h-3 w-0.5 bg-slate-900" style={{ left: `${Math.min(100, Math.max(0, (cv / 25) * 100))}%` }} />
            </div>
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>LOW</span>
              <span className="font-semibold text-slate-900">{cv.toFixed(2)}%</span>
              <span>HIGH</span>
            </div>
          </div>
        </div>
      </section>

      <section id="interval" className="rounded-2xl border bg-white p-6 chart-card">
        <h2 className="text-lg font-bold">Data 20 Interval (3 menit per interval)</h2>
        <div className="mt-3 max-h-[420px] overflow-auto rounded-xl border">
          <table className="w-full text-xs">
            <thead className="sticky top-0 z-10 bg-slate-50">
              <tr className="border-b text-slate-500">
                <th className="px-2 py-1.5 text-left">Interval</th>
                <th className="px-2 py-1.5 text-left">Waktu</th>
                <th className="px-2 py-1.5 text-right">Prestasi (Y)</th>
                <th className="px-2 py-1.5 text-right">Salah</th>
                <th className="px-2 py-1.5 text-right">Koreksi</th>
                <th className="px-2 py-1.5 text-center">Tanda</th>
              </tr>
            </thead>
            <tbody>
              {performances.map((p, i) => {
                const n = i + 1;
                const isPeak = metrics.peakPositions.includes(n);
                const isLow = metrics.lowestPositions.includes(n);
                return (
                  <tr key={n} className={`border-b ${isPeak ? "bg-emerald-50" : isLow ? "bg-amber-50/50" : ""} ${p == null ? "text-slate-400" : ""}`}>
                    <td className="px-2 py-1.5 font-medium">{n}</td>
                    <td className="px-2 py-1.5 text-slate-500">{(n - 1) * 3}:00–{n * 3}:00</td>
                    <td className="px-2 py-1.5 text-right font-semibold">{p ?? "—"}</td>
                    <td className="px-2 py-1.5 text-right">{wrongs?.[i] ?? "—"}</td>
                    <td className="px-2 py-1.5 text-right">{correcteds?.[i] ?? "—"}</td>
                    <td className="px-2 py-1.5 text-center">{isPeak ? "▲ Peak" : isLow ? "▼ Low" : ""}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
          <div className="rounded-xl bg-violet-50 p-2 text-center">Awal 1–5: {metrics.earlyMean?.toFixed(1) ?? "-"}</div>
          <div className="rounded-xl bg-indigo-50 p-2 text-center">Tengah 6–15: {metrics.middleMean?.toFixed(1) ?? "-"}</div>
          <div className="rounded-xl bg-blue-50 p-2 text-center">Akhir 16–20: {metrics.lateMean?.toFixed(1) ?? "-"}</div>
        </div>
      </section>

      {/* Preview terbatas untuk demo — hanya KPI & Pauligram, detail terkunci */}
      {!isDemoPreview ? (
        <>
          {/* Derived spesifik — analisis_tes_pauli.md Sec 7-13: 9 skor turunan */}
          <section id="derived" className="rounded-2xl border bg-white p-6">
        <h2 className="text-lg font-bold">9 Skor Turunan — Analisis Tes Pauli</h2>
        <p className="mt-1 text-xs text-slate-500">Sumber: analisis_tes_pauli.md — Sigma/Ha/Pa/Tr/Ti/Tp/Sa/Dib/Si. Norma configurable (batas Ha/Pa tumpang tindih ditandai).</p>
        <div className="mt-4 overflow-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b bg-slate-50 text-slate-500">
                <th className="px-2 py-2 text-left">Skor</th>
                <th className="px-2 py-2 text-left">Nilai</th>
                <th className="px-2 py-2 text-left">Kategori (sumber)</th>
                <th className="px-2 py-2 text-left">Makna</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="px-2 py-2 font-semibold">Sigma (Σ 20 interval)</td>
                <td className="px-2 py-2 font-mono">{metrics.sigma.toLocaleString("id-ID")}</td>
                <td className="px-2 py-2"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold text-white ${metrics.sigmaCategory === "Tinggi" ? "bg-emerald-600" : metrics.sigmaCategory === "Sedang" ? "bg-amber-500" : "bg-red-500"}`}>{metrics.sigmaCategory ?? "-"}</span> <span className="text-slate-400">≥3000 Tinggi / 2351-3000 Sedang / ≤2350 Rendah</span></td>
                <td className="px-2 py-2 text-slate-600">Kuantitas — kemampuan/kemauan/sumber tenaga</td>
              </tr>
              <tr className="border-b">
                <td className="px-2 py-2 font-semibold">Ha (interval 1)</td>
                <td className="px-2 py-2 font-mono">{metrics.ha ?? "—"}</td>
                <td className="px-2 py-2"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold text-white ${metrics.haCategory === "Baik" ? "bg-emerald-600" : metrics.haCategory === "Sedang" ? "bg-amber-500" : "bg-red-500"}`}>{metrics.haCategory ?? "-"}</span> <span className="text-slate-400">≥180 Baik / 165-180 Sedang / ≤165 Rendah*</span></td>
                <td className="px-2 py-2 text-slate-600">Kesigapan, daya dobrak</td>
              </tr>
              <tr className="border-b">
                <td className="px-2 py-2 font-semibold">Pa = Ha - min(1..3)</td>
                <td className="px-2 py-2 font-mono">{metrics.pa ?? "—"}</td>
                <td className="px-2 py-2"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold text-white ${metrics.paCategory === "Baik" ? "bg-emerald-600" : metrics.paCategory === "Sedang" ? "bg-amber-500" : "bg-red-500"}`}>{metrics.paCategory ?? "-"}</span> <span className="text-slate-400">&lt;10 Baik / 10-20 Sedang / ≥21 Kurang*</span></td>
                <td className="px-2 py-2 text-slate-600">Taraf kesulitan awal</td>
              </tr>
              <tr className="border-b">
                <td className="px-2 py-2 font-semibold">Tr (posisi terendah)</td>
                <td className="px-2 py-2 font-mono">{metrics.tr ?? "—"} {metrics.tr ? `(${metrics.tr * 3 - 3}′–${metrics.tr * 3}′)` : ""}</td>
                <td className="px-2 py-2"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold text-white ${metrics.trCategory === "Cepat" ? "bg-emerald-600" : metrics.trCategory === "Sedang" ? "bg-amber-500" : "bg-red-500"}`}>{metrics.trCategory ?? "-"}</span> <span className="text-slate-400">&lt;2 Cepat / 2-4 Sedang / &gt;4 Lambat</span></td>
                <td className="px-2 py-2 text-slate-600">Tempo mengatasi kesulitan</td>
              </tr>
              <tr className="border-b">
                <td className="px-2 py-2 font-semibold">Ti = max - min</td>
                <td className="px-2 py-2 font-mono">{metrics.ti ?? "—"}</td>
                <td className="px-2 py-2"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold text-white ${metrics.tiCategory === "Baik" ? "bg-emerald-600" : metrics.tiCategory === "Sedang" ? "bg-amber-500" : "bg-red-500"}`}>{metrics.tiCategory ?? "-"}</span> <span className="text-slate-400">47-58 Baik / 36-46 Sedang / ≤35 Kurang</span></td>
                <td className="px-2 py-2 text-slate-600">Daya tahan, usaha — keuletan</td>
              </tr>
              <tr className="border-b">
                <td className="px-2 py-2 font-semibold">Tp (posisi puncak)</td>
                <td className="px-2 py-2 font-mono">{metrics.tp ?? "—"} {metrics.tp ? `(${metrics.tp * 3 - 3}′–${metrics.tp * 3}′)` : ""}</td>
                <td className="px-2 py-2"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold text-white ${metrics.tpCategory === "Baik" ? "bg-emerald-600" : metrics.tpCategory === "Sedang" ? "bg-amber-500" : "bg-red-500"}`}>{metrics.tpCategory ?? "-"}</span> <span className="text-slate-400">16-18 Baik (taktis) / 13-15 Sedang / ≤12 Kurang</span></td>
                <td className="px-2 py-2 text-slate-600">Titik lelah, pengaturan tenaga</td>
              </tr>
              <tr className="border-b">
                <td className="px-2 py-2 font-semibold">Sa% = salah×100 / {metrics.pageCount && metrics.pageCount > 1 ? 500 : 400}</td>
                <td className="px-2 py-2 font-mono">{metrics.saPercent != null ? `${metrics.saPercent.toFixed(2)}%` : "—"} <span className="text-slate-400">({totalWrong} salah)</span></td>
                <td className="px-2 py-2"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold text-white ${metrics.saCategory === "Baik" ? "bg-emerald-600" : metrics.saCategory === "Sedang" ? "bg-amber-500" : "bg-red-500"}`}>{metrics.saCategory ?? "-"}</span> <span className="text-slate-400">&lt;0.6% Baik / 0.6-1.5% Sedang / &gt;1.5% Kurang</span></td>
                <td className="px-2 py-2 text-slate-600">Ketelitian & konsentrasi</td>
              </tr>
              <tr className="border-b">
                <td className="px-2 py-2 font-semibold">Dib% = betulkan×100 / {metrics.pageCount && metrics.pageCount > 1 ? 500 : 400}</td>
                <td className="px-2 py-2 font-mono">{metrics.dibPercent != null ? `${metrics.dibPercent.toFixed(2)}%` : "—"} <span className="text-slate-400">({metrics.totalCorrected ?? 0} betulkan)</span></td>
                <td className="px-2 py-2"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold text-white ${metrics.dibCategory === "Baik" ? "bg-emerald-600" : metrics.dibCategory === "Sedang" ? "bg-amber-500" : "bg-red-500"}`}>{metrics.dibCategory ?? "-"}</span> <span className="text-slate-400">&lt;0.7% Baik / 0.7-2% Sedang / &gt;2% Kurang</span></td>
                <td className="px-2 py-2 text-slate-600">Koreksi diri (fokus interval 13-20)</td>
              </tr>
              <tr>
                <td className="px-2 py-2 font-semibold">Si kuadran (Q1-Q4)</td>
                <td className="px-2 py-2 font-mono text-[11px]">Q1 {metrics.siQuadrants.q1?.toFixed(2) ?? "—"}<br />Q2 {metrics.siQuadrants.q2?.toFixed(2) ?? "—"}<br />Q3 {metrics.siQuadrants.q3?.toFixed(2) ?? "—"}<br />Q4 {metrics.siQuadrants.q4?.toFixed(2) ?? "—"}<br /><span className="font-semibold">Total {metrics.siQuadrants.total?.toFixed(2) ?? "—"}%</span></td>
                <td className="px-2 py-2"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold text-white ${metrics.siCategory === "Baik" ? "bg-emerald-600" : metrics.siCategory === "Sedang" ? "bg-amber-500" : "bg-red-500"}`}>{metrics.siCategory ?? "-"}</span> {metrics.siCategory === "Kurang" && metrics.siQuadrants.total != null ? <span className="text-[11px] text-slate-500">({metrics.siQuadrants.total < 2.6 ? "tegang" : "labil"})</span> : null} <span className="text-slate-400">2.6-3 Baik / 3.1-4 Sedang</span></td>
                <td className="px-2 py-2 text-slate-600">Pengendalian fluktuasi emosi</td>
              </tr>
            </tbody>
          </table>
          <div className="mt-2 text-[11px] text-slate-400">* Batas tumpang tindih pada sumber (Ha 165/180, Pa 10, Si rendah) disimpan configurable di ScoringProfile — tidak hard-code diam-diam.</div>
          <div className="mt-2 text-[11px] text-slate-500">Denominator Sa/Dib: {metrics.pageCount ? `${metrics.pageCount} halaman → ${metrics.pageCount > 1 ? 500 : 400}` : "1 halaman → 400 (tambah ?pages=2 untuk >1 halaman → 500)"} — Sec 9.</div>
        </div>
      </section>

      {/* Korelasi Holistik & Profil Organisasional — Panduan Terpadu Sec 6-7, 13 / PANDUAN-PAULI-TERPADU */}
        <section id="holistik" className="rounded-2xl border bg-white p-6">
        <h2 className="text-lg font-bold">Korelasi Holistik & Profil Organisasional</h2>
        <p className="mt-1 text-xs text-slate-500">Jangan baca satu parameter terisolasi — sintesis per panduan terpadu Sec 6, 9, 12. Sumber: PANDUAN-PAULI-TERPADU-v1.0</p>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <div className={`rounded-xl border p-3 ${metrics.sigmaCategory === "Tinggi" && metrics.saCategory === "Baik" ? "bg-emerald-50 border-emerald-200" : metrics.sigmaCategory === "Tinggi" && metrics.saCategory === "Kurang" ? "bg-amber-50 border-amber-200" : "bg-slate-50"}`}>
            <div className="text-xs font-semibold">Produktivitas ↔ Akurasi</div>
            <div className="mt-1 text-xs">Σ {metrics.sigma} ({metrics.sigmaCategory ?? "-"}) · Sa {metrics.saPercent?.toFixed(2) ?? "-"}% ({metrics.saCategory ?? "-"})</div>
            <div className="mt-1 text-[11px] leading-relaxed text-slate-600">
              {metrics.sigmaCategory === "Tinggi" && metrics.saCategory === "Baik" ? "Tinggi + teliti = stamina & kontrol kualitas kuat." : metrics.sigmaCategory === "Tinggi" && metrics.saCategory === "Kurang" ? "Mengejar kecepatan, kualitas terkorbankan → impulsif." : "Perlu lihat trade-off kecepatan vs ketelitian."}
            </div>
          </div>
          <div className={`rounded-xl border p-3 ${metrics.saCategory === "Baik" && metrics.dibCategory === "Baik" ? "bg-emerald-50 border-emerald-200" : metrics.saCategory === "Kurang" && metrics.dibCategory === "Kurang" ? "bg-amber-50 border-amber-200" : "bg-slate-50"}`}>
            <div className="text-xs font-semibold">Kontrol Diri ↔ Kewaspadaan</div>
            <div className="mt-1 text-xs">Sa {metrics.saPercent?.toFixed(2) ?? "-"}% ({metrics.saCategory ?? "-"}) · Dib {metrics.dibPercent?.toFixed(2) ?? "-"}% ({metrics.dibCategory ?? "-"})</div>
            <div className="mt-1 text-[11px] leading-relaxed text-slate-600">
              {metrics.saCategory === "Baik" && metrics.dibCategory === "Baik" ? "Hati-hati & matang sejak awal." : metrics.saCategory === "Kurang" && metrics.dibCategory === "Kurang" ? "Sadar salah tapi konsentrasi labil." : metrics.saCategory === "Kurang" ? "Cenderung ceroboh, kontrol kualitas kurang." : "Pola campuran — lihat interval 13-20."}
            </div>
          </div>
          <div className={`rounded-xl border p-3 ${metrics.siCategory === "Baik" ? "bg-emerald-50 border-emerald-200" : metrics.siCategory === "Kurang" ? "bg-amber-50 border-amber-200" : "bg-slate-50"}`}>
            <div className="text-xs font-semibold">Regulasi Emosi ↔ Bentuk Kurva</div>
            <div className="mt-1 text-xs">Si {metrics.siQuadrants.total?.toFixed(2) ?? "-"}% ({metrics.siCategory ?? "-"} {metrics.siCategory === "Kurang" && metrics.siQuadrants.total != null ? (metrics.siQuadrants.total < 2.6 ? "tegang" : "labil") : ""})</div>
            <div className="mt-1 text-[11px] leading-relaxed text-slate-600">
              {metrics.siCategory === "Baik" ? "Stabil/tenang — kurva relatif stabil." : metrics.siCategory === "Kurang" && (metrics.siQuadrants.total ?? 0) > 4 ? "Zig-zag tajam — performa dipengaruhi mood." : metrics.siCategory === "Kurang" ? "Sangat datar — tegang/perfeksionis." : "Sedang — perlu lihat Pauligram."}
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {[
            { title: "Presisi Tinggi", jabatan: "Auditor, Analis Keuangan, QC, Akuntan", match: metrics.saCategory === "Baik" && metrics.dibCategory === "Baik" && metrics.siCategory === "Baik", hint: "Sa <0.6% + Dib <0.7% + Si 2,6-3% + kurva stabil" },
            { title: "Kepemimpinan & Taktis", jabatan: "Manajer Operasional, Project Leader", match: metrics.sigmaCategory === "Tinggi" && metrics.tiCategory === "Baik" && metrics.tpCategory === "Baik", hint: "Σ≥3000 + Ti 47-58 + Tp 16-18, membangun bertahap" },
            { title: "Sosial & Adaptif", jabatan: "Customer Service, Sales, Humas", match: metrics.haCategory === "Baik" && metrics.paCategory === "Baik" && metrics.siCategory === "Baik", hint: "Ha≥180 + Pa<10 + Si terkendali + tidak fluktuasi ekstrem" },
          ].map((p) => (
            <div key={p.title} className={`rounded-xl border p-3 ${p.match ? "bg-violet-600 text-white border-violet-600" : "bg-white"}`}>
              <div className={`text-xs font-bold ${p.match ? "text-white" : "text-slate-900"}`}>{p.title} {p.match && "✓"}</div>
              <div className={`mt-1 text-[11px] ${p.match ? "text-violet-100" : "text-slate-500"}`}>{p.jabatan}</div>
              <div className={`mt-2 rounded bg-white/10 px-2 py-1 font-mono text-[10px] ${p.match ? "text-violet-50" : "text-slate-600 bg-slate-50"}`}>{p.hint}</div>
              <div className={`mt-1 text-[11px] font-semibold ${p.match ? "text-emerald-200" : "text-slate-400"}`}>{p.match ? "Cocok dengan data saat ini" : "Belum memenuhi kriteria"}</div>
            </div>
          ))}
        </div>
        <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
          <span className="font-semibold">Aturan:</span> Jangan pakai <code>if sigma&gt;X then personality=baik</code>. Selalu baca <span className="font-semibold">kombinasi</span> (Sec 12) dan konfirmasi dengan Pauligram + observasi.
        </div>
      </section>

      {/* Secondary Analytics — Sec 21-27 */}
        <section id="analytics" className="space-y-4">
        <h2 className="text-lg font-bold">Secondary Analytics</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <PauliErrorChart data={vm.secondary.errors} />
          <PauliCorrectionChart data={vm.secondary.corrections} />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <PauliSpeedChart data={vm.secondary.speeds} />
          <PauliAccuracyChart data={vm.secondary.accuracies} />
        </div>
        {hasDeviationData && <PauliDeviationChart distances={deviationDistances} />}
        <PauliSpeedAccuracyMatrix speed={meanOutput ? meanOutput / 3 : null} accuracy={displayAccuracy} />
      </section>

      {/* Analisa Berbasis Pedoman — baru ditambahkan, memakai bank data ReferenceDomain KINERJA */}
      <section id="pedoman" className="rounded-2xl border bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Analisa Berbasis Pedoman Acuan</h2>
          {pedomanDoc && <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-mono text-violet-700">{pedomanDoc.code} v{pedomanDoc.version}</span>}
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Sumber: Buku Ajar Asesmen Minat dan Bakat (Nastiti & Laili 2020) — Sec 17 Pauli: 10 aspek disajikan 3 level Sec 4.3 (Data → Konstruk → Implikasi). Tanpa norma resmi → DESCRIPTIVE_ONLY, bahasa probabilistik Sec 4.2.
        </p>
        {!pedomanAvailable ? (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">Bank data pedoman belum di-seed. Jalankan <code>npm run db:seed</code> untuk mengisi ReferenceDomain.</div>
        ) : (
          <>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {pedomanAnalyses.map((a) => (
                <div key={a.code} className="rounded-2xl border bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-slate-900">{a.name}</div>
                      <div className="font-mono text-[10px] text-slate-400">{a.code}</div>
                      {a.definition && <div className="mt-1 text-xs leading-relaxed text-slate-500">Aspek yang dinilai: {a.definition}</div>}
                      {a.formula && <div className="mt-1 rounded bg-slate-50 px-2 py-1 font-mono text-[11px] text-slate-600">Cara hitung: {a.formula}</div>}
                    </div>
                    <div className="shrink-0 rounded-xl bg-violet-600 px-3 py-2 text-center text-white">
                      <div className="text-sm font-bold leading-none">{a.score != null ? a.score.toFixed(2) : "—"}</div>
                      <div className="text-[10px] opacity-90">{a.rawLabel}</div>
                    </div>
                  </div>
                  <div className="mt-3 space-y-2 text-xs leading-relaxed">
                    <div className="rounded-xl bg-slate-50 p-2.5">
                      <div className="font-semibold text-slate-700">Level 1 — Data</div>
                      <div className="text-slate-600">{a.level1}</div>
                    </div>
                    <div className="rounded-xl bg-violet-50 p-2.5">
                      <div className="font-semibold text-violet-700">Level 2 — Konstruk</div>
                      <div className="text-slate-700">{a.level2}</div>
                    </div>
                    {a.level3 && (
                      <div className="rounded-xl bg-amber-50 p-2.5">
                        <div className="font-semibold text-amber-700">Level 3 — Implikasi</div>
                        <div className="text-slate-700">{a.level3}</div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 grid gap-2 text-xs sm:grid-cols-2">
              <div className="rounded-xl bg-violet-50 p-3 leading-relaxed text-violet-800">
                <span className="font-semibold">Cara membaca:</span> Setiap kartu = 1 aspek Sec 17. Skor → Level 1 (data mentah) → Level 2 (apa yang diukur, probabilistik) → Level 3 (implikasi tugas, bukan diagnosis).
              </div>
              <div className="rounded-xl bg-amber-50 p-3 leading-relaxed text-amber-800">
                <span className="font-semibold">Catatan pedoman:</span> &quot;pengendalian emosi / sikap tekanan / penyesuaian&quot; jangan disimpulkan tunggal dari grafik. Wajib integrasi observasi & wawancara Sec 23 sebelum rekomendasi.
              </div>
            </div>
            <div className="mt-3">
              <Link href="/api/v1/reference" className="text-xs font-medium text-violet-700 underline">
                Lihat bank data lengkap → /api/v1/reference
              </Link>
            </div>
          </>
        )}
      </section>

        <section id="patterns" className="rounded-2xl border bg-white p-6">
        <h2 className="text-lg font-bold">Rincian Statistik</h2>
        <div className="mt-3 grid gap-3 text-sm">
          <div className="flex justify-between border-b py-2">
            <span className="text-slate-500">Mean / Median</span>
            <span className="font-semibold">
              {metrics.meanPerformance?.toFixed(2) ?? "-"} / {metrics.medianPerformance ?? "-"}
            </span>
          </div>
          <div className="flex justify-between border-b py-2">
            <span className="text-slate-500">Slope (regresi y = a+bx)</span>
            <span className="font-semibold">{metrics.slope != null ? metrics.slope.toFixed(3) : "-"}</span>
          </div>
          <div className="flex justify-between border-b py-2">
            <span className="text-slate-500">SD / CV</span>
            <span className="font-semibold">
              {sd.toFixed(2)} / {cv.toFixed(2)}%
            </span>
          </div>
          <div className="flex justify-between border-b py-2">
            <span className="text-slate-500">Largest Rise / Drop (Δ)</span>
            <span className="font-semibold">
              {metrics.largestRise ?? "-"} / {metrics.largestDrop ?? "-"}
            </span>
          </div>
          <div className="flex justify-between border-b py-2">
            <span className="text-slate-500">Mean |Δ|</span>
            <span className="font-semibold">{metrics.meanAbsoluteChange?.toFixed(2) ?? "-"}</span>
          </div>
          <div className="flex justify-between border-b py-2">
            <span className="text-slate-500">Endurance Index (Late/Early ×100)</span>
            <span className="font-semibold">{enduranceIndex != null ? `${enduranceIndex.toFixed(1)}%` : "-"}</span>
          </div>
          <div className="flex justify-between border-b py-2">
            <span className="text-slate-500">Hasil Awal P1 / Penurunan Awal</span>
            <span className="font-semibold">
              {metrics.firstPerformance ?? "-"} / {metrics.earlyDrop ?? "-"}
            </span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-slate-500">Consistency Index (100-CV)</span>
            <span className="font-semibold">{consistencyIndex.toFixed(1)}</span>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border bg-white p-6">
        <h2 className="text-lg font-bold">Deskriptif — Bukan Diagnosis</h2>
        <p className="mt-1 text-xs text-slate-500">GRAPH → STATISTICAL PATTERN → DESCRIPTIVE ANALYSIS → NORM → PROFESSIONAL INTERPRETATION</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Card className="border-violet-100">
            <CardHeader>
              <CardTitle className="text-sm">Energi / Produktivitas (ΣP {totalAttempt})</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-600">Kapasitas kerja {energi.toLowerCase()} — mean {meanOutput.toFixed(1)}/garis.</CardContent>
          </Card>
          <Card className="border-emerald-100">
            <CardHeader>
              <CardTitle className="text-sm">Ketelitian (Error {totalWrong})</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-600">Ketelitian {ketelitian.toLowerCase()}.</CardContent>
          </Card>
          <Card className="border-amber-100">
            <CardHeader>
              <CardTitle className="text-sm">Kehati-hatian (Koreksi {totalCorrections})</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-600">Pembetulan {totalCorrections} — pisahkan dari kesalahan.</CardContent>
          </Card>
          <Card className="border-blue-100">
            <CardHeader>
              <CardTitle className="text-sm">Pengendalian (CV {cv.toFixed(1)}%)</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-600">Stabilitas {pengendalian.toLowerCase()}.</CardContent>
          </Card>
        </div>
      </section>
        </>
      ) : (
        <div className="rounded-2xl border border-dashed bg-slate-50 p-8 text-center">
          <div className="mx-auto max-w-md">
            <div className="text-sm font-bold text-slate-700">Laporan Penuh Terkunci — Preview</div>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">9 skor turunan, korelasi holistik, analytics, analisa 8 aspek & rincian statistik hanya untuk akun terdaftar. Daftar untuk membuka laporan lengkap.</p>
            <Button asChild size="sm" className="mt-4 rounded-full"><Link href="/register">Daftar Sekarang</Link></Button>
          </div>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Kesimpulan — Ringkasan Hasil Pauli</CardTitle>
          <p className="text-xs text-slate-500">Disusun dari 20 interval, 9 skor turunan, dan 8 aspek Pedoman Sec 17. Bukan diagnosis — perlu integrasi observasi & wawancara Sec 23.</p>
        </CardHeader>
        <CardContent className="space-y-4 text-sm leading-relaxed text-slate-700">
          {/* Ringkasan angka kunci */}
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="text-xs font-semibold tracking-widest text-slate-500">RINGKASAN ANGKA KUNCI</div>
            <div className="mt-2 grid gap-2 text-xs sm:grid-cols-2">
              <div className="flex justify-between border-b py-1"><span className="text-slate-500">Total (ΣP) / Mean / Median</span><span className="font-semibold">{totalAttempt.toLocaleString("id-ID")} / {meanOutput.toFixed(1)} / {metrics.medianPerformance ?? "-"}</span></div>
              <div className="flex justify-between border-b py-1"><span className="text-slate-500">Tinggi (max-min) / Range</span><span className="font-semibold">{tinggi ?? "-"} ({metrics.minPerformance ?? "-"} → {metrics.maxPerformance ?? "-"})</span></div>
              <div className="flex justify-between border-b py-1"><span className="text-slate-500">Puncak / Terendah</span><span className="font-semibold">P{metrics.peakPositions.join(",") || "-"} {metrics.maxPerformance ?? "-"} / T{metrics.lowestPositions.join(",") || "-"} {metrics.minPerformance ?? "-"}</span></div>
              <div className="flex justify-between border-b py-1"><span className="text-slate-500">Ha / Pa / Tr</span><span className="font-semibold">Ha {metrics.ha ?? "-"} ({metrics.haCategory ?? "-"}) / Pa {metrics.pa ?? "-"} ({metrics.paCategory ?? "-"}) / Tr {metrics.tr ?? "-"} ({metrics.trCategory ?? "-"})</span></div>
              <div className="flex justify-between border-b py-1"><span className="text-slate-500">Sa / Dib (denom {metrics.pageCount && metrics.pageCount > 1 ? 500 : 400})</span><span className="font-semibold">{metrics.saPercent != null ? `${metrics.saPercent.toFixed(2)}%` : "—"} / {metrics.dibPercent != null ? `${metrics.dibPercent.toFixed(2)}%` : "—"}</span></div>
              <div className="flex justify-between border-b py-1"><span className="text-slate-500">Slope / CV / Endurance</span><span className="font-semibold">{metrics.slope?.toFixed(2) ?? "-"} ({vm.trend?.type ?? "-"}) / {cv.toFixed(1)}% / {enduranceIndex?.toFixed(1) ?? "-"}%</span></div>
              <div className="flex flex-col gap-1 border-t pt-1">
                <div className="flex justify-between text-xs"><span className="text-slate-500">Validasi</span><span className="font-semibold">{validation.status} {metrics.completedIntervalCount}/{metrics.configuredIntervalCount} interval{validation.grandTotal.status === "MISMATCH" ? ` · MISMATCH Δ${diff ?? 0}` : ""} {validation.errors.length ? `· ${validation.errors.length} error` : ""}</span></div>
                <div className="flex justify-between text-xs"><span className="text-slate-500">Pola</span><span className="text-right font-mono text-[11px] font-semibold leading-tight">{patterns.length ? patterns.map((p) => `${p.code}(${p.evidence.map((e) => typeof e.value === "number" ? `${e.metric}:${typeof e.value === "number" ? (e.value as number).toFixed ? (e.value as number).toFixed(1) : e.value : e.value}` : `${e.metric}:${e.value}`).join(",")})`).join(" · ") : "-"}</span></div>
                <div className="flex justify-between text-xs"><span className="text-slate-500">Si / Mean|Δ|</span><span className="font-semibold">Si {metrics.siQuadrants.total?.toFixed(2) ?? "—"}% (Q1 {metrics.siQuadrants.q1?.toFixed(1) ?? "-"} Q2 {metrics.siQuadrants.q2?.toFixed(1) ?? "-"} Q3 {metrics.siQuadrants.q3?.toFixed(1) ?? "-"} Q4 {metrics.siQuadrants.q4?.toFixed(1) ?? "-"}) · |Δ| {metrics.meanAbsoluteChange?.toFixed(1) ?? "-"}</span></div>
              </div>
            </div>
          </div>

          {/* Analisa 8 aspek terintegrasi */}
          {pedomanAvailable ? (
            <div className="space-y-3">
              <div className="text-xs font-semibold tracking-widest text-slate-500">ANALISA 8 ASPEK PEDOMAN — HASIL AKTUAL</div>
              <div className="grid gap-2">
                {pedomanAnalyses.map((a) => (
                  <div key={`sum-${a.code}`} className="flex gap-3 rounded-xl border bg-white p-2.5">
                    <div className="shrink-0 rounded-lg bg-violet-600 px-2.5 py-1.5 text-center text-white">
                      <div className="text-xs font-bold leading-none">{a.name}</div>
                      <div className="font-mono text-[10px]">{a.rawLabel}</div>
                    </div>
                    <div className="text-xs leading-relaxed text-slate-600">{a.level2}</div>
                  </div>
                ))}
              </div>
              <div className="rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
                <span className="font-semibold">Implikasi gabungan:</span> {pedomanAnalyses.filter((a) => a.level3).slice(0, 3).map((a) => a.level3).join(" ") || "Gunakan Level 3 per aspek untuk rekomendasi pengembangan (mis. latihan cek ulang untuk ketelitian, manajemen tempo untuk kecepatan)."}
              </div>
            </div>
          ) : (
            <p className="rounded-xl bg-amber-50 p-3 text-xs">Bank data pedoman belum tersedia — jalankan <code>npm run db:seed</code>. Kesimpulan sementara hanya dari statistik Pauli tanpa mapping aspek Sec 17.</p>
          )}

          {/* Profil umum */}
          <div className="rounded-xl bg-violet-50 p-3">
            <div className="text-xs font-semibold text-violet-700">Profil Umum</div>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">
              Peserta menyelesaikan <span className="font-semibold">{totalAttempt.toLocaleString("id-ID")} pekerjaan</span> dalam 60 menit (rerata {meanOutput.toFixed(1)}/interval = {(meanOutput / 3).toFixed(1)}/menit). Grafik {vm.trend?.type === "POSITIVE" ? "cenderung naik" : vm.trend?.type === "NEGATIVE" ? "cenderung menurun" : "relatif datar"} (slope {metrics.slope?.toFixed(2) ?? "-"}), puncak di interval {metrics.peakPositions.join(", ") || "-"} dan lembah di {metrics.lowestPositions.join(",") || "-"}. Konsistensi {pengendalian.toLowerCase()} (CV {cv.toFixed(1)}%, SD {sd.toFixed(1)}), daya tahan {vitalitas.toLowerCase()} (endurance {enduranceIndex?.toFixed(1) ?? "-"}%).
              Ketelitian {ketelitian.toLowerCase()} (error {(totalWrong / Math.max(1, totalAttempt) * 100).toFixed(1)}%, {totalWrong} salah, {metrics.totalCorrected ?? 0} betulkan). Validasi {validation.status} — {validation.status === "VALID" ? "data lengkap" : `${metrics.completedIntervalCount}/20 interval`}.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-500">
            <span className="font-semibold">Batasan:</span>{" "}
            {pedomanAvailable ? (
              <>
                Kategori di atas merujuk norma <span className="font-mono font-semibold">{pedomanDoc?.code} Sec 3/14</span> (ambang configurable di <code>ScoringProfile</code>). Validasi psikolog tetap diperlukan sebelum keputusan formal — jangan jadikan satu indikator sebagai diagnosis kepribadian. Kesimpulan final memerlukan observasi, wawancara, dan norma populasi yang relevan (Sec 23 & 38).
              </>
            ) : (
              <>
                Semua kategori di atas <span className="font-semibold">DESCRIPTIVE_ONLY</span> (belum ada norma resmi). Jangan jadikan satu indikator sebagai diagnosis kepribadian. Kesimpulan final memerlukan observasi, wawancara, dan norma populasi yang relevan (Sec 23 & 38 Pedoman).
              </>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button asChild>
          <Link href="/assessment/pauli">Kembali</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/assessment/pauli/analyze">Input Manual 20 Interval</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/">Beranda</Link>
        </Button>
      </div>
    </div>
  );
}
