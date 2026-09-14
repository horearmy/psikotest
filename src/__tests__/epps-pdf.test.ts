import { describe, it, expect } from "vitest";
import { generateEppsPdf } from "@/lib/epps-pdf";

const SCALES = [
  { code: "ACH", name: "Achievement", r: 12, c: 10, raw: 22, percentile: 94, category: "Tinggi", profile: "+" },
  { code: "DEF", name: "Deference", r: 9, c: 8, raw: 17, percentile: 41, category: "Rata-rata", profile: "+" },
  { code: "ORD", name: "Order", r: 6, c: 4, raw: 10, percentile: 17, category: "Rata-rata", profile: "-" },
  { code: "EXH", name: "Exhibition", r: 3, c: 2, raw: 5, percentile: 8, category: "Rendah", profile: "-" },
  { code: "AUT", name: "Autonomy", r: 7, c: 7, raw: 14, percentile: 50, category: "Rata-rata", profile: "0" },
  { code: "AFF", name: "Affiliation", r: 8, c: 8, raw: 16, percentile: 38, category: "Rata-rata", profile: "+" },
  { code: "INT", name: "Intraception", r: 5, c: 5, raw: 10, percentile: 17, category: "Rata-rata", profile: "-" },
  { code: "SUC", name: "Succorance", r: 4, c: 4, raw: 8, percentile: 12, category: "Rendah", profile: "-" },
  { code: "DOM", name: "Dominance", r: 10, c: 8, raw: 18, percentile: 55, category: "Rata-rata", profile: "+" },
  { code: "ABA", name: "Abasement", r: 6, c: 6, raw: 12, percentile: 25, category: "Rata-rata", profile: "-" },
  { code: "NUR", name: "Nurturance", r: 9, c: 9, raw: 18, percentile: 58, category: "Rata-rata", profile: "+" },
  { code: "CHG", name: "Change", r: 8, c: 10, raw: 18, percentile: 60, category: "Rata-rata", profile: "+" },
  { code: "END", name: "Endurance", r: 11, c: 9, raw: 20, percentile: 78, category: "Tinggi", profile: "+" },
  { code: "HET", name: "Heterosexuality", r: 6, c: 7, raw: 13, percentile: 40, category: "Rata-rata", profile: "-" },
  { code: "AGG", name: "Aggression", r: 5, c: 5, raw: 10, percentile: 20, category: "Rata-rata", profile: "-" },
];

const ANSWERS: Array<{ item_no: number; selected: string | null }> = Array.from({ length: 225 }, (_, i) => ({
  item_no: i + 1,
  selected: i % 2 === 0 ? "A" : "B",
}));

describe("EPPS report PDF", () => {
  it("generates valid pdf bytes with report id", async () => {
    const bytes = await generateEppsPdf({
      reportId: "RPT-EPPS-TEST1",
      participant: { name: "Weni Test", gender: "W", education: "D3", ageBand: "20-30" },
      testDate: new Date().toLocaleDateString("id-ID"),
      generatedAt: new Date().toLocaleString("id-ID"),
      duration: "42 menit",
      answers: ANSWERS,
      scales: SCALES,
      consistency: { score: 14, status: "DAPAT_DIINTERPRETASI" },
      total: 216,
      instrument: { name: "EPPS", version: "1.0", scoringKeyVersion: "EPPS-KEY-1.0", normVersion: "EPPS-NORM-AWAL-1.0" },
      methodology: { scoringVersion: "EPPS-KEY-1.0", normVersion: "EPPS-NORM-AWAL-1.0" },
    });
    expect(bytes.length).toBeGreaterThan(500);
    expect(bytes[0]).toBe(0x25); // % PDF header
    expect(bytes[1]).toBe(0x50);
  });

  it("supports empty scales and no appendix answers", async () => {
    const bytes = await generateEppsPdf({
      reportId: "RPT-EPPS-EMPTY",
      participant: { name: "" },
      testDate: new Date().toLocaleDateString("id-ID"),
      duration: "-",
      answers: [],
      scales: [],
      consistency: { score: null, status: "pending" },
      total: null,
      instrument: { name: "EPPS", version: "1.0" },
    });
    expect(bytes.length).toBeGreaterThan(500);
    expect(bytes[0]).toBe(0x25);
    expect(bytes[1]).toBe(0x50);
  });
});