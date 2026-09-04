// PauliConfig — Sec 3.1, 56-57 dari spec
export const DEFAULT_PAULI_CONFIG = {
  testCode: "PAULI" as const,
  durationMinutes: 60,
  intervalDurationMinutes: 3,
  intervalCount: 20,
  assessmentVersion: "PAULI-1.0",
  scoringVersion: "PAULI-SCORE-1.0",
  normVersion: null as string | null,
  interpretationVersion: "PAULI-INT-1.0",
  reportVersion: "PAULI-REPORT-1.0",
} as const;

export type PauliConfig = typeof DEFAULT_PAULI_CONFIG;

export function getIntervalNumber(elapsedSeconds: number, config: PauliConfig = DEFAULT_PAULI_CONFIG): number {
  const n = Math.floor(elapsedSeconds / (config.intervalDurationMinutes * 60)) + 1;
  return Math.max(1, Math.min(config.intervalCount, n));
}

export function getIntervalTimeRange(intervalNumber: number, config: PauliConfig = DEFAULT_PAULI_CONFIG) {
  const dur = config.intervalDurationMinutes * 60;
  const startSecond = (intervalNumber - 1) * dur;
  const endSecond = intervalNumber * dur;
  return { startSecond, endSecond };
}
