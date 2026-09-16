import { describe, it, expect } from "vitest";
import { computeEPPS, type EPPSScoringKey } from "@/lib/assessment/epps/engine";
import { EPPS_CONFIG } from "@/lib/assessment/epps/config";
import { SCORING_KEY_V1, CONSISTENCY_PAIRS } from "@/lib/assessment/epps/scoring-key";
import { percentileCategory } from "@/lib/assessment/epps/norm";

const RED_LINES = EPPS_CONFIG.redLineNumbers as readonly number[];

function allA(): { sequence: number; response: unknown }[] {
  return Array.from({ length: 225 }, (_, i) => ({ sequence: i + 1, response: "A" }));
}
function allB(): { sequence: number; response: unknown }[] {
  return Array.from({ length: 225 }, (_, i) => ({ sequence: i + 1, response: "B" }));
}

describe("EPPS engine — computeEPPS", () => {
  it("225 jawaban A → semua raw terisi, 9 red line di-skip", () => {
    const r = computeEPPS({ answers: allA() });
    expect(Object.keys(r.raw)).toHaveLength(15);
    expect(r.total).toBe(216);
    for (const s of EPPS_CONFIG.scales) expect(r.raw[s.code]).toBeGreaterThanOrEqual(0);
    // item 7 adalah red line (INT/ABA), jadi tidak kontribusi ke INT/ABA
    // pastikan raw tidak termasuk 9 red line
    expect(r.raw.ACH + r.raw.DEF + r.raw.ORD + r.raw.EXH + r.raw.AUT +
           r.raw.AFF + r.raw.INT + r.raw.SUC + r.raw.DOM + r.raw.ABA +
           r.raw.NUR + r.raw.CHG + r.raw.END + r.raw.HET + r.raw.AGG).toBe(216);
  });

  it("semua jawaban B → total sama (216), distribusi scale berbeda", () => {
    const a = computeEPPS({ answers: allA() });
    const b = computeEPPS({ answers: allB() });
    expect(b.total).toBe(a.total);
    expect(b.raw.ACH).not.toBe(a.raw.ACH);
  });

  it("<225 jawaban → needsReview=true", () => {
    const answers = allA().slice(0, 200);
    const r = computeEPPS({ answers });
    expect(r.needsReview).toBe(true);
  });

  it("jawaban null → needsReview=true, tidak crash", () => {
    const answers = allA().map((a, i) => (i === 0 ? { sequence: 1, response: null } : a));
    const r = computeEPPS({ answers });
    expect(r.needsReview).toBe(true);
    expect(r.total).toBeLessThan(216);
  });

  it("konsistensi 15 pair: semua sama → 15 consistent → DAPAT_DIINTERPRETASI", () => {
    const r = computeEPPS({ answers: allA() });
    expect(r.consistency).toBe(15);
    expect(r.validity).toBe("DAPAT_DIINTERPRETASI");
    expect(r.consistencyDetails).toHaveLength(15);
  });

  it("konsistensi < 10 → MERAGUKAN", () => {
    const answers = allA();
    // flip lebih dari 5 consistency pairs
    for (const [, b] of CONSISTENCY_PAIRS.slice(0, 7)) {
      const idx = answers.findIndex((x) => x.sequence === b);
      if (idx >= 0) answers[idx] = { sequence: b, response: "B" };
    }
    const r = computeEPPS({ answers });
    expect(r.consistency).toBeLessThan(EPPS_CONFIG.threshold);
    expect(r.validity).toBe("MERAGUKAN");
  });

  it("profile: raw > meanS=14 → '+', < → '-', == → '0'", () => {
    const r = computeEPPS({ answers: allA() });
    for (const s of EPPS_CONFIG.scales) {
      const v = r.raw[s.code];
      if (v > 14) expect(r.profile[s.code]).toBe("+");
      else if (v < 14) expect(r.profile[s.code]).toBe("-");
      else expect(r.profile[s.code]).toBe("0");
    }
  });

  it("r + c = raw per scale", () => {
    const r = computeEPPS({ answers: allA() });
    for (const s of EPPS_CONFIG.scales) {
      expect(r.r[s.code] + r.c[s.code]).toBe(r.raw[s.code]);
    }
  });

  it("normTables → percentile + category terisi", () => {
    const r = computeEPPS({
      answers: allA(),
      normTables: [
        { population: "ACH", rawScore: 15, percentile: 95 },
        { population: "DEF", rawScore: 15, percentile: 50 },
      ],
    });
    expect(r.percentile.ACH).toBe(95);
    expect(r.category.ACH).toBe("Sangat tinggi");
    expect(r.percentile.DEF).toBe(50);
    expect(r.category.DEF).toBe("Rata-rata");
    expect(r.percentile.ORD).toBeNull();
  });

  it("scoringKeyOverride custom", () => {
    const customKey: EPPSScoringKey = {
      ...SCORING_KEY_V1 as unknown as EPPSScoringKey,
      1: { A: "DOM", B: "SUC" },
    };
    const r = computeEPPS({ answers: allA(), scoringKey: customKey });
    expect(r.raw.DOM).toBeGreaterThan((SCORING_KEY_V1 as unknown as EPPSScoringKey)[1] && computeEPPS({ answers: allA() }).raw.DOM);
  });

  it("deterministic — input sama → hasil sama", () => {
    const r1 = computeEPPS({ answers: allA() });
    const r2 = computeEPPS({ answers: allA() });
    expect(JSON.stringify(r1)).toBe(JSON.stringify(r2));
  });
});

describe("EPPS — red lines tidak dihitung", () => {
  it("red line item di-set B, semua A lainnya → raw tidak bertambah dari item tsb", () => {
    const baseline = computeEPPS({ answers: allA() });
    const answers = allA();
    const rl = RED_LINES[0];
    const idx = answers.findIndex((x) => x.sequence === rl);
    answers[idx] = { sequence: rl, response: "B" };
    const r = computeEPPS({ answers });
    expect(r.total).toBe(baseline.total);
  });

  it("blue line item tetap dihitung", () => {
    const baseline = computeEPPS({ answers: allA() });
    const answers = allA();
    const bl = (EPPS_CONFIG.blueLineNumbers as readonly number[])[0];
    const idx = answers.findIndex((x) => x.sequence === bl);
    answers[idx] = { sequence: bl, response: "B" };
    const r = computeEPPS({ answers });
    // Total tetap sama (216), tapi distribusi berubah: scaleB +1, scaleA -1
    expect(r.total).toBe(baseline.total);
    const scaleB = SCORING_KEY_V1[bl]?.B;
    const scaleA = SCORING_KEY_V1[bl]?.A;
    if (scaleA && scaleB && scaleA !== scaleB) {
      expect(r.raw[scaleB]).toBe(baseline.raw[scaleB] + 1);
      expect(r.raw[scaleA]).toBe(baseline.raw[scaleA] - 1);
    }
  });
});

describe("EPPS — norm helpers", () => {
  it("percentileCategory mapping", () => {
    expect(percentileCategory(95)).toBe("Sangat tinggi");
    expect(percentileCategory(92)).toBe("Tinggi");
    expect(percentileCategory(50)).toBe("Rata-rata");
    expect(percentileCategory(10)).toBe("Rendah");
    expect(percentileCategory(2)).toBe("Sangat Rendah");
  });

  it("percentileCategory di luar range → Rata-rata", () => {
    expect(percentileCategory(150)).toBe("Rata-rata");
    expect(percentileCategory(-5)).toBe("Rata-rata");
  });
});

describe("EPPS — integrity guard", () => {
  it("scoringKey override dengan entri kosong → needsReview", () => {
    const brokenKey: EPPSScoringKey = {
      ...SCORING_KEY_V1 as unknown as EPPSScoringKey,
      225: { A: "", B: "SUC" },
    };
    const r = computeEPPS({ answers: allA(), scoringKey: brokenKey });
    expect(r.needsReview).toBe(true);
  });
});

describe("EPPS — scoring key & consistency pairs", () => {
  it("SCORING_KEY_V1 punya 225 entry", () => {
    expect(Object.keys(SCORING_KEY_V1).length).toBe(225);
  });

  it("CONSISTENCY_PAIRS 15 pair", () => {
    expect(CONSISTENCY_PAIRS.length).toBe(15);
  });

  it("setiap item scoring key punya A & B non-null", () => {
    for (let i = 1; i <= 225; i++) {
      const e = SCORING_KEY_V1[i];
      expect(e?.A, `item ${i} A missing`).toBeTruthy();
      expect(e?.B, `item ${i} B missing`).toBeTruthy();
      expect(e.A, `item ${i} A==B`).not.toBe(e.B);
    }
  });
});
