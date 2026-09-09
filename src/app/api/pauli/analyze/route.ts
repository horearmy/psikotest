import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { analyzePauli, intervalsFromPerformances } from "@/lib/assessment/pauli/engine";
import { DEFAULT_PAULI_CONFIG } from "@/lib/assessment/pauli/config";
import { getInterpretationStatus } from "@/lib/assessment/pauli/norm";

const SYSTEM_PROMPT = `Anda adalah asisten analisis psikometri yang membantu membaca dan menginterpretasikan hasil Grafik Kerja Pauli. Tugas Anda adalah: 1. Membaca seluruh informasi pada lembar Grafik Kerja Pauli. 2. Mengekstraksi data numerik dari tabel dan grafik. 3. Memeriksa konsistensi antara angka pada tabel, garis grafik, mean, serta indikator statistik. 4. Mengidentifikasi pola kerja peserta berdasarkan indikator yang tersedia. 5. Menyusun interpretasi yang objektif, hati-hati, dan berbasis data. 6. Tidak memberikan diagnosis klinis. 7. Tidak menyimpulkan sifat kepribadian secara absolut hanya dari satu alat tes. 8. Jika data gambar tidak terbaca, tandai sebagai "data tidak terbaca" dan jangan mengarang angka.`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { imageBase64, manualData } = body as { imageBase64?: string; manualData?: Record<string, unknown> };

    if (!imageBase64 && !manualData) {
      return NextResponse.json({ error: "Gambar/PDF atau data manual wajib" }, { status: 400 });
    }

    if (manualData) {
      const periods = manualData.periods as number[] | undefined;
      let wrongPerInterval = manualData.wrongPerInterval as number[] | undefined;
      let correctedPerInterval = manualData.correctedPerInterval as number[] | undefined;
      const deviationDistances = manualData.deviationDistances as number[] | undefined;
      const jumlah = manualData.jumlah as number | undefined;
      // legacy compat: single salah/dibetulkan → distribute proportional
      const legacySalah = manualData.salah as number | undefined;
      const legacyDibetulkan = (manualData.dibetulkan ?? manualData.dibBetulkan ?? manualData.corrected) as number | undefined;
      if (!wrongPerInterval && typeof legacySalah === "number" && legacySalah > 0 && periods) {
        const total = periods.reduce((a: number, b: number) => a + b, 0) || 1;
        wrongPerInterval = periods.map((p: number) => Math.round((p / total) * legacySalah));
        // adjust sum rounding
        const sum = wrongPerInterval.reduce((a: number, b: number) => a + b, 0);
        if (sum !== legacySalah) wrongPerInterval[0] += legacySalah - sum;
      }
      if (!correctedPerInterval && typeof legacyDibetulkan === "number" && legacyDibetulkan > 0 && periods) {
        const total = periods.reduce((a: number, b: number) => a + b, 0) || 1;
        correctedPerInterval = periods.map((p: number) => Math.round((p / total) * (legacyDibetulkan as number)));
        const sumC = correctedPerInterval.reduce((a: number, b: number) => a + b, 0);
        if (sumC !== legacyDibetulkan) correctedPerInterval[0] += (legacyDibetulkan as number) - sumC;
      }

      if (!periods || !Array.isArray(periods) || periods.length !== 20) {
        return NextResponse.json({ error: "periods harus array 20 angka (20 interval × 3 menit)" }, { status: 400 });
      }
      for (let i = 0; i < periods.length; i++) {
        if (typeof periods[i] !== "number" || periods[i] < 0 || !Number.isFinite(periods[i])) {
          return NextResponse.json({ error: `Periode ${i + 1} tidak valid (harus number >=0)` }, { status: 400 });
        }
      }
      if (wrongPerInterval && wrongPerInterval.length !== 20) {
        return NextResponse.json({ error: "wrongPerInterval harus 20 angka jika disediakan" }, { status: 400 });
      }
      if (correctedPerInterval && correctedPerInterval.length !== 20) {
        return NextResponse.json({ error: "correctedPerInterval harus 20 angka jika disediakan" }, { status: 400 });
      }
      if (deviationDistances && deviationDistances.length !== 16) {
        return NextResponse.json({ error: "deviationDistances harus 16 titik (interval 3-18) jika disediakan" }, { status: 400 });
      }

      const pageCount = (manualData.pageCount as number | undefined) ?? null;
      const pauliIntervals = intervalsFromPerformances(periods as Array<number | null>, {
        wrongs: wrongPerInterval as Array<number | null> | undefined,
        correcteds: correctedPerInterval as Array<number | null> | undefined,
        deviationDistances: deviationDistances as Array<number | null> | undefined,
      });

      const analysis = analyzePauli({
        intervals: pauliIntervals,
        sourceTotal: jumlah ?? null,
        pageCount,
      });
      // Validate metadata via Zod before persist
      const { validatePauliMetadata } = await import("@/lib/validation");
      const metaCheck = validatePauliMetadata({ periods, wrongPerInterval, correctedPerInterval, metrics: analysis.metrics, patterns: analysis.patterns });
      if (!metaCheck.success) {
        return NextResponse.json({ error: "Metadata tidak valid", details: metaCheck.error.flatten() }, { status: 400 });
      }

      const interpretationStatus = getInterpretationStatus(null, false); // DESCRIPTIVE_ONLY sampai norm resmi

      const response = {
        configuration: {
          durationMinutes: DEFAULT_PAULI_CONFIG.durationMinutes,
          intervalDurationMinutes: DEFAULT_PAULI_CONFIG.intervalDurationMinutes,
          intervalCount: DEFAULT_PAULI_CONFIG.intervalCount,
          assessmentVersion: DEFAULT_PAULI_CONFIG.assessmentVersion,
          scoringVersion: DEFAULT_PAULI_CONFIG.scoringVersion,
          normVersion: DEFAULT_PAULI_CONFIG.normVersion,
          interpretationVersion: DEFAULT_PAULI_CONFIG.interpretationVersion,
          reportVersion: DEFAULT_PAULI_CONFIG.reportVersion,
        },
        dataStatus: {
          completedIntervals: analysis.metrics.completedIntervalCount,
          missingIntervals: analysis.metrics.missingIntervalCount,
          validation: analysis.validation.status,
          grandTotal: analysis.validation.grandTotal,
          errors: analysis.validation.errors,
          warnings: analysis.validation.warnings,
        },
        metrics: analysis.metrics,
        patterns: analysis.patterns,
        norm: { version: null, status: "NOT_AVAILABLE" as const },
        interpretation: { status: interpretationStatus, items: [] },
        prompt: SYSTEM_PROMPT,
        status: analysis.validation.status === "INVALID" ? "VALIDATION_FAILED" : "ANALYZED",
        requiresReview: true,
        // legacy compat
        analysis: {
          source: "manual",
          identitas: {
            nama: (manualData.nama as string) ?? "[tidak terbaca]",
            nomor: (manualData.nomor as string) ?? "[tidak terbaca]",
            tanggal: (manualData.tanggal as string) ?? "[tidak terbaca]",
          },
          ringkasan: {
            jumlah: analysis.metrics.totalPerformance,
            mean: analysis.metrics.meanPerformance,
            median: analysis.metrics.medianPerformance,
            min: analysis.metrics.minPerformance,
            max: analysis.metrics.maxPerformance,
            tinggi: analysis.metrics.high,
            sd: analysis.metrics.standardDeviation,
            cv: analysis.metrics.coefficientVariation,
            slope: analysis.metrics.slope,
            salah: analysis.metrics.totalWrong,
            dibetulkan: analysis.metrics.totalCorrected,
            errorRate: analysis.metrics.errorRate,
            correctionRate: analysis.metrics.correctionRate,
            deviationRate: analysis.metrics.deviationRate,
            enduranceIndex: analysis.metrics.enduranceIndex,
          },
          periods,
          pola: analysis.patterns.map((p) => p.code).join(", ") || "MIXED",
          patterns: analysis.patterns,
        },
      };

      const session = await getSession().catch(() => null);
      if (session) {
        const consent = await prisma.consent.findFirst({
          where: { userId: session.id, consentType: "PAULI_ANALYSIS", acceptedAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
        });
        if (!consent) {
          return NextResponse.json({ error: "Consent belum diterima untuk analisis Pauli" }, { status: 403 });
        }
        await prisma.auditLog.create({
          data: {
            userId: session.id,
            action: "PAULI_ANALYSIS_CREATED",
            module: "PAULI",
            newData: JSON.stringify({ periods, jumlah: analysis.metrics.totalPerformance, validation: analysis.validation.status }),
            tenantId: session.tenantId,
          },
        });
        try {
          const pauliAssess = await prisma.assessment.findFirst({ where: { code: "PAULI" } });
          if (pauliAssess?.currentVersionId) {
            const sess = await prisma.assessmentSession.create({
              data: {
                userId: session.id,
                assessmentVersionId: pauliAssess.currentVersionId,
                tenantId: session.tenantId,
                status: "SCORED",
                progress: 100,
                completedAt: new Date(),
                consentAcceptedAt: new Date(),
                consentVersion: "1.0",
                metadata: { periods, wrongPerInterval, correctedPerInterval, pageCount, source: "pauli-analyze" },
              },
            });
            await prisma.result.create({
              data: {
                sessionId: sess.id,
                userId: session.id,
                assessmentVersionId: pauliAssess.currentVersionId,
                rawScore: analysis.metrics.totalPerformance,
                derivedScore: analysis.metrics.meanPerformance,
                classification: analysis.metrics.sigmaCategory,
                methodologySnapshot: {
                  scoringVersion: "PAULI-SCORE-1.0",
                  normVersion: "PANDUAN-PAULI-TERPADU-v1.0",
                  generatedAt: new Date().toISOString(),
                },
                metadata: { periods, wrongPerInterval, correctedPerInterval, metrics: analysis.metrics, patterns: analysis.patterns } as never,
              },
            });
          }
        } catch {}
      }

      // Return 400 if INVALID but still include payload for debugging
      if (analysis.validation.status === "INVALID") {
        return NextResponse.json(response, { status: 400 });
      }
      return NextResponse.json(response);
    }

    return NextResponse.json({
      status: "NEEDS_MANUAL",
      message: "OCR belum aktif — silakan isi 20 periode secara manual atau unggah ulang dengan gambar yang jelas",
      prompt: SYSTEM_PROMPT,
      extracted: null,
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
