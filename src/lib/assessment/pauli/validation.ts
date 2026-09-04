import type { PauliInterval, ValidationResult, SourceTotalValidation } from "./types";
import { DEFAULT_PAULI_CONFIG } from "./config";

export function validateIntervals(
  intervals: PauliInterval[],
  config = DEFAULT_PAULI_CONFIG
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (intervals.length > config.intervalCount) {
    errors.push(`Interval melebihi ${config.intervalCount} (dapat ${intervals.length})`);
  }

  const seen = new Set<number>();
  for (const it of intervals) {
    if (!Number.isInteger(it.intervalNumber) || it.intervalNumber < 1 || it.intervalNumber > config.intervalCount) {
      errors.push(`intervalNumber invalid: ${it.intervalNumber}`);
    }
    if (seen.has(it.intervalNumber)) errors.push(`duplicate interval ${it.intervalNumber}`);
    seen.add(it.intervalNumber);

    if (it.performance != null && it.performance < 0) errors.push(`negative performance interval ${it.intervalNumber}`);
    if (it.wrong != null && it.wrong < 0) errors.push(`negative wrong interval ${it.intervalNumber}`);
    if (it.corrected != null && it.corrected < 0) errors.push(`negative corrected interval ${it.intervalNumber}`);
    if (it.startSecond < 0 || it.endSecond <= it.startSecond) errors.push(`invalid timestamp interval ${it.intervalNumber}`);
    if (it.intervalNumber >= 1) {
      const expectedStart = (it.intervalNumber - 1) * config.intervalDurationMinutes * 60;
      const expectedEnd = it.intervalNumber * config.intervalDurationMinutes * 60;
      if (it.startSecond !== expectedStart || it.endSecond !== expectedEnd) {
        warnings.push(`timestamp mismatch interval ${it.intervalNumber}: expected ${expectedStart}-${expectedEnd}, got ${it.startSecond}-${it.endSecond}`);
      }
    }
  }

  // missing
  const present = intervals.filter((x) => x.performance != null).length;
  const missing = config.intervalCount - present;

  let status: ValidationResult["status"] = "VALID";
  if (errors.length > 0) status = "INVALID";
  else if (missing > 0 && missing < config.intervalCount) status = "INCOMPLETE";
  else if (missing === config.intervalCount) status = "WARNING";
  else if (warnings.length > 0) status = "WARNING";

  return { status, errors, warnings, completedCount: present, missingCount: missing };
}

export function validateGrandTotal(
  calculatedTotal: number,
  sourceTotal?: number | null
): SourceTotalValidation {
  if (sourceTotal == null) return { calculatedTotal, status: "NOT_AVAILABLE" };
  const diff = sourceTotal - calculatedTotal;
  return {
    sourceTotal,
    calculatedTotal,
    difference: diff,
    status: diff === 0 ? "MATCH" : "MISMATCH",
  };
}
