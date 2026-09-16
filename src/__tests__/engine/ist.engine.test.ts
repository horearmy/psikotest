import { describe, it, expect } from "vitest";
import { computeIST, classifySW } from "@/lib/assessment/ist/engine";

const dims = [
  { code: "SE" }, { code: "WA" }, { code: "AN" }, { code: "GE" },
  { code: "RA" }, { code: "ZR" }, { code: "FA" }, { code: "WU" },
  { code: "ME" }, { code: "TOTAL" },
];

describe("IST engine", () => {
  it("semua jawaban benar → rawTotal = jumlah", () => {
    const answers = Array.from({ length: 20 }, () => ({
      response: "A",
      metadata: { group: "SE" },
      scoringReference: { correctValue: "A" },
    }));
    const r = computeIST({ answers, dimensions: dims, normTables: [{ rawScore: 0 }] });
    expect(r.rawScore).toBe(20);
    expect(r.subtestRaw.SE).toBe(20);
  });

  it("GE dengan rubric — jawaban cocok correctValue → 2 pts", () => {
    const r = computeIST({
      answers: [{ response: "X", metadata: { group: "GE" }, scoringReference: { correctValue: "X", rubric: "..." } }],
      dimensions: dims,
      normTables: [],
    });
    expect(r.subtestRaw.GE).toBe(2);
    expect(r.needsReview).toBe(false);
  });

  it("GE tanpa rubric → needsReview=true", () => {
    const r = computeIST({
      answers: [{ response: "X", metadata: { group: "GE" } }],
      dimensions: dims,
      normTables: [],
    });
    expect(r.needsReview).toBe(true);
    expect(r.subtestRaw.GE).toBe(0);
  });

  it("GE dengan rubric tapi jawaban salah → needsReview=true", () => {
    const r = computeIST({
      answers: [{ response: "Y", metadata: { group: "GE" }, scoringReference: { correctValue: "X", rubric: "..." } }],
      dimensions: dims,
      normTables: [],
    });
    expect(r.needsReview).toBe(true);
  });

  it("Festigung: D=(GE+RA)-(AN+ZR) > 10 → Festigung", () => {
    const answers = [
      ...Array(15).fill({ response: "A", metadata: { group: "RA" }, scoringReference: { correctValue: "A" } }),
      ...Array(15).fill({ response: "X", metadata: { group: "GE" }, scoringReference: { correctValue: "X", rubric: "..." } }),
    ];
    const r = computeIST({ answers, dimensions: dims, normTables: [] });
    expect(r.festigung.category).toBe("Festigung");
    expect(r.festigung.D).toBeGreaterThan(10);
  });

  it("Festigung boundary: D=10 → Equilibrium", () => {
    const answers = [
      ...Array(10).fill({ response: "A", metadata: { group: "RA" }, scoringReference: { correctValue: "A" } }),
    ];
    const r = computeIST({ answers, dimensions: dims, normTables: [] });
    expect(r.festigung.D).toBe(10);
    expect(r.festigung.category).toBe("Equilibrium");
  });

  it("Flexibilität: AN+ZR > GE+RA signifikan", () => {
    const answers = [
      ...Array(15).fill({ response: "A", metadata: { group: "AN" }, scoringReference: { correctValue: "A" } }),
      ...Array(15).fill({ response: "A", metadata: { group: "ZR" }, scoringReference: { correctValue: "A" } }),
    ];
    const r = computeIST({ answers, dimensions: dims, normTables: [] });
    expect(r.festigung.category).toBe("Flexibilität");
  });

  it("ProfileMW: WA+GE > SE+AN → M", () => {
    const answers = [
      ...Array(15).fill({ response: "A", metadata: { group: "WA" }, scoringReference: { correctValue: "A" } }),
    ];
    const r = computeIST({ answers, dimensions: dims, normTables: [] });
    expect(r.profileMW).toBe("M");
  });

  it("ProfileMW: SE+AN > WA+GE → W", () => {
    const answers = [
      ...Array(15).fill({ response: "A", metadata: { group: "SE" }, scoringReference: { correctValue: "A" } }),
      ...Array(15).fill({ response: "A", metadata: { group: "AN" }, scoringReference: { correctValue: "A" } }),
    ];
    const r = computeIST({ answers, dimensions: dims, normTables: [] });
    expect(r.profileMW).toBe("W");
  });

  it("normTables kosong → normAvailable=false", () => {
    const r = computeIST({ answers: [], dimensions: dims, normTables: [] });
    expect(r.normAvailable).toBe(false);
  });

  it("dimension TOTAL bertambah dari semua jawaban", () => {
    const answers = [
      { response: "A", metadata: { group: "SE" }, scoringReference: { correctValue: "A" } },
      { response: "A", metadata: { group: "RA" }, scoringReference: { correctValue: "A" } },
    ];
    const r = computeIST({ answers, dimensions: dims, normTables: [] });
    expect(r.dimensionScores.TOTAL).toBe(2);
    expect(r.dimensionScores.SE).toBe(1);
    expect(r.dimensionScores.RA).toBe(1);
  });
it("GE dengan rubricMap — kunci cocok → poin sesuai mapping", () => {
    const r = computeIST({
      answers: [{ response: "Menggambarkan", metadata: { group: "GE" }, scoringReference: { rubricMap: { "menggambarkan": 2, "sebagian": 1, "tidak": 0 } } }],
      dimensions: dims,
      normTables: [],
    });
    expect(r.subtestRaw.GE).toBe(2);
    expect(r.needsReview).toBe(false);
  });

  it("GE dengan rubricMap nilai 1 → 1 pts", () => {
    const r = computeIST({
      answers: [{ response: "Sebagian", metadata: { group: "GE" }, scoringReference: { rubricMap: { "tidak": 0, "sebagian": 1, "menggambarkan": 2 } } }],
      dimensions: dims,
      normTables: [],
    });
    expect(r.subtestRaw.GE).toBe(1);
  });

  it("GE dengan rubricMap outside 0/1/2 → needsReview=true", () => {
    const r = computeIST({
      answers: [{ response: "Luar", metadata: { group: "GE" }, scoringReference: { rubricMap: { "kunci": 3 } } }],
      dimensions: dims,
      normTables: [],
    });
    expect(r.needsReview).toBe(true);
    expect(r.subtestRaw.GE).toBe(0);
  });

  it("GE response token tidak terpetakan tapi ada isi → needsReview", () => {
    const r = computeIST({
      answers: [{ response: "XYZ", metadata: { group: "GE" }, scoringReference: { rubricMap: { "aaa": 2 } } }],
      dimensions: dims,
      normTables: [],
    });
    expect(r.needsReview).toBe(true);
  });
});

describe("IST classifySW", () => {
  it("Sangat Tinggi: >=119", () => expect(classifySW(119)).toBe("Sangat Tinggi"));
  it("Tinggi: 105-118", () => {
    expect(classifySW(105)).toBe("Tinggi");
    expect(classifySW(118)).toBe("Tinggi");
  });
  it("Cukup: 100-104", () => expect(classifySW(100)).toBe("Cukup"));
  it("Sedang: 95-99", () => expect(classifySW(95)).toBe("Sedang"));
  it("Rendah: 81-94", () => expect(classifySW(81)).toBe("Rendah"));
  it("Rendah Sekali: <81", () => expect(classifySW(80)).toBe("Rendah Sekali"));
  it("null → null", () => expect(classifySW(null)).toBeNull());
});
