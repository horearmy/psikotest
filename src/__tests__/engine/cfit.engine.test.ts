import { describe, it, expect } from "vitest";
import { computeCFIT } from "@/lib/assessment/cfit/engine";
import { computeC3 } from "@/lib/assessment/c3/engine";
import { computeEPP } from "@/lib/assessment/epp/engine";

describe("CFIT engine", () => {
  it("correct answers → rawScore = jumlah benar", () => {
    const answers = [
      { response: "A", options: [{ value: "A", isCorrect: true }, { value: "B" }] },
      { response: "B", options: [{ value: "A", isCorrect: true }, { value: "B" }] },
      { response: "C", options: [{ value: "C", isCorrect: true }] },
    ];
    const r = computeCFIT({ answers, normTables: [] });
    expect(r.rawScore).toBe(2);
  });

  it("scoreValue custom dijumlah", () => {
    const answers = [{ response: "A", options: [{ value: "A", isCorrect: true, scoreValue: 5 }] }];
    const r = computeCFIT({ answers, normTables: [] });
    expect(r.rawScore).toBe(5);
  });

  it("normTables lookup — raw >= max rawScore → norm tertinggi", () => {
    const answers = [{ response: "A", options: [{ value: "A", isCorrect: true }] }];
    const r = computeCFIT({
      answers,
      normTables: [
        { rawScore: 0, standardScore: 50, percentile: 1 },
        { rawScore: 1, standardScore: 100, percentile: 50 },
        { rawScore: 2, standardScore: 130, percentile: 98 },
      ],
    });
    expect(r.rawScore).toBe(1);
    expect(r.standardScore).toBe(100);
    expect(r.percentile).toBe(50);
  });

  it("normTables rawScore > max → fallback ke sorted[0]", () => {
    const answers: never[] = [];
    const r = computeCFIT({ answers, normTables: [{ rawScore: 10, standardScore: 999 }] });
    expect(r.rawScore).toBe(0);
    expect(r.standardScore).toBe(999);
  });

  it("normTables kosong → standardScore/percentile undefined", () => {
    const r = computeCFIT({ answers: [], normTables: [] });
    expect(r.standardScore).toBeUndefined();
    expect(r.percentile).toBeUndefined();
  });

  it("deterministic — input sama → output sama", () => {
    const answers = [{ response: "A", options: [{ value: "A", isCorrect: true }] }];
    const r1 = computeCFIT({ answers, normTables: [{ rawScore: 1 }] });
    const r2 = computeCFIT({ answers, normTables: [{ rawScore: 1 }] });
    expect(r1).toEqual(r2);
  });
});

describe("C3 engine", () => {
  it("correct answers → rawScore", () => {
    const r = computeC3([
      { response: "A", options: [{ value: "A", isCorrect: true }] },
      { response: "B", options: [{ value: "A", isCorrect: true }] },
      { response: "C", options: [{ value: "C", isCorrect: true }] },
    ]);
    expect(r.rawScore).toBe(2);
  });

  it("empty answers → rawScore 0", () => {
    expect(computeC3([]).rawScore).toBe(0);
  });

  it("scoreValue custom", () => {
    const r = computeC3([{ response: "A", options: [{ value: "A", isCorrect: true, scoreValue: 10 }] }]);
    expect(r.rawScore).toBe(10);
  });

  it("response tidak cocok opsi → 0", () => {
    const r = computeC3([{ response: "X", options: [{ value: "A", isCorrect: true }] }]);
    expect(r.rawScore).toBe(0);
  });
});

describe("EPP engine", () => {
  const dims = [{ code: "TOTAL" }, { code: "DIM_A" }];

  it("agregasi per dimension; tanpa metadata → bucket TOTAL", () => {
    const r = computeEPP(
      [
        { response: 3, metadata: { dimension: "DIM_A" } },
        { response: 4, metadata: { dimension: "DIM_A" } },
        { response: 2 },
      ],
      dims
    );
    expect(r.dimensionScores.DIM_A).toBe(7);
    expect(r.dimensionScores.TOTAL).toBe(2);
  });

  it("reverse=true → 6-val", () => {
    const r = computeEPP([{ response: 2, metadata: { dimension: "DIM_A", reverse: true } }], dims);
    expect(r.dimensionScores.DIM_A).toBe(4);
  });

  it("response non-numeric → NaN → 0", () => {
    const r = computeEPP([{ response: "abc", metadata: { dimension: "DIM_A" } }], dims);
    expect(r.dimensionScores.DIM_A).toBe(0);
  });

  it("response object {value} → extract", () => {
    const r = computeEPP([{ response: { value: 5 }, metadata: { dimension: "DIM_A" } }], dims);
    expect(r.dimensionScores.DIM_A).toBe(5);
  });

  it("empty → semua dim 0", () => {
    const r = computeEPP([], dims);
    expect(r.dimensionScores.DIM_A).toBe(0);
    expect(r.dimensionScores.TOTAL).toBe(0);
  });
});
