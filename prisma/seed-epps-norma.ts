/**
 * Seed D6: persist EPPS scoring key standar + red-line standar ke AssessmentVersion,
 * lalu buat "norma awal" (AWAL) ke NormTable untuk 15 skala (rawScore 0..28).
 *
 * Norma awal bersifat deterministik (kira-kira normal, mean 14, sd 4) dan
 * ditandai versi "EPPS-NORM-AWAL-1.0" — siap diganti dengan norma rias yang
 * berdasarkan data normatif sesungguhnya.
 */
import { PrismaClient } from "@prisma/client";
import { EPPS_CONFIG, EPPS_SCALES } from "../src/lib/assessment/epps/config";
import { SCORING_KEY_V1, CONSISTENCY_PAIRS } from "../src/lib/assessment/epps/scoring-key";

const prisma = new PrismaClient();

function normCdf(z: number): number {
  if (z < -6) return 0;
  if (z > 6) return 1;
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804014327 * Math.exp((-z * z) / 2);
  const p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z >= 0 ? 1 - p : p;
}

function percentileAwal(rawScore: number, mean = 14, sd = 4): number {
  const z = (rawScore - mean) / sd;
  return Math.min(99, Math.max(0, Math.round(100 * normCdf(z))));
}

async function main() {
  const epps = await prisma.assessment.findFirst({ where: { code: "EPPS" } });
  if (!epps) throw new Error("Assessment EPPS tidak ditemukan — jalankan prisma/seed.ts dulu");
  const ver = await prisma.assessmentVersion.findFirst({ where: { assessmentId: epps.id, version: "1.0" } });
  if (!ver) throw new Error("Version EPPS 1.0 tidak ditemukan");

  const redLine = {
    redLineNumbers: EPPS_CONFIG.redLineNumbers,
    consistencyPairs: CONSISTENCY_PAIRS,
    threshold: EPPS_CONFIG.threshold,
    totalS: EPPS_CONFIG.totalS,
    maxS: EPPS_CONFIG.maxS,
    meanS: EPPS_CONFIG.meanS,
  };

  await prisma.assessmentVersion.update({
    where: { id: ver.id },
    data: {
      scoringKey: SCORING_KEY_V1 as unknown as never,
      redLine: redLine as unknown as never,
      scoringVersion: "EPPS-KEY-1.0",
    },
  });

  const keyEntries = Object.keys(SCORING_KEY_V1);
  let nullKeys = 0;
  for (const k of keyEntries) {
    const e = SCORING_KEY_V1[Number(k)];
    if (!e?.A || !e?.B) nullKeys++;
  }

  await prisma.normTable.deleteMany({ where: { versionId: ver.id } });
  const rows: Array<{
    versionId: string;
    population: string;
    rawScore: number;
    percentile: number;
    stenScore: number;
  }> = [];
  for (const code of EPPS_SCALES) {
    for (let r = 0; r <= EPPS_CONFIG.maxS; r++) {
      const pct = percentileAwal(r);
      // Sten untuk skala 0..28: dasar kira-kira (raw/28)*9 + 1, dibulatkan
      const sten = Math.min(9, Math.max(1, Math.round((r / EPPS_CONFIG.maxS) * 8 + 1)));
      rows.push({ versionId: ver.id, population: code, rawScore: r, percentile: pct, stenScore: sten });
    }
  }
  await prisma.normTable.createMany({ data: rows });
  const normCount = await prisma.normTable.count({ where: { versionId: ver.id } });

  await prisma.assessmentVersion.update({ where: { id: ver.id }, data: { normVersion: "EPPS-NORM-AWAL-1.0" } });

  console.log(`EPPS versi ${ver.version}:`);
  console.log(`  scoringKey  = ${keyEntries.length} entri (null A/B: ${nullKeys}) → scoringVersion EPPS-KEY-1.0`);
  console.log(`  redLine     = ${redLine.redLineNumbers.length} nomor, ${redLine.consistencyPairs.length} pasangan, threshold ${redLine.threshold}`);
  console.log(`  norma awal  = ${EPPS_SCALES.length} skala x ${EPPS_CONFIG.maxS + 1} baris = ${normCount} baris → normVersion EPPS-NORM-AWAL-1.0`);
  console.log(`  selesai. ready scoring+norma → silakan publish ulang versi EPPS 1.0 bila perlu.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());