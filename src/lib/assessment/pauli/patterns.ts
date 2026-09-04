import type { PauliMetrics, PauliPattern } from "./types";
import type { PauliInterval } from "./types";

// Sec 18-20, 23, 32

export function detectPatterns(
  intervals: PauliInterval[],
  metrics: PauliMetrics
): PauliPattern[] {
  const patterns: PauliPattern[] = [];
  const values = intervals.filter((x) => x.performance != null).map((x) => x.performance as number);
  if (values.length < 2) return patterns;

  const { slope, coefficientVariation: cv, largestRise, largestDrop, meanAbsoluteChange } = metrics;

  // Slope-based trend
  if (slope != null) {
    if (Math.abs(slope) < 0.3 && (cv ?? 0) < 10) {
      patterns.push({ code: "STABLE", evidence: [{ metric: "slope", value: slope }, { metric: "cv", value: cv ?? 0 }] });
    } else if (slope > 0.5 && (cv ?? 0) < 20) {
      patterns.push({ code: "INCREASING", evidence: [{ metric: "slope", value: slope }] });
    } else if (slope < -0.5 && (cv ?? 0) < 20) {
      patterns.push({ code: "DECREASING", evidence: [{ metric: "slope", value: slope }] });
    } else if ((cv ?? 0) >= 15) {
      patterns.push({ code: "FLUCTUATING", evidence: [{ metric: "cv", value: cv ?? 0 }, { metric: "meanAbsoluteChange", value: meanAbsoluteChange ?? 0 }] });
    } else {
      patterns.push({ code: "MIXED", confidence: 0.5, evidence: [{ metric: "slope", value: slope }, { metric: "cv", value: cv ?? 0 }] });
    }
  }

  // Peak location Sec 32.1
  if (metrics.peakPositions.length > 0) {
    const firstPeak = Math.min(...metrics.peakPositions);
    if (firstPeak <= 6) patterns.push({ code: "EARLY_PEAK", evidence: [{ metric: "peakPositions", value: metrics.peakPositions.join(",") }] });
    else if (firstPeak >= 15) patterns.push({ code: "LATE_PEAK", evidence: [{ metric: "peakPositions", value: metrics.peakPositions.join(",") }] });
    else patterns.push({ code: "MIDDLE_PEAK", evidence: [{ metric: "peakPositions", value: metrics.peakPositions.join(",") }] });

    // Post-peak decline: after peak, late < middle
    if (metrics.peakPositions.includes(Math.min(...metrics.peakPositions))) {
      if (metrics.middleMean != null && metrics.lateMean != null && metrics.lateMean < metrics.middleMean) {
        patterns.push({ code: "POST_PEAK_DECLINE", evidence: [{ metric: "middleMean", value: metrics.middleMean }, { metric: "lateMean", value: metrics.lateMean }] });
      }
    }
  }

  // Early drop
  if (metrics.earlyDrop != null && metrics.earlyDrop > 10) {
    patterns.push({ code: "EARLY_DROP", evidence: [{ metric: "earlyDrop", value: metrics.earlyDrop }] });
  }

  // Recovery: early < middle and late stabilizes
  if (metrics.earlyMean != null && metrics.middleMean != null && metrics.middleMean > metrics.earlyMean + 5) {
    const recovered = metrics.lateMean != null && Math.abs(metrics.lateMean - metrics.middleMean) < 10;
    if (recovered) patterns.push({ code: "RECOVERY", evidence: [{ metric: "earlyMean", value: metrics.earlyMean }, { metric: "middleMean", value: metrics.middleMean }] });
  }

  // End stabilization: delta late small
  if (largestRise != null && largestDrop != null && Math.abs(largestRise) < 8 && Math.abs(largestDrop) < 8) {
    patterns.push({ code: "END_STABILIZATION", evidence: [{ metric: "largestRise", value: largestRise }, { metric: "largestDrop", value: largestDrop }] });
  }

  return patterns;
}

// Utility for work rhythm (Sec 23) — kept for compat with old metrics.rhythm
export function calcRhythmLabel(
  cv: number | null,
  slope: number | null
): "STABLE" | "ACCELERATING" | "DECELERATING" | "FLUCTUATING" | "IRREGULAR" | "MIXED" {
  if (cv == null || slope == null) return "STABLE";
  if (cv > 20) return "FLUCTUATING";
  // IRREGULAR threshold configurable: here CV>15 + sign changes high approximated
  if (cv > 15 && Math.abs(slope) < 0.2) return "IRREGULAR";
  if (slope > 0.5) return "ACCELERATING";
  if (slope < -0.5) return "DECELERATING";
  if (Math.abs(slope) <= 0.5 && cv <= 15) return "STABLE";
  return "MIXED";
}
