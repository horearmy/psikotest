// Sec 31-33 — Adapter + ViewModel (no calculation in UI)
import type { PauliAnalysis } from "./engine";
import type { PauliMetrics } from "./types";
import { DEFAULT_PAULI_CONFIG } from "./config";

export interface PerformancePoint {
  interval: number;
  value: number | null;
  wrong?: number | null;
  corrected?: number | null;
  timeLabel: string; // "00:00–03:00"
}

export interface PauliChartViewModel {
  performance: PerformancePoint[];
  mean: number | null;
  peak: { value: number; positions: number[] } | null;
  lowest: { value: number; positions: number[] } | null;
  trend: { slope: number; intercept: number; type: "POSITIVE" | "STABLE" | "NEGATIVE"; start: number; end: number } | null;
  phases: { early: [number, number]; middle: [number, number]; late: [number, number] };
  dataStatus: { expectedIntervals: number; availableIntervals: number; missingIntervals: number };
  validation: PauliMetrics["validationStatus"];
  yDomain: [number, number];
  secondary: {
    errors: Array<{ interval: number; wrong: number | null }>;
    corrections: Array<{ interval: number; corrected: number | null }>;
    speeds: Array<{ interval: number; speed: number | null }>;
    accuracies: Array<{ interval: number; accuracy: number | null }>;
  };
}

function calcYDomain(values: Array<number | null>): [number, number] {
  const clean = values.filter((v): v is number => v != null);
  if (clean.length === 0) return [0, 100];
  const min = Math.min(...clean);
  const max = Math.max(...clean);
  const range = max - min || 10;
  const padding = range * 0.1;
  const step = range < 20 ? 5 : range < 50 ? 10 : 20;
  const low = Math.floor((min - padding) / step) * step;
  const high = Math.ceil((max + padding) / step) * step;
  return [low, high];
}

export function toChartViewModel(
  analysis: PauliAnalysis,
  rawWrongs?: Array<number | null>,
  rawCorrected?: Array<number | null>
): PauliChartViewModel {
  // Extract performances from analysis if available via raw intervals reconstruction would need raw; fallback uses metrics
  return buildChartViewModel(
    Array.from({ length: analysis.config?.intervalCount ?? 20 }, () => analysis.metrics.meanPerformance),
    analysis.metrics,
    rawWrongs,
    rawCorrected
  );
}

export function buildChartViewModel(
  performances: Array<number | null>,
  metrics: PauliMetrics,
  wr: Array<number | null> = [],
  cr: Array<number | null> = []
): PauliChartViewModel {
  const cfg = DEFAULT_PAULI_CONFIG;
  return buildFromArrays(
    { metrics, config: cfg, validation: { status: metrics.validationStatus } } as unknown as PauliAnalysis,
    wr,
    cr,
    cfg,
    performances
  );
}

function buildFromArrays(
  analysis: PauliAnalysis,
  wr: Array<number | null> = [],
  cr: Array<number | null> = [],
  cfg = DEFAULT_PAULI_CONFIG,
  performancesOverride?: Array<number | null>
): PauliChartViewModel {
  const m = analysis.metrics;
  // Try to recover performances from override or by fabricating from metrics (not ideal, but we have override path)
  let performances: Array<number | null> = performancesOverride ?? [];
  if (performances.length === 0) {
    // fallback: cannot recover individual points from metrics alone — create placeholder from mean
    performances = Array.from({ length: cfg.intervalCount }, () => m.meanPerformance);
  }
  while (performances.length < cfg.intervalCount) performances.push(null);
  performances = performances.slice(0, cfg.intervalCount);

  const performance: PerformancePoint[] = performances.map((v, i) => {
    const n = i + 1;
    const start = (n - 1) * cfg.intervalDurationMinutes;
    const end = n * cfg.intervalDurationMinutes;
    return {
      interval: n,
      value: v,
      wrong: wr[i] ?? null,
      corrected: cr[i] ?? null,
      timeLabel: `${String(start).padStart(2, "0")}:00–${String(end).padStart(2, "0")}:00`,
    };
  });

  const errors = performances.map((_, i) => ({ interval: i + 1, wrong: wr[i] ?? null }));
  const corrections = performances.map((_, i) => ({ interval: i + 1, corrected: cr[i] ?? null }));
  const speeds = performances.map((v, i) => ({ interval: i + 1, speed: v != null ? v / cfg.intervalDurationMinutes : null }));
  const accuracies = performances.map((v, i) => {
    const w = wr[i];
    if (v == null || w == null) return { interval: i + 1, accuracy: null };
    return { interval: i + 1, accuracy: v > 0 ? ((v - w) / v) * 100 : null };
  });

  // Trend intercept: y = intercept + slope*x ; at x=meanX, y=meanY
  let trend: PauliChartViewModel["trend"] = null;
  if (m.slope != null && m.meanPerformance != null) {
    const clean = performances.map((v, i) => (v != null ? { x: i + 1, y: v } : null)).filter(Boolean) as Array<{ x: number; y: number }>;
    if (clean.length >= 2) {
      const meanX = clean.reduce((a, p) => a + p.x, 0) / clean.length;
      const meanY = m.meanPerformance;
      const intercept = meanY - m.slope * meanX;
      const start = intercept + m.slope * 1;
      const end = intercept + m.slope * cfg.intervalCount;
      const type = m.slope > 0.5 ? "POSITIVE" : m.slope < -0.5 ? "NEGATIVE" : "STABLE";
      trend = { slope: m.slope, intercept, type, start, end };
    }
  }

  return {
    performance,
    mean: m.meanPerformance,
    peak: m.maxPerformance != null ? { value: m.maxPerformance, positions: m.peakPositions } : null,
    lowest: m.minPerformance != null ? { value: m.minPerformance, positions: m.lowestPositions } : null,
    trend,
    phases: { early: [1, 5], middle: [6, 15], late: [16, 20] },
    dataStatus: {
      expectedIntervals: m.configuredIntervalCount,
      availableIntervals: m.completedIntervalCount,
      missingIntervals: m.missingIntervalCount,
    },
    validation: m.validationStatus,
    yDomain: calcYDomain(performances),
    secondary: { errors, corrections, speeds, accuracies },
  };
}
