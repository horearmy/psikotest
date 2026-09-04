// LEGACY COMPAT — now delegates to spec-compliant engine (Sec 17-22)
// Keep signature for existing imports; new code should import from ./engine directly.
import { intervalsFromPerformances, analyzePauli } from "./engine";
import { calcRhythmLabel } from "./patterns";

/** @deprecated gunakan analyzePauli dari ./engine — dipertahankan untuk kompatibilitas */
export function calcMetrics(intervals: Array<{ attempt: number; correct: number; incorrect: number; omission: number }>) {
  // Map attempt -> performance per spec
  const performances = intervals.map((i) => i.attempt);
  const wrongs = intervals.map((i) => i.incorrect);
  const corrected = intervals.map(() => 0); // legacy tidak punya corrected
  const pauliIntervals = intervalsFromPerformances(performances, {
    wrongs: wrongs as Array<number | null>,
    correcteds: corrected as Array<number | null>,
  });
  const { metrics } = analyzePauli({ intervals: pauliIntervals });

  const totalAttempt = performances.reduce((a, b) => a + b, 0);
  const totalCorrect = intervals.reduce((a, i) => a + i.correct, 0);
  const totalIncorrect = intervals.reduce((a, i) => a + i.incorrect, 0);
  const totalOmission = intervals.reduce((a, i) => a + i.omission, 0);
  const accuracy = totalAttempt ? (totalCorrect / totalAttempt) * 100 : null;
  const errorRate = totalAttempt ? (totalIncorrect / totalAttempt) * 100 : null;

  const consistencyIndex = metrics.coefficientVariation != null ? Math.max(0, 100 - metrics.coefficientVariation) : 0;
  const fluctuationIndex = metrics.coefficientVariation ?? 0;

  // Use spec-correct slope & cv for rhythm (Sec 23 — IRREGULAR reachable)
  const cv = metrics.coefficientVariation ?? 0;
  const slope = metrics.slope ?? 0;
  const rhythm = calcRhythmLabel(cv, slope);

  return {
    totalAttempt,
    totalCorrect,
    totalIncorrect,
    totalOmission,
    accuracy,
    errorRate,
    meanOutput: metrics.meanPerformance ?? 0,
    consistencyIndex,
    fluctuationIndex,
    enduranceIndex: metrics.enduranceIndex,
    slope: metrics.slope ?? 0,
    rhythm,
    mean: metrics.meanPerformance ?? 0,
    sd: metrics.standardDeviation ?? 0,
    cv: metrics.coefficientVariation ?? 0,
    // tambahan spec-compliant
    _metrics: metrics,
  };
}

// Re-export engine untuk migrasi mudah
export { analyzePauli, intervalsFromPerformances, seededDemoPerformances } from "./engine";
export { DEFAULT_PAULI_CONFIG, getIntervalNumber, getIntervalTimeRange } from "./config";
export { DEFAULT_SCORING_PROFILE } from "./types";
