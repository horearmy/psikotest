import type { PauliInterval, ScoringProfile } from "./types";

// Sec 6.2 — prestasi generik
export function calcPerformance(
  fullColumnCount: number,
  remainder: number,
  missedAddition: number,
  trenchCount: number,
  profile: ScoringProfile
): number {
  return fullColumnCount * profile.fullColumnValue + remainder - missedAddition - trenchCount * profile.trenchPenalty;
}

// Denominator resolver Sec 9
export function resolveDenominator(profile: ScoringProfile, pageCount?: number | null): number {
  if (profile.errorDenominatorMode === "PAGE_BASED") {
    const pages = pageCount ?? 1;
    return pages > profile.pageThresholdFor500 ? profile.denominator500 : profile.denominator400;
  }
  const denom =
    profile.errorDenominatorMode === "CONFIGURED" || profile.errorDenominatorMode === "FIXED"
      ? profile.errorDenominator
      : null;
  return denom ?? profile.denominator400;
}

// Sec 8.2 / 9 — errorRate
export function calcErrorRate(totalWrong: number, profile: ScoringProfile, pageCount?: number | null): number | null {
  const denom = resolveDenominator(profile, pageCount);
  if (denom == null || denom <= 0) return null;
  return (totalWrong / denom) * 100;
}

export function calcCorrectionRate(totalCorrected: number, profile: ScoringProfile, pageCount?: number | null): number | null {
  // pakai denominator yang sama (bisa beda mode bila perlu)
  let denom: number | null = null;
  if (profile.correctionDenominatorMode === "PAGE_BASED") {
    const pages = pageCount ?? 1;
    denom = pages > profile.pageThresholdFor500 ? profile.denominator500 : profile.denominator400;
  } else {
    denom =
      profile.correctionDenominatorMode === "CONFIGURED" || profile.correctionDenominatorMode === "FIXED"
        ? profile.correctionDenominator ?? null
        : null;
    if (denom == null) denom = resolveDenominator(profile, pageCount);
  }
  if (denom == null || denom <= 0) return null;
  return (totalCorrected / denom) * 100;
}

// Sec 7.B / 7.C / 7.D — kategori dengan penanganan ambiguitas batas — panduan terpadu Sec 3
export function categorizeHa(value: number | null, profile: ScoringProfile): "Baik" | "Sedang" | "Rendah" | null {
  if (value == null) return null;
  const { baikMin, sedangMin } = profile.haThresholds;
  if (value >= baikMin) return "Baik";
  if (value >= sedangMin) return "Sedang";
  return "Rendah";
}
export function categorizePa(value: number | null, profile: ScoringProfile): "Baik" | "Sedang" | "Kurang" | null {
  if (value == null) return null;
  const { baikMax, sedangMax } = profile.paThresholds;
  if (value < baikMax) return "Baik"; // <10 Sec 14
  if (value <= sedangMax) return "Sedang"; // 10-20
  return "Kurang"; // ≥21
}
export function categorizeTr(value: number | null, profile: ScoringProfile): "Cepat" | "Sedang" | "Lambat" | null {
  if (value == null) return null;
  const { cepatMax, sedangMax } = profile.trThresholds;
  if (value <= cepatMax) return "Cepat"; // <2
  if (value <= sedangMax) return "Sedang"; // 2-4
  return "Lambat";
}
export function categorizeSigma(value: number | null, profile: ScoringProfile): "Tinggi" | "Sedang" | "Rendah" | null {
  if (value == null) return null;
  if (value >= profile.sigmaThresholds.tinggiMin) return "Tinggi";
  if (value >= profile.sigmaThresholds.sedangMin) return "Sedang";
  return "Rendah";
}
export function categorizeTi(value: number | null, profile: ScoringProfile): "Baik" | "Sedang" | "Kurang" | null {
  if (value == null) return null;
  const { baikMin, baikMax, sedangMin, sedangMax } = profile.tiThresholds;
  if (value > baikMax) return null; // di luar spec (panduan hanya definisikan ≤58)
  if (value >= baikMin) return "Baik";
  if (value > sedangMax) return null; // gap 46<x<47 — out of spec
  if (value >= sedangMin) return "Sedang";
  return "Kurang";
}
export function categorizeTp(value: number | null, profile: ScoringProfile): "Baik" | "Sedang" | "Kurang" | null {
  if (value == null) return null;
  const { baikMin, baikMax, sedangMin, sedangMax } = profile.tpThresholds;
  if (value > baikMax) return null; // di luar spec (panduan hanya definisikan ≤18)
  if (value >= baikMin) return "Baik";
  if (value > sedangMax) return null; // gap 15<x<16 — out of spec
  if (value >= sedangMin) return "Sedang";
  return "Kurang";
}
export function categorizeSa(value: number | null, profile: ScoringProfile): "Baik" | "Sedang" | "Kurang" | null {
  if (value == null) return null;
  if (value < profile.saThresholds.baikMax) return "Baik";
  if (value <= profile.saThresholds.sedangMax) return "Sedang";
  return "Kurang";
}
export function categorizeDib(value: number | null, profile: ScoringProfile): "Baik" | "Sedang" | "Kurang" | null {
  if (value == null) return null;
  if (value < profile.dibThresholds.baikMax) return "Baik";
  if (value <= profile.dibThresholds.sedangMax) return "Sedang";
  return "Kurang";
}
export function categorizeSi(value: number | null, profile: ScoringProfile): "Baik" | "Sedang" | "Kurang" | null {
  if (value == null) return null;
  const { baikMin, baikMax, sedangMin, sedangMax } = profile.siThresholds;
  if (value >= baikMin && value <= baikMax) return "Baik";
  if (value >= sedangMin && value <= sedangMax) return "Sedang";
  return "Kurang"; // <2.6 tegang atau >4.0 labil — sama-sama Kurang per tabel
}
export function siKurangDetail(value: number | null, profile: ScoringProfile): string | null {
  if (value == null) return null;
  if (value < profile.siThresholds.baikMin) return "tegang";
  if (value > profile.siThresholds.sedangMax) return "labil";
  return null;
}

// Sec 10 — deviationRate fallback
export function calcDeviationRate(
  distances: Array<number | null | undefined>,
  totalPerformance: number,
  profile: ScoringProfile
): number | null {
  const valid = distances.filter((d): d is number => typeof d === "number" && !isNaN(d)).map((d) => Math.abs(d));
  if (valid.length !== profile.deviationPointCount) return null;
  if (totalPerformance <= 0) return null;
  const sum = valid.reduce((a, b) => a + b, 0);
  return (sum * 125) / totalPerformance;
}

// Sec 12-13 — Si kuadran: Q = sum kuadran ×100 / (4×Mean); Si total = sum(Qi)×100/(16×Mean) atau rata-rata kuadran
// Input: deviationDistances untuk interval 3..18 (16 titik) dalam urutan interval
// Kita hitung absolut per kuadran:
export function calcSiQuadrants(
  deviationDistances: Array<number | null | undefined>,
  mean: number | null
): { q1: number | null; q2: number | null; q3: number | null; q4: number | null; total: number | null } {
  if (mean == null || mean === 0) return { q1: null, q2: null, q3: null, q4: null, total: null };
  const vals = deviationDistances.map((v) => (typeof v === "number" ? Math.abs(v) : null));
  // Sec 13: Kuadran I = interval 3-6 (index 2-5), II=7-10, III=11-14, IV=15-18
  const q1Vals = vals.slice(0, 4).filter((v): v is number => v != null);
  const q2Vals = vals.slice(4, 8).filter((v): v is number => v != null);
  const q3Vals = vals.slice(8, 12).filter((v): v is number => v != null);
  const q4Vals = vals.slice(12, 16).filter((v): v is number => v != null);
  if (q1Vals.length !== 4 || q2Vals.length !== 4 || q3Vals.length !== 4 || q4Vals.length !== 4) {
    return { q1: null, q2: null, q3: null, q4: null, total: null };
  }
  const q1 = (q1Vals.reduce((a, b) => a + b, 0) * 100) / (4 * mean);
const q2 = (q2Vals.reduce((a, b) => a + b, 0) * 100) / (4 * mean);
   const q3 = (q3Vals.reduce((a, b) => a + b, 0) * 100) / (4 * mean);
   const q4 = (q4Vals.reduce((a, b) => a + b, 0) * 100) / (4 * mean);
   // Rumus sumber Sec 13: Si_Total = (Si_Q1+Q2+Q3+Q4)×100/(16×Mean) — tetapi Si_Q sudah ×100/(4×Mean), jadi Si total = average
  // Untuk kompatibilitas, kita pakai rata-rata kuadran dan juga hitung via total absolut
  const totalAbs = vals.filter((v): v is number => v != null).reduce((a, b) => a + b, 0);
  const totalViaAbs = (totalAbs * 100) / (16 * mean);
  // Kembalikan totalViaAbs sebagai primary (lebih stabil), kuadran tetap terpisah
  return { q1, q2, q3, q4, total: totalViaAbs };
}

// Sec 27 — LQ
export function calcLQ(totalPerformance: number, normMean: number | null | undefined): number | null {
  if (normMean == null || normMean <= 0) return null;
  return totalPerformance / normMean;
}

// Speed — Sec 16
export function calcSpeedPerInterval(performance: number, intervalMinutes = 3): number {
  return performance / intervalMinutes;
}
export function calcAverageSpeed(totalPerformance: number, durationMinutes = 60): number {
  return totalPerformance / durationMinutes;
}

export function extractDeviationDistances(intervals: PauliInterval[]): Array<number | null> {
  const sorted = [...intervals].sort((a, b) => a.intervalNumber - b.intervalNumber);
  const withDev = sorted.filter((x) => x.deviationDistance != null).map((x) => x.deviationDistance as number);
  if (withDev.length >= 16) return withDev.slice(0, 16);
  return withDev;
}
