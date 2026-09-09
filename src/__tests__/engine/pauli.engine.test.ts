import { describe, it, expect } from "vitest";
import { analyzePauli, intervalsFromPerformances } from "@/lib/assessment/pauli/engine";
import { DEFAULT_SCORING_PROFILE } from "@/lib/assessment/pauli/types";
import { calcErrorRate, calcCorrectionRate, calcDeviationRate, calcSiQuadrants, categorizeHa, categorizePa, categorizeTr, categorizeSigma, categorizeTi, categorizeTp, categorizeSa, categorizeDib, categorizeSi, siKurangDetail, calcLQ, calcSpeedPerInterval, calcAverageSpeed } from "@/lib/assessment/pauli/scoring";
import { resolveDenominator } from "@/lib/assessment/pauli/scoring";

const PERF_20 = [174, 146, 167, 161, 162, 170, 163, 165, 169, 181, 169, 187, 176, 160, 160, 158, 155, 162, 168, 165];

describe("Pauli engine — analyzePauli", () => {
  it("happy path 20 interval — semua metric populated", () => {
    const intervals = intervalsFromPerformances(PERF_20);
    const result = analyzePauli({ intervals });
    expect(result.metrics.configuredIntervalCount).toBe(20);
    expect(result.metrics.completedIntervalCount).toBe(20);
    expect(result.metrics.missingIntervalCount).toBe(0);
    expect(result.metrics.totalPerformance).toBe(PERF_20.reduce((a, b) => a + b, 0));
    expect(result.metrics.meanPerformance).toBeCloseTo(PERF_20.reduce((a, b) => a + b, 0) / 20, 5);
    expect(result.metrics.ha).toBe(PERF_20[0]);
    expect(result.metrics.minPerformance).toBe(Math.min(...PERF_20));
    expect(result.metrics.maxPerformance).toBe(Math.max(...PERF_20));
    expect(result.metrics.high).toBe(Math.max(...PERF_20) - Math.min(...PERF_20));
    expect(result.metrics.ti).toBe(result.metrics.high);
    expect(result.metrics.validationStatus).toBe("VALID");
  });

  it("<20 interval → completedCount < 20, validationStatus INCOMPLETE", () => {
    const intervals = intervalsFromPerformances(PERF_20.slice(0, 19));
    const result = analyzePauli({ intervals });
    expect(result.metrics.completedIntervalCount).toBe(19);
    expect(result.metrics.missingIntervalCount).toBe(1);
    expect(result.metrics.validationStatus).toBe("INCOMPLETE");
  });

  it("semua null → INCOMPLETE, totalPerformance 0, sigmaCategory null (bukan Rendah)", () => {
    const intervals = intervalsFromPerformances(Array(20).fill(null));
    const result = analyzePauli({ intervals });
    expect(result.metrics.completedIntervalCount).toBe(0);
    expect(result.metrics.totalPerformance).toBe(0);
    expect(result.metrics.meanPerformance).toBeNull();
    expect(result.metrics.sigma).toBe(0);
    expect(result.metrics.sigmaCategory).toBeNull(); // jujur: tidak ada data, tidak ada kategori
  });

  it("Ha boundary: tepat baikMin (180) → Baik", () => {
    const intervals = intervalsFromPerformances([180, 100, 100, ...Array(17).fill(100)]);
    const r = analyzePauli({ intervals });
    expect(r.metrics.ha).toBe(180);
    expect(r.metrics.haCategory).toBe("Baik");
  });

  it("Ha boundary: sedangMin (165) → Sedang", () => {
    const intervals = intervalsFromPerformances([165, 100, 100, ...Array(17).fill(100)]);
    const r = analyzePauli({ intervals });
    expect(r.metrics.haCategory).toBe("Sedang");
  });

  it("Ha boundary: di bawah sedangMin (164) → Rendah", () => {
    const intervals = intervalsFromPerformances([164, 100, 100, ...Array(17).fill(100)]);
    const r = analyzePauli({ intervals });
    expect(r.metrics.haCategory).toBe("Rendah");
  });

  it("Pa = Ha - min(1..3); Pa<10 → Baik", () => {
    const intervals = intervalsFromPerformances([180, 178, 179, ...Array(17).fill(150)]);
    const r = analyzePauli({ intervals });
    expect(r.metrics.pa).toBe(180 - 178);
    expect(r.metrics.paCategory).toBe("Baik");
  });

  it("Pa boundary: 10 → Sedang", () => {
    const intervals = intervalsFromPerformances([180, 170, 170, ...Array(17).fill(150)]);
    const r = analyzePauli({ intervals });
    expect(r.metrics.pa).toBe(10);
    expect(r.metrics.paCategory).toBe("Sedang");
  });

  it("Tr = argmin pertama; Tp = argmax pertama", () => {
    const intervals = intervalsFromPerformances([100, 50, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 200, 100, 100, 100]);
    const r = analyzePauli({ intervals });
    expect(r.metrics.tr).toBe(2);
    expect(r.metrics.tp).toBe(17);
  });

  it("Sigma categorization: 3000 → Tinggi", () => {
    const intervals = intervalsFromPerformances(Array(20).fill(150));
    const r = analyzePauli({ intervals });
    expect(r.metrics.sigma).toBe(3000);
    expect(r.metrics.sigmaCategory).toBe("Tinggi");
  });

  it("sourceTotal mismatch → status MISMATCH", () => {
    const intervals = intervalsFromPerformances(PERF_20);
    const r = analyzePauli({ intervals, sourceTotal: 1 });
    expect(r.validation.grandTotal.status).toBe("MISMATCH");
  });

  it("deterministic — input sama → output sama", () => {
    const intervals = intervalsFromPerformances(PERF_20);
    const r1 = analyzePauli({ intervals });
    const r2 = analyzePauli({ intervals });
    expect(r1.metrics.totalPerformance).toBe(r2.metrics.totalPerformance);
    expect(JSON.stringify(r1.metrics)).toBe(JSON.stringify(r2.metrics));
  });

  it("errorRate dan correctionRate saat wrong/corrected ada", () => {
    const intervals = intervalsFromPerformances(PERF_20, {
      wrongs: Array(20).fill(2),
      correcteds: Array(20).fill(1),
    });
    const r = analyzePauli({ intervals, pageCount: 1 });
    expect(r.metrics.totalWrong).toBe(40);
    expect(r.metrics.totalCorrected).toBe(20);
    expect(r.metrics.saPercent).not.toBeNull();
    expect(r.metrics.dibPercent).not.toBeNull();
  });
});

describe("Pauli scoring — unit helpers", () => {
  it("calcErrorRate dengan PAGE_BASED pages=1 → denom 400", () => {
    const rate = calcErrorRate(40, DEFAULT_SCORING_PROFILE, 1);
    expect(rate).toBeCloseTo((40 / 400) * 100, 5);
  });

  it("calcErrorRate dengan PAGE_BASED pages=2 → denom 500", () => {
    const rate = calcErrorRate(40, DEFAULT_SCORING_PROFILE, 2);
    expect(rate).toBeCloseTo((40 / 500) * 100, 5);
  });

  it("resolveDenominator FIXED", () => {
    const p = { ...DEFAULT_SCORING_PROFILE, errorDenominatorMode: "FIXED" as const, errorDenominator: 400 };
    expect(resolveDenominator(p, null)).toBe(400);
  });

  it("calcCorrectionRate null jika denom <=0", () => {
    const p = { ...DEFAULT_SCORING_PROFILE, correctionDenominatorMode: "FIXED" as const, correctionDenominator: 0 };
    expect(calcCorrectionRate(10, p, 1)).toBeNull();
  });

  it("categorizeHa boundary", () => {
    expect(categorizeHa(180, DEFAULT_SCORING_PROFILE)).toBe("Baik");
    expect(categorizeHa(179, DEFAULT_SCORING_PROFILE)).toBe("Sedang");
    expect(categorizeHa(164, DEFAULT_SCORING_PROFILE)).toBe("Rendah");
    expect(categorizeHa(null, DEFAULT_SCORING_PROFILE)).toBeNull();
  });

  it("categorizePa boundary: <10 Baik, <=20 Sedang, >20 Kurang", () => {
    expect(categorizePa(9, DEFAULT_SCORING_PROFILE)).toBe("Baik");
    expect(categorizePa(10, DEFAULT_SCORING_PROFILE)).toBe("Sedang");
    expect(categorizePa(20, DEFAULT_SCORING_PROFILE)).toBe("Sedang");
    expect(categorizePa(21, DEFAULT_SCORING_PROFILE)).toBe("Kurang");
  });

  it("categorizeTr boundary: <=1 Cepat, <=4 Sedang, >4 Lambat", () => {
    expect(categorizeTr(1, DEFAULT_SCORING_PROFILE)).toBe("Cepat");
    expect(categorizeTr(2, DEFAULT_SCORING_PROFILE)).toBe("Sedang");
    expect(categorizeTr(4, DEFAULT_SCORING_PROFILE)).toBe("Sedang");
    expect(categorizeTr(5, DEFAULT_SCORING_PROFILE)).toBe("Lambat");
  });

  it("categorizeSigma boundary", () => {
    expect(categorizeSigma(3000, DEFAULT_SCORING_PROFILE)).toBe("Tinggi");
    expect(categorizeSigma(2999, DEFAULT_SCORING_PROFILE)).toBe("Sedang");
    expect(categorizeSigma(2351, DEFAULT_SCORING_PROFILE)).toBe("Sedang");
    expect(categorizeSigma(2350, DEFAULT_SCORING_PROFILE)).toBe("Rendah");
  });

  it("categorizeTi — spec: Ti>58 out-of-range → null (bukan Kurang)", () => {
    expect(categorizeTi(47, DEFAULT_SCORING_PROFILE)).toBe("Baik");
    expect(categorizeTi(58, DEFAULT_SCORING_PROFILE)).toBe("Baik");
    expect(categorizeTi(59, DEFAULT_SCORING_PROFILE)).toBeNull(); // out of spec, jujur
    expect(categorizeTi(46.5, DEFAULT_SCORING_PROFILE)).toBeNull(); // gap 46-47 out of spec
    expect(categorizeTi(46, DEFAULT_SCORING_PROFILE)).toBe("Sedang");
    expect(categorizeTi(36, DEFAULT_SCORING_PROFILE)).toBe("Sedang");
    expect(categorizeTi(35, DEFAULT_SCORING_PROFILE)).toBe("Kurang");
  });

  it("categorizeSa, categorizeDib", () => {
    expect(categorizeSa(0.5, DEFAULT_SCORING_PROFILE)).toBe("Baik");
    expect(categorizeSa(0.6, DEFAULT_SCORING_PROFILE)).toBe("Sedang");
    expect(categorizeSa(1.6, DEFAULT_SCORING_PROFILE)).toBe("Kurang");
    expect(categorizeDib(0.6, DEFAULT_SCORING_PROFILE)).toBe("Baik");
    expect(categorizeDib(0.8, DEFAULT_SCORING_PROFILE)).toBe("Sedang");
    expect(categorizeDib(2.1, DEFAULT_SCORING_PROFILE)).toBe("Kurang");
  });

  it("categorizeTp — spec: Tp>18 out-of-range → null", () => {
    expect(categorizeTp(16, DEFAULT_SCORING_PROFILE)).toBe("Baik");
    expect(categorizeTp(18, DEFAULT_SCORING_PROFILE)).toBe("Baik");
    expect(categorizeTp(19, DEFAULT_SCORING_PROFILE)).toBeNull();
    expect(categorizeTp(15.5, DEFAULT_SCORING_PROFILE)).toBeNull(); // gap 15-16
    expect(categorizeTp(15, DEFAULT_SCORING_PROFILE)).toBe("Sedang");
    expect(categorizeTp(13, DEFAULT_SCORING_PROFILE)).toBe("Sedang");
    expect(categorizeTp(12, DEFAULT_SCORING_PROFILE)).toBe("Kurang");
  });

  it("categorizeSi range + siKurangDetail", () => {
    expect(categorizeSi(2.8, DEFAULT_SCORING_PROFILE)).toBe("Baik");
    expect(categorizeSi(3.5, DEFAULT_SCORING_PROFILE)).toBe("Sedang");
    expect(categorizeSi(2.5, DEFAULT_SCORING_PROFILE)).toBe("Kurang");
    expect(categorizeSi(4.5, DEFAULT_SCORING_PROFILE)).toBe("Kurang");
    expect(siKurangDetail(2.5, DEFAULT_SCORING_PROFILE)).toBe("tegang");
    expect(siKurangDetail(4.5, DEFAULT_SCORING_PROFILE)).toBe("labil");
    expect(siKurangDetail(2.8, DEFAULT_SCORING_PROFILE)).toBeNull();
  });

  it("calcDeviationRate: <16 valid → null", () => {
    expect(calcDeviationRate([1, 2, 3], 100, DEFAULT_SCORING_PROFILE)).toBeNull();
  });

  it("calcDeviationRate: totalPerformance 0 → null", () => {
    const d = Array(16).fill(2);
    expect(calcDeviationRate(d, 0, DEFAULT_SCORING_PROFILE)).toBeNull();
  });

  it("calcDeviationRate: 16 values, hitung (sum*125/total)", () => {
    const d = Array(16).fill(1);
    const rate = calcDeviationRate(d, 1000, DEFAULT_SCORING_PROFILE);
    expect(rate).toBeCloseTo((16 * 125) / 1000, 5);
  });

  it("calcSiQuadrants: mean null → all null", () => {
    const q = calcSiQuadrants([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], null);
    expect(q.total).toBeNull();
    expect(q.q1).toBeNull();
  });

  it("calcSiQuadrants: 16 valid → kuadran + total terisi", () => {
    const d = Array(16).fill(1);
    const q = calcSiQuadrants(d, 100);
    expect(q.q1).toBeCloseTo((4 * 100) / (4 * 100), 5);
    expect(q.total).toBeCloseTo((16 * 100) / (16 * 100), 5);
  });

  it("calcLQ: normMean null → null", () => {
    expect(calcLQ(100, null)).toBeNull();
    expect(calcLQ(100, 0)).toBeNull();
  });

  it("calcLQ: normal", () => {
    expect(calcLQ(200, 100)).toBe(2);
  });

  it("calcSpeedPerInterval default 3 menit", () => {
    expect(calcSpeedPerInterval(150)).toBeCloseTo(50, 5);
    expect(calcSpeedPerInterval(150, 5)).toBeCloseTo(30, 5);
  });

  it("calcAverageSpeed default 60 menit", () => {
    expect(calcAverageSpeed(3000)).toBeCloseTo(50, 5);
    expect(calcAverageSpeed(3000, 30)).toBeCloseTo(100, 5);
  });
});
