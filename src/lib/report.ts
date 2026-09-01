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

  draw("PSIKOTEST — Psychological Assessment Report", { size: 14, f: bold, color: rgb(0.12, 0.23, 0.37) });
  draw(`Report ID: ${data.reportId}`, { size: 8, color: rgb(0.4, 0.4, 0.4) });
  draw(`Generated: ${data.generatedAt}`, { size: 8, color: rgb(0.4, 0.4, 0.4) });
  y -= 8;
  draw(`Participant: ${data.participant}`, { size: 10, f: bold });
  draw(`Assessment: ${data.assessmentName}`, { size: 10 });
  draw(`Raw Score: ${data.rawScore ?? "-"}`, { size: 10 });
  draw(`Classification: ${data.classification ?? "-"}`, { size: 10 });
  y -= 8;
  draw("Dimension Results", { size: 11, f: bold });
  for (const d of data.dimensions) {
    draw(`${d.code} — ${d.name}: ${d.raw} ${d.category ? `(${d.category})` : ""}`, { size: 9 });
  }
  y -= 8;
  draw("Methodology Snapshot", { size: 11, f: bold });
  const meth = JSON.stringify(data.methodology, null, 2).slice(0, 800);
  for (const line of meth.split("\n")) draw(line, { size: 7, color: rgb(0.3, 0.3, 0.3) });

  y -= 12;
  draw("Disclaimer: Hasil asesmen bukan diagnosis klinis. Konsultasikan dengan profesional berlisensi.", { size: 7, color: rgb(0.6, 0.2, 0.2) });
  draw("Verification: validasi Report ID di platform untuk memastikan keaslian.", { size: 7, color: rgb(0.4, 0.4, 0.4) });

  return await pdf.save();
}
