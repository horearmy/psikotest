// Sec 28-29 — Normative engine placeholder (DESCRIPTIVE_ONLY sampai norm resmi divalidasi)
// Tidak hard-code cutoff; semua via profile versioned.

export interface NormRule {
  metric: "performance" | "errorRate" | "correctionRate" | "deviationRate" | "high" | "peakPosition" | "LQ";
  min?: number;
  max?: number;
  category: string;
  interpretationKey: string;
}

export interface NormProfile {
  normVersion: string;
  population: string;
  source?: string;
  effectiveDate?: string;
  rules: NormRule[];
}

// Default kosong = DESCRIPTIVE_ONLY
export const NO_NORM: { status: "DESCRIPTIVE_ONLY"; profile: null } = {
  status: "DESCRIPTIVE_ONLY",
  profile: null,
};

export function applyNorm(
  metric: NormRule["metric"],
  value: number | null,
  profile: NormProfile | null
): { category: string | null; rule: NormRule | null } {
  if (value == null || !profile) return { category: null, rule: null };
  const rule = profile.rules.find(
    (r) => r.metric === metric && (r.min == null || value >= r.min) && (r.max == null || value <= r.max)
  );
  return { category: rule?.category ?? null, rule: rule ?? null };
}

// Interpretasi status Sec 52
export type InterpretationStatus = "RAW_ONLY" | "DESCRIPTIVE_ONLY" | "NORM_REFERENCED" | "PROFESSIONALLY_REVIEWED" | "FINAL";

export function getInterpretationStatus(normProfile: NormProfile | null, reviewed: boolean): InterpretationStatus {
  if (reviewed) return "PROFESSIONALLY_REVIEWED";
  if (normProfile) return "NORM_REFERENCED";
  return "DESCRIPTIVE_ONLY";
}
