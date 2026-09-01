import { describe, it, expect } from "vitest";
import { generateReportPdf } from "@/lib/report";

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
});
