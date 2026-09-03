export function calcMetrics(intervals: Array<{ attempt: number; correct: number; incorrect: number; omission: number }>) {
  const totalAttempt = intervals.reduce((a, i) => a + i.attempt, 0);
  const totalCorrect = intervals.reduce((a, i) => a + i.correct, 0);
  const totalIncorrect = intervals.reduce((a, i) => a + i.incorrect, 0);
  const totalOmission = intervals.reduce((a, i) => a + i.omission, 0);
  const accuracy = totalAttempt ? (totalCorrect / totalAttempt) * 100 : null;
  const errorRate = totalAttempt ? (totalIncorrect / totalAttempt) * 100 : null;
  const meanOutput = intervals.length ? totalAttempt / intervals.length : 0;

  const outputs = intervals.map((i) => i.attempt);
  const mean = outputs.length ? outputs.reduce((a, b) => a + b, 0) / outputs.length : 0;
  const variance = outputs.length ? outputs.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / outputs.length : 0;
  const sd = Math.sqrt(variance);
  const cv = mean ? (sd / mean) * 100 : 0;
  const consistencyIndex = Math.max(0, 100 - cv);
  const fluctuationIndex = cv;

  const early = intervals.slice(0, Math.ceil(intervals.length * 0.25));
  const late = intervals.slice(Math.floor(intervals.length * 0.75));
  const earlyMean = early.length ? early.reduce((a, i) => a + i.attempt, 0) / early.length : 0;
  const lateMean = late.length ? late.reduce((a, i) => a + i.attempt, 0) / late.length : 0;
  const enduranceIndex = earlyMean ? (lateMean / earlyMean) * 100 : null;

  const slope = (() => {
    const n = intervals.length;
    if (n < 2) return 0;
    const xs = intervals.map((_, i) => i);
    const ys = outputs;
    const meanX = xs.reduce((a, b) => a + b, 0) / n;
    const num = xs.reduce((a, x, i) => a + (x - meanX) * (ys[i] - mean), 0);
    const den = xs.reduce((a, x) => a + Math.pow(x - meanX, 2), 0);
    return den ? num / den : 0;
  })();

  let rhythm: "STABLE" | "ACCELERATING" | "DECELERATING" | "FLUCTUATING" | "IRREGULAR" = "STABLE";
  if (cv > 20) rhythm = "FLUCTUATING";
  else if (slope > 0.5) rhythm = "ACCELERATING";
  else if (slope < -0.5) rhythm = "DECELERATING";

  return {
    totalAttempt,
    totalCorrect,
    totalIncorrect,
    totalOmission,
    accuracy,
    errorRate,
    meanOutput,
    consistencyIndex,
    fluctuationIndex,
    enduranceIndex,
    slope,
    rhythm,
    mean,
    sd,
    cv,
  };
}
