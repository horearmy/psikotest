// Sec 38-40 — Calculation Engine utama — diperkaya dengan analisis_tes_pauli.md Sec 7-14
import { DEFAULT_PAULI_CONFIG, getIntervalTimeRange } from "./config";
import type { PauliInterval, PauliMetrics, ScoringProfile, PauliPattern, ValidationResult } from "./types";
import { DEFAULT_SCORING_PROFILE } from "./types";
import { validateIntervals, validateGrandTotal } from "./validation";
import { calcDeviationRate, calcErrorRate, calcCorrectionRate, calcSiQuadrants, categorizeHa, categorizePa, categorizeTr, categorizeSigma, categorizeTi, categorizeTp, categorizeSa, categorizeDib, categorizeSi } from "./scoring";
import { detectPatterns } from "./patterns";

function sum(arr: number[]): number {
  return arr.reduce((a, b) => a + b, 0);
}
function median(arr: number[]): number | null {
  if (arr.length === 0) return null;
  const s = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 0 ? (s[mid - 1] + s[mid]) / 2 : s[mid];
}
function populationSD(values: number[]): number | null {
  if (values.length === 0) return null;
  const mean = sum(values) / values.length;
  const vari = sum(values.map((v) => Math.pow(v - mean, 2))) / values.length;
  return Math.sqrt(vari);
}
function sampleSD(values: number[]): number | null {
  if (values.length < 2) return null;
  const mean = sum(values) / values.length;
  const vari = sum(values.map((v) => Math.pow(v - mean, 2))) / (values.length - 1);
  return Math.sqrt(vari);
}

function calculateDeltas(intervals: PauliInterval[]): number[] {
  const valid = intervals.filter((x) => x.performance != null).sort((a, b) => a.intervalNumber - b.intervalNumber);
  const deltas: number[] = [];
  for (let i = 1; i < valid.length; i++) deltas.push((valid[i].performance as number) - (valid[i - 1].performance as number));
  return deltas;
}

function calculateSlope(intervals: PauliInterval[]): number | null {
  const points = intervals.filter((x) => x.performance != null).map((x) => ({ x: x.intervalNumber, y: x.performance as number }));
  if (points.length < 2) return null;
  const xMean = sum(points.map((p) => p.x)) / points.length;
  const yMean = sum(points.map((p) => p.y)) / points.length;
  const num = points.reduce((s, p) => s + (p.x - xMean) * (p.y - yMean), 0);
  const den = points.reduce((s, p) => s + Math.pow(p.x - xMean, 2), 0);
  return den === 0 ? null : num / den;
}

export interface AnalyzePauliInput {
  intervals: Array<Partial<PauliInterval> & { intervalNumber: number; performance?: number | null }>;
  config?: typeof DEFAULT_PAULI_CONFIG;
  profile?: ScoringProfile;
  sourceTotal?: number | null;
  pageCount?: number | null; // Sec 9: untuk denominator 400/500
}

export interface PauliAnalysis {
  metrics: PauliMetrics;
  patterns: PauliPattern[];
  validation: ReturnType<typeof validateIntervals> & { grandTotal: ReturnType<typeof validateGrandTotal> };
  config: typeof DEFAULT_PAULI_CONFIG;
  profile: ScoringProfile;
}

export function analyzePauli(input: AnalyzePauliInput): PauliAnalysis {
  const config = input.config ?? DEFAULT_PAULI_CONFIG;
  const profile = input.profile ?? DEFAULT_SCORING_PROFILE;

  const normalized: PauliInterval[] = [];
  const byNum = new Map<number, PauliInterval>();
  for (const raw of input.intervals) {
    const { startSecond, endSecond } = getIntervalTimeRange(raw.intervalNumber, config);
    byNum.set(raw.intervalNumber, {
      intervalNumber: raw.intervalNumber,
      startSecond: raw.startSecond ?? startSecond,
      endSecond: raw.endSecond ?? endSecond,
      performance: raw.performance ?? null,
      wrong: raw.wrong ?? null,
      corrected: raw.corrected ?? null,
      missedAddition: raw.missedAddition ?? null,
      trenchCount: raw.trenchCount ?? null,
      deviationDistance: raw.deviationDistance ?? null,
      peak: raw.peak ?? false,
      sessionId: raw.sessionId,
    });
  }
  for (let n = 1; n <= config.intervalCount; n++) {
    const existing = byNum.get(n);
    if (existing) normalized.push(existing);
    else {
      const { startSecond, endSecond } = getIntervalTimeRange(n, config);
      normalized.push({ intervalNumber: n, startSecond, endSecond, performance: null, wrong: null, corrected: null, missedAddition: null, trenchCount: null, deviationDistance: null });
    }
  }
  const validation = validateIntervals(normalized, config);

  const validPerf = normalized.filter((x) => x.performance != null).map((x) => x.performance as number);
  const n = validPerf.length;
  const totalPerformance = sum(validPerf);
  const sigma = totalPerformance;

  const meanPerformance = n > 0 ? totalPerformance / n : null;
  const medianPerformance = median(validPerf);

  const minPerformance = n > 0 ? Math.min(...validPerf) : null;
  const maxPerformance = n > 0 ? Math.max(...validPerf) : null;
  const minPositions = minPerformance != null ? normalized.filter((x) => x.performance === minPerformance).map((x) => x.intervalNumber) : [];
  const maxPositions = maxPerformance != null ? normalized.filter((x) => x.performance === maxPerformance).map((x) => x.intervalNumber) : [];
  const high = minPerformance != null && maxPerformance != null ? maxPerformance - minPerformance : null;
  const ti = high;

  const sd =
    n > 0
      ? profile.standardDeviationMode === "SAMPLE"
        ? sampleSD(validPerf)
        : populationSD(validPerf)
      : null;
  const cv = meanPerformance != null && meanPerformance !== 0 && sd != null ? (sd / meanPerformance) * 100 : null;

  const slope = calculateSlope(normalized);
  const deltas = calculateDeltas(normalized);
  const largestRise = deltas.length ? Math.max(...deltas) : null;
  const largestDrop = deltas.length ? Math.min(...deltas) : null;
  const meanAbsoluteChange = deltas.length ? sum(deltas.map((d) => Math.abs(d))) / deltas.length : null;

  const firstPerformance = normalized.find((x) => x.intervalNumber === 1)?.performance ?? null;
  const lastValid = validPerf.length ? validPerf[validPerf.length - 1] : null;
  const firstValid = validPerf.length ? validPerf[0] : null;
  const changeAbsolute = firstValid != null && lastValid != null ? lastValid - firstValid : null;
  const changePercent = firstValid != null && firstValid !== 0 && changeAbsolute != null ? (changeAbsolute / firstValid) * 100 : null;

  const earlyVals = normalized.filter((x) => x.intervalNumber >= 1 && x.intervalNumber <= 5 && x.performance != null).map((x) => x.performance as number);
  const middleVals = normalized.filter((x) => x.intervalNumber >= 6 && x.intervalNumber <= 15 && x.performance != null).map((x) => x.performance as number);
  const lateVals = normalized.filter((x) => x.intervalNumber >= 16 && x.intervalNumber <= 20 && x.performance != null).map((x) => x.performance as number);
  const earlyMean = earlyVals.length ? sum(earlyVals) / earlyVals.length : null;
  const middleMean = middleVals.length ? sum(middleVals) / middleVals.length : null;
  const lateMean = lateVals.length ? sum(lateVals) / lateVals.length : null;
  const enduranceIndex = earlyMean != null && earlyMean !== 0 && lateMean != null ? (lateMean / earlyMean) * 100 : null;

  const early25Vals = normalized.slice(0, Math.ceil(config.intervalCount * 0.25)).filter((x) => x.performance != null).map((x) => x.performance as number);
  const late25Vals = normalized.slice(Math.floor(config.intervalCount * 0.75)).filter((x) => x.performance != null).map((x) => x.performance as number);
  const earlyMean25 = early25Vals.length ? sum(early25Vals) / early25Vals.length : null;
  const lateMean25 = late25Vals.length ? sum(late25Vals) / late25Vals.length : null;

  // Sec 7 — derived spesifik
  const ha = firstPerformance;
  const haCategory = categorizeHa(ha, profile);
  // pa = Ha - min(1..3); jika hanya 1 data maka 0
  const paVal = (() => {
    const first3 = normalized.filter((x) => x.intervalNumber <= 3 && x.performance != null).map((x) => x.performance as number);
    if (ha == null || first3.length === 0) return null;
    return ha - Math.min(...first3);
  })();
  const paCategory = categorizePa(paVal, profile);
  const tr = minPositions.length ? Math.min(...minPositions) : null;
  const trCategory = categorizeTr(tr, profile);
  const tp = maxPositions.length ? Math.min(...maxPositions) : null;
  const tpCategory = categorizeTp(tp, profile);
  const tiCategory = categorizeTi(ti, profile);
  const sigmaCategory = n > 0 ? categorizeSigma(sigma, profile) : null;

  const totalWrong = normalized.reduce((a, x) => a + (x.wrong ?? 0), 0);
  const hasWrong = normalized.some((x) => x.wrong != null);
  const totalCorrected = normalized.reduce((a, x) => a + (x.corrected ?? 0), 0);
  const hasCorrected = normalized.some((x) => x.corrected != null);

  const pageCount = input.pageCount ?? null;
  const errorRate = hasWrong ? calcErrorRate(totalWrong, profile, pageCount) : null;
  const saPercent = errorRate;
  const saCategory = categorizeSa(saPercent, profile);
  const correctionRate = hasCorrected ? calcCorrectionRate(totalCorrected, profile, pageCount) : null;
  const dibPercent = correctionRate;
  const dibCategory = categorizeDib(dibPercent, profile);

  const devDistances = normalized.map((x) => x.deviationDistance);
  const totalDeviationDistance =
    devDistances.filter((d): d is number => typeof d === "number").reduce((a, b) => a + Math.abs(b), 0) || null;
  const devValidCount = devDistances.filter((d) => typeof d === "number").length;
  const meanDeviationDistance = totalDeviationDistance != null && devValidCount > 0 ? totalDeviationDistance / devValidCount : null;
  const deviationRate = calcDeviationRate(devDistances, totalPerformance, profile);
  // Kuadran Si Sec 12-13 — interval 3-18 (16 titik) = index 2..17
  const siQuadrants = calcSiQuadrants(devDistances.slice(2, 18), meanPerformance);
  const siCategory = categorizeSi(siQuadrants.total, profile);

  const initialResult = firstPerformance;
  const earlyWindowVals = normalized.filter((x) => x.intervalNumber >= 1 && x.intervalNumber <= profile.earlyDropWindow && x.performance != null).map((x) => x.performance as number);
  const earlyMin = earlyWindowVals.length ? Math.min(...earlyWindowVals) : null;
  const earlyDrop = initialResult != null && earlyMin != null ? initialResult - earlyMin : null;

  const peakPositions = maxPositions;
  const lowestPositions = minPositions;

  const grandTotal = validateGrandTotal(totalPerformance, input.sourceTotal ?? null);
  let finalStatus = validation.status;
  if (grandTotal.status === "MISMATCH" && finalStatus === "VALID") finalStatus = "MISMATCH";

  const metrics: PauliMetrics = {
    configuredIntervalCount: config.intervalCount,
    completedIntervalCount: validation.completedCount,
    missingIntervalCount: validation.missingCount,
    totalPerformance,
    meanPerformance,
    medianPerformance,
    sigma,
    sigmaCategory,
    ha,
    haCategory,
    pa: paVal,
    paCategory,
    tr,
    trCategory,
    ti,
    tiCategory,
    tp,
    tpCategory,
    saPercent,
    saCategory,
    dibPercent,
    dibCategory,
    siQuadrants,
    siCategory,
    pageCount,
    minPerformance,
    minPositions,
    maxPerformance,
    maxPositions,
    high,
    standardDeviation: sd,
    coefficientVariation: cv,
    slope,
    firstPerformance,
    lastPerformance: lastValid,
    changeAbsolute,
    changePercent,
    largestRise,
    largestDrop,
    meanAbsoluteChange,
    earlyMean,
    middleMean,
    lateMean,
    enduranceIndex,
    earlyMean25,
    lateMean25,
    totalWrong: hasWrong ? totalWrong : null,
    errorRate,
    totalCorrected: hasCorrected ? totalCorrected : null,
    correctionRate,
    totalDeviationDistance,
    meanDeviationDistance,
    deviationRate,
    initialResult,
    earlyDrop,
    peakPositions,
    lowestPositions,
    sourceTotal: input.sourceTotal ?? null,
    sourceTotalStatus: grandTotal.status,
    validationStatus: finalStatus as PauliMetrics["validationStatus"],
  };

  const patterns = detectPatterns(normalized, metrics);

  return {
    metrics,
    patterns,
    validation: { ...validation, grandTotal, status: finalStatus as ValidationResult["status"] },
    config,
    profile,
  };
}

// Helper untuk membangun intervals dari array performa sederhana (untuk demo/manual)
export function intervalsFromPerformances(
  performances: Array<number | null>,
  opts: { wrongs?: Array<number | null>; correcteds?: Array<number | null>; deviationDistances?: Array<number | null> } = {}
): PauliInterval[] {
  const deviations = opts.deviationDistances ?? [];
  // deviationDistances kontrak Sec 12-13: 16 titik = interval 3-18 (bukan 1-16)
  const devOffsetFromInterval1 = deviations.length === 16 ? 2 : 0;
  return performances.map((p, idx) => {
    const n = idx + 1;
    const { startSecond, endSecond } = getIntervalTimeRange(n);
    const devIdx = idx - devOffsetFromInterval1;
    return {
      intervalNumber: n,
      startSecond,
      endSecond,
      performance: p,
      wrong: opts.wrongs?.[idx] ?? null,
      corrected: opts.correcteds?.[idx] ?? null,
      deviationDistance: devIdx >= 0 && devIdx < deviations.length ? deviations[devIdx] ?? null : null,
    };
  });
}

// Deterministic demo data — tidak pakai Math.random di render, seed-based
export function seededDemoPerformances(seed = 42): number[] {
  let s = seed;
  const next = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  const base = [174, 146, 167, 161, 162, 170, 163, 165, 169, 181, 169, 187, 176, 160, 160, 158, 155, 162, 168, 165];
  return base.map((v) => {
    const noise = (next() - 0.5) * 8;
    return Math.max(120, Math.round(v + noise));
  });
}
