// Sec 4-5, 36, 37, 56 — model data Pauli sesuai spec

export interface PauliInterval {
  sessionId?: string;
  intervalNumber: number; // 1..20
  startSecond: number;
  endSecond: number;
  performance?: number | null; // Pi — null = tidak tersedia (jangan 0-kan)
  wrong?: number | null; // Si
  corrected?: number | null; // Di pembetulan
  missedAddition?: number | null;
  trenchCount?: number | null;
  deviationDistance?: number | null; // Di untuk 16 titik penyimpangan
  peak?: boolean;
}

export interface PauliMetrics {
  configuredIntervalCount: number;
  completedIntervalCount: number;
  missingIntervalCount: number;

  totalPerformance: number; // Sigma Sec 5.2 / 7.A
  meanPerformance: number | null; // Sigma/20

  // Derived spesifik — panduan terpadu Sec 3 / analisis_tes_pauli.md Sec 7 — 8 parameter + Si kuadran
  sigma: number; // alias totalPerformance
  sigmaCategory: "Tinggi" | "Sedang" | "Rendah" | null; // ≥3000 / 2351-3000 / ≤2350
  ha: number | null; // Sec 7.B: score[1]
  haCategory: "Baik" | "Sedang" | "Rendah" | null; // ≥180 / 165-180 / ≤165
  pa: number | null; // Sec 7.C: Ha - min(1..3)
  paCategory: "Baik" | "Sedang" | "Kurang" | null; // <10 / 10-20 / ≥21 (Jelek→Kurang per panduan terpadu)
  tr: number | null; // Sec 7.D: argmin 1..20
  trCategory: "Cepat" | "Sedang" | "Lambat" | null; // <2 / 2-4 / >4
  ti: number | null; // Sec 10: max-min alias high
  tiCategory: "Baik" | "Sedang" | "Kurang" | null; // 47-58 / 36-46 / ≤35
  tp: number | null; // Sec 11: argmax
  tpCategory: "Baik" | "Sedang" | "Kurang" | null; // 16-18 / 13-15 / ≤12
  saPercent: number | null; // Sec 9: errors*100/denom
  saCategory: "Baik" | "Sedang" | "Kurang" | null; // <0.6 / 0.6-1.5 / >1.5
  dibPercent: number | null; // Sec 9
  dibCategory: "Baik" | "Sedang" | "Kurang" | null; // <0.7 / 0.7-2.0 / >2.0
  siQuadrants: { q1: number | null; q2: number | null; q3: number | null; q4: number | null; total: number | null }; // Sec 12-13
  siCategory: "Baik" | "Sedang" | "Kurang" | null; // 2.6-3.0 / 3.1-4.0 / <2.6 atau >4.0 (tegang/labil)
  pageCount: number | null; // untuk denominator 400/500

  medianPerformance: number | null;

  minPerformance: number | null;
  minPositions: number[];

  maxPerformance: number | null;
  maxPositions: number[];

  high: number | null; // max - min = Ti

  standardDeviation: number | null;
  coefficientVariation: number | null; // CV%

  slope: number | null;

  firstPerformance: number | null; // P1
  lastPerformance: number | null;

  changeAbsolute: number | null; // last - first
  changePercent: number | null;

  largestRise: number | null;
  largestDrop: number | null;
  meanAbsoluteChange: number | null;

  earlyMean: number | null; // interval 1-5
  middleMean: number | null; // 6-15
  lateMean: number | null; // 16-20

  enduranceIndex: number | null; // late/early *100

  // Legacy 25% slices for compat
  earlyMean25: number | null;
  lateMean25: number | null;

  totalWrong: number | null;
  errorRate: number | null; // alias saPercent

  totalCorrected: number | null;
  correctionRate: number | null; // alias dibPercent

  totalDeviationDistance: number | null;
  meanDeviationDistance: number | null;
  deviationRate: number | null; // alias siQuadrants.total fallback

  initialResult: number | null; // P1
  earlyDrop: number | null; // P1 - min early window

  peakPositions: number[];
  lowestPositions: number[];

  // tambahan untuk report completeness
  sourceTotal?: number | null;
  sourceTotalStatus?: "MATCH" | "MISMATCH" | "NOT_AVAILABLE";
  validationStatus: "VALID" | "WARNING" | "INCOMPLETE" | "MISMATCH" | "INVALID";
}

export interface PauliPattern {
  code:
    | "INCREASING"
    | "DECREASING"
    | "STABLE"
    | "FLUCTUATING"
    | "EARLY_PEAK"
    | "MIDDLE_PEAK"
    | "LATE_PEAK"
    | "EARLY_DROP"
    | "RECOVERY"
    | "POST_PEAK_DECLINE"
    | "END_STABILIZATION"
    | "MIXED";
  confidence?: number;
  evidence: { metric: string; value: number | string }[];
}

export interface ScoringProfile {
  code: string;
  version: string;
  fullColumnValue: number; // default 50
  trenchPenalty: number; // default 50
  errorDenominatorMode: "FIXED" | "CONFIGURED" | "MANUAL" | "PAGE_BASED";
  errorDenominator?: number;
  correctionDenominatorMode: "FIXED" | "CONFIGURED" | "MANUAL" | "PAGE_BASED";
  correctionDenominator?: number;
  // PAGE_BASED: 400 bila pages<=1, 500 bila >1 (analisis_tes_pauli.md Sec 9)
  pageThresholdFor500: number; // default 1 (artinya >1 halaman → 500)
  denominator400: number; // 400
  denominator500: number; // 500
  deviationPointCount: number; // 16
  deviationFormula: "MEAN_DISTANCE_OVER_MEAN_PERFORMANCE" | "SUM_DISTANCE_TIMES_125_OVER_TOTAL" | "QUADRANT";
  standardDeviationMode: "POPULATION" | "SAMPLE";
  earlyDropWindow: number; // default 6
  normMeanPerformance?: number; // untuk LQ
  // Norma Ha/Pa/Tr/Sigma/Ti/Sa/Dib/Si — panduan terpadu Sec 3 Tab + Sec 23 ambiguitas
  haThresholds: { baikMin: number; sedangMin: number }; // {180,165}
  paThresholds: { baikMax: number; sedangMax: number }; // {10,20} — <10 Baik
  trThresholds: { cepatMax: number; sedangMax: number }; // {1,4} — <2 Cepat
  sigmaThresholds: { tinggiMin: number; sedangMin: number }; // {3000,2351}
  tiThresholds: { baikMin: number; baikMax: number; sedangMin: number; sedangMax: number }; // {47,58,36,46}
  tpThresholds: { baikMin: number; baikMax: number; sedangMin: number; sedangMax: number }; // {16,18,13,15}
  saThresholds: { baikMax: number; sedangMax: number }; // {0.6,1.5}
  dibThresholds: { baikMax: number; sedangMax: number }; // {0.7,2.0}
  siThresholds: { baikMin: number; baikMax: number; sedangMin: number; sedangMax: number }; // {2.6,3.0,3.1,4.0}
}

export const DEFAULT_SCORING_PROFILE: ScoringProfile = {
  code: "PAULI-DEFAULT",
  version: "1.0",
  fullColumnValue: 50,
  trenchPenalty: 50,
  errorDenominatorMode: "PAGE_BASED",
  errorDenominator: 400,
  correctionDenominatorMode: "PAGE_BASED",
  correctionDenominator: 400,
  pageThresholdFor500: 1,
  denominator400: 400,
  denominator500: 500,
  deviationPointCount: 16,
  deviationFormula: "QUADRANT",
  standardDeviationMode: "POPULATION",
  earlyDropWindow: 6,
  haThresholds: { baikMin: 180, sedangMin: 165 },
  paThresholds: { baikMax: 10, sedangMax: 20 },
  trThresholds: { cepatMax: 1, sedangMax: 4 },
  sigmaThresholds: { tinggiMin: 3000, sedangMin: 2351 },
  tiThresholds: { baikMin: 47, baikMax: 58, sedangMin: 36, sedangMax: 46 },
  tpThresholds: { baikMin: 16, baikMax: 18, sedangMin: 13, sedangMax: 15 },
  saThresholds: { baikMax: 0.6, sedangMax: 1.5 },
  dibThresholds: { baikMax: 0.7, sedangMax: 2.0 },
  siThresholds: { baikMin: 2.6, baikMax: 3.0, sedangMin: 3.1, sedangMax: 4.0 },
};

export interface ValidationResult {
  status: PauliMetrics["validationStatus"];
  errors: string[];
  warnings: string[];
  completedCount: number;
  missingCount: number;
}

export interface SourceTotalValidation {
  sourceTotal?: number;
  calculatedTotal: number;
  difference?: number;
  status: "MATCH" | "MISMATCH" | "NOT_AVAILABLE";
}
