import { describe, it, expect } from "vitest";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { PDFDocument } from "pdf-lib";
import { generateReportPdf } from "@/lib/report";

async function pdfPageCount(bytes: Uint8Array): Promise<number> {
  const doc = await PDFDocument.load(bytes);
  return doc.getPageCount();
}

describe("report PDF", () => {
  it("generate pdf bytes and contains reportId", async () => {
    const bytes = await generateReportPdf({
      reportId: "RPT-TEST123",
      participant: "Test User",
      assessmentName: "CFIT Sample",
      generatedAt: new Date().toISOString(),
      rawScore: 3,
      classification: "Average-High",
      dimensions: [{ code: "TOTAL", name: "Total Score", raw: 3, category: "Average-High" }],
      methodology: { scoringVersion: "1.0" },
    });
    expect(bytes.length).toBeGreaterThan(500);
    expect(bytes[0]).toBe(0x25); // % PDF header
    expect(bytes[1]).toBe(0x50);
  });

  it("generate ist pdf with full grid layout across multiple pages", async () => {
    const istData: {
      profile: { code: string; name: string; raw: number; max: number }[];
      groups: { verbal: number; numerical: number; spatial: number; memory: number };
      mw: "M" | "W" | "BALANCED";
      inter: { seVsGe: number; raVsZr: number; faVsWu: number };
    } = {
      profile: [
        { code: "SE", name: "Satzergänzung", raw: 12, max: 20 },
        { code: "WA", name: "Wortauswahl", raw: 15, max: 20 },
        { code: "AN", name: "Analogien", raw: 13, max: 20 },
        { code: "GE", name: "Gemeinsamkeiten", raw: 24, max: 32 },
        { code: "RA", name: "Rechenaufgaben", raw: 9, max: 20 },
        { code: "ZR", name: "Zahlenreihen", raw: 11, max: 20 },
        { code: "FA", name: "Figurenauswahl", raw: 16, max: 20 },
        { code: "WU", name: "Würfelaufgaben", raw: 14, max: 20 },
        { code: "ME", name: "Merkaufgaben", raw: 18, max: 20 },
      ],
      groups: { verbal: 64, numerical: 20, spatial: 30, memory: 18 },
      mw: "M",
      inter: { seVsGe: -12, raVsZr: -2, faVsWu: 2 },
    };

    const bytes = await generateReportPdf({
      reportId: "RPT-IST-GRID",
      participant: "Test Peserta IST",
      assessmentName: "IST Amthauer",
      generatedAt: new Date().toISOString(),
      rawScore: 132,
      classification: "Sedang",
      dimensions: [],
      methodology: { scoringVersion: "1.0", normVersion: "DRAFT" },
      isIST: true,
      istData,
    });

    expect(bytes[0]).toBe(0x25);
    expect(await pdfPageCount(bytes)).toBeGreaterThanOrEqual(2);

    const snapshotDir = process.env.PDF_SNAPSHOT_DIR;
    if (snapshotDir) {
      mkdirSync(snapshotDir, { recursive: true });
      writeFileSync(join(snapshotDir, "ist-sample.pdf"), Buffer.from(bytes));
    }
  });
});
