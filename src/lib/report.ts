import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export async function generateReportPdf(data: {
  reportId: string;
  participant: string;
  assessmentName: string;
  generatedAt: string;
  rawScore: number | null;
  classification: string | null;
  dimensions: { code: string; name: string; raw: number; category?: string | null }[];
  methodology: unknown;
}) {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const { height } = page.getSize();
  let y = height - 50;

  const draw = (text: string, opts: { x?: number; size?: number; f?: typeof font; color?: ReturnType<typeof rgb> } = {}) => {
    page.drawText(text, { x: opts.x ?? 50, y, size: opts.size ?? 10, font: opts.f ?? font, color: opts.color ?? rgb(0.1, 0.1, 0.1) });
    y -= (opts.size ?? 10) + 6;
  };

  draw("PSIKOTEST - Psychological Assessment Report", { size: 16, f: bold, color: rgb(0.42, 0.15, 0.85) });
  draw(`Report ID: ${data.reportId} - Verifikasi di /reports/${data.reportId}`, { size: 7, color: rgb(0.4, 0.4, 0.4) });
  draw(`Generated: ${data.generatedAt}`, { size: 7, color: rgb(0.4, 0.4, 0.4) });
  y -= 8;
  const coverH = 70;
  page.drawRectangle({ x: 40, y: y - coverH + 20, width: 515, height: coverH, color: rgb(0.97, 0.95, 1), borderColor: rgb(0.91, 0.87, 0.99), borderWidth: 1 });
  page.drawText("COVER", { x: 50, y: y - 5, size: 8, font: bold, color: rgb(0.42, 0.15, 0.85) });
  page.drawText(data.assessmentName, { x: 50, y: y - 20, size: 11, font: bold });
  page.drawText(`Peserta: ${data.participant}`, { x: 50, y: y - 35, size: 9, font });
  y -= coverH + 8;

  draw("ADMINISTRATION", { size: 9, f: bold, color: rgb(0.42, 0.15, 0.85) });
  draw(`Participant: ${data.participant}`, { size: 9 });
  draw(`Assessment: ${data.assessmentName}`, { size: 9 });
  y -= 4;
  draw("SCORE SUMMARY", { size: 11, f: bold, color: rgb(0.42, 0.15, 0.85) });
  draw(`Raw Score: ${data.rawScore ?? "-"}`, { size: 10, f: bold });
  draw(`Classification: ${data.classification ?? "-"}`, { size: 10 });
  y -= 4;
  draw("Dimension Results", { size: 10, f: bold });
  for (const d of data.dimensions) {
    draw(`${d.code} - ${d.name}: ${d.raw} ${d.category ? `(${d.category})` : ""}`, { size: 9 });
  }
  y -= 6;
  draw("Methodology Snapshot", { size: 10, f: bold });
  const meth = JSON.stringify(data.methodology, null, 2).slice(0, 700);
  for (const line of meth.split("\n")) { if (y < 50) break; draw(line, { size: 6, color: rgb(0.3, 0.3, 0.3) }); }
  y -= 6;
  if (y < 80) { const p2 = pdf.addPage([595, 842]); y = 800; void p2; }
  draw("LIMITATIONS & DISCLAIMER", { size: 9, f: bold, color: rgb(0.85, 0.45, 0) });
  draw("Hasil bukan diagnosis klinis. Interpretasi mengikuti norma resmi instrumen.", { size: 7 });
  draw("Gunakan bersama profesional untuk keputusan penting.", { size: 7 });
  y -= 4;
  draw("VERIFICATION", { size: 9, f: bold });
  draw(`Report ID ${data.reportId} - verifikasi keaslian di platform.`, { size: 7, color: rgb(0.4, 0.4, 0.4) });

  return await pdf.save();
}
