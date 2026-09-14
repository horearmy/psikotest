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
  isIST?: boolean;
  istData?: {
    profile: Array<{ code: string; name: string; raw: number; max: number }>;
    groups: { verbal: number; numerical: number; spatial: number; memory: number };
    mw: "M" | "W" | "BALANCED";
    inter: { seVsGe: number; raVsZr: number; faVsWu: number };
  };
}) {
  const pdf = await PDFDocument.create();
  let page = pdf.addPage([595, 842]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const { width, height } = page.getSize();
  let y = height - 40;

  const pine = rgb(0.03, 0.45, 0.32);
  const ink = rgb(0.05, 0.46, 0.48);
  const slate = rgb(0.1, 0.1, 0.1);
  const muted = rgb(0.39, 0.45, 0.55);
  const amber = rgb(0.85, 0.45, 0);

  const draw = (text: string, opts: { x?: number; size?: number; f?: typeof font; color?: ReturnType<typeof rgb>; maxWidth?: number } = {}) => {
    const size = opts.size ?? 9;
    const f = opts.f ?? font;
    const color = opts.color ?? slate;
    const x = opts.x ?? 40;
    const maxW = opts.maxWidth ?? width - 80;
    // Simple wrap
    const words = text.split(" ");
    let line = "";
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (f.widthOfTextAtSize(test, size) > maxW) {
        page.drawText(line, { x, y, size, font: f, color });
        y -= size + 4;
        line = w;
        if (y < 40) {
          page = pdf.addPage([595, 842]);
          y = height - 40;
        }
      } else {
        line = test;
      }
    }
    if (line) {
      page.drawText(line, { x, y, size, font: f, color });
      y -= size + 6;
    }
  };

  const drawBar = (label: string, value: number, max: number, x: number, yPos: number, w: number, h: number) => {
    const pct = max ? Math.max(0, Math.min(1, value / max)) : 0;
    page.drawRectangle({ x, y: yPos, width: w, height: h, color: rgb(0.96, 0.96, 0.97), borderColor: rgb(0.9, 0.9, 0.92), borderWidth: 0.5 });
    page.drawRectangle({ x, y: yPos, width: w * pct, height: h, color: pine });
    page.drawText(label, { x: x + 2, y: yPos + h + 2, size: 6, font, color: muted });
    page.drawText(`${value}/${max}`, { x: x + w - 20, y: yPos + h + 2, size: 6, font: bold });
  };

  // Header --- gradient simulated with solid
  page.drawRectangle({ x: 0, y: height - 80, width, height: 80, color: rgb(0.12, 0.1, 0.28) });
  page.drawText("PSIKOTEST", { x: 40, y: height - 30, size: 10, font: bold, color: rgb(1, 1, 1) });
  page.drawText("IST AMTHAUER --- LAPORAN PROFESIONAL", { x: 40, y: height - 45, size: 7, font, color: rgb(0.8, 0.78, 1) });
  page.drawText(`ID: ${data.reportId.slice(0, 12).toUpperCase()}`, { x: width - 140, y: height - 30, size: 7, font, color: rgb(1, 1, 1) });
  page.drawText(`Generated: ${data.generatedAt}`, { x: width - 140, y: height - 45, size: 6, font, color: rgb(0.8, 0.78, 1) });
  y = height - 100;

  draw(data.assessmentName, { size: 14, f: bold, color: pine });
  draw(`Peserta: ${data.participant} --- Klasifikasi: ${data.classification ?? "-"}`, { size: 9, color: muted });

  y -= 4;
  // Summary box
  page.drawRectangle({ x: 40, y: y - 45, width: width - 80, height: 45, color: rgb(0.97, 0.95, 1), borderColor: rgb(0.91, 0.87, 0.99), borderWidth: 1 });
  page.drawText("RINGKASAN", { x: 48, y: y - 12, size: 8, font: bold, color: pine });
  page.drawText(`Raw Score: ${data.rawScore ?? "-"} / ${data.isIST ? "192" : "-"} --- 176 item, GE 0/1/2`, { x: 48, y: y - 25, size: 8, font });
  page.drawText(`Klasifikasi: ${data.classification ?? "-"} --- Standard: ${data.isIST ? "Menunggu Norma Resmi" : "-"}`, { x: 48, y: y - 35, size: 7, font, color: muted });
  y -= 55;

  if (data.isIST && data.istData) {
    // Profile 9 subtes as bars --- AWESOME dengan font diperbesar untuk nilai IST
    draw("PROFIL 9 SUBTES --- Skor Mentah (IST)", { size: 12, f: bold, color: pine });
    draw("Tampilkan nilai mentah per subtes --- Max GE 32, lainnya 20 --- Total max 192", { size: 7, color: muted });
    y -= 2;
    const barW = 48;
    const barH = 65;
    const gap = 8;
    const startX = 40;
    // Header row untuk nilai
    for (let i = 0; i < data.istData.profile.length; i++) {
      const p = data.istData.profile[i];
      const x = startX + i * (barW + gap);
      // Nilai besar di atas bar
      page.drawText(String(p.raw), { x: x + barW / 2 - (String(p.raw).length * 3), y: y - 8, size: 11, font: bold, color: pine });
      page.drawText(`/${p.max}`, { x: x + barW / 2 - 6, y: y - 16, size: 6, font, color: muted });
      drawBar(p.code, p.raw, p.max, x, y - barH - 4, barW, barH);
      page.drawText(p.code, { x: x + barW / 2 - 7, y: y - barH - 16, size: 8, font: bold, color: slate });
      // Kategori kecil di bawah
      const pct = p.max ? (p.raw / p.max) * 100 : 0;
      const cat = pct >= 70 ? "Tinggi" : pct >= 50 ? "Sedang" : pct >= 30 ? "Rendah" : "S.Rendah";
      page.drawText(cat, { x: x + barW / 2 - 10, y: y - barH - 24, size: 5, font, color: muted });
    }
    y -= barH + 32;
    draw("Catatan: Grafik skor mentah. Profil resmi IST seharusnya skor terbobot dari norma APPROVED. Tanpa norma APPROVED jangan interpretasikan sebagai profil final.", { size: 6, color: amber, maxWidth: width - 80 });
    y -= 6;

    // Group analysis --- dengan nilai besar
    draw("ANALISIS KELOMPOK --- Domain IST", { size: 11, f: bold, color: pine });
    draw("Verbal (SE+WA+AN+GE) --- Numerik (RA+ZR) --- Spasial (FA+WU) --- Memori (ME)", { size: 7, color: muted });
    y -= 2;
    const groups = [
      { label: "Verbal", sub: "SE+WA+AN+GE", val: data.istData.groups.verbal, max: 80, color: pine },
      { label: "Numerik", sub: "RA+ZR", val: data.istData.groups.numerical, max: 40, color: ink },
      { label: "Spasial", sub: "FA+WU", val: data.istData.groups.spatial, max: 40, color: rgb(0.06, 0.65, 0.52) },
      { label: "Memori", sub: "ME", val: data.istData.groups.memory, max: 20, color: rgb(0.85, 0.45, 0) },
    ];
    for (const g of groups) {
      if (y < 90) { page = pdf.addPage([595, 842]); y = height - 40; }
      // Card untuk tiap kelompok
      page.drawRectangle({ x: 40, y: y - 28, width: width - 80, height: 28, color: rgb(1, 1, 1), borderColor: rgb(0.91, 0.87, 0.99), borderWidth: 0.7 });
      page.drawText(g.label, { x: 46, y: y - 10, size: 9, font: bold, color: slate });
      page.drawText(g.sub, { x: 46, y: y - 19, size: 6, font, color: muted });
      page.drawText(`${g.val} / ${g.max}`, { x: width - 100, y: y - 12, size: 11, font: bold, color: g.color as unknown as ReturnType<typeof rgb> });
      page.drawText(`${Math.round((g.val / g.max) * 100)}%`, { x: width - 55, y: y - 12, size: 7, font, color: muted });
      page.drawRectangle({ x: 46, y: y - 24, width: width - 92, height: 4, color: rgb(0.96, 0.96, 0.97) });
      page.drawRectangle({ x: 46, y: y - 24, width: (width - 92) * (g.val / g.max), height: 4, color: g.color as unknown as ReturnType<typeof rgb> });
      y -= 34;
    }

    // M/W + Inter --- dengan font diperbesar untuk nilai
    if (y < 110) { page = pdf.addPage([595, 842]); y = height - 40; }
    draw("PROFIL M/W --- Kecenderungan Teoretis vs Praktis", { size: 11, f: bold, color: pine });
    // M/W card
    page.drawRectangle({ x: 40, y: y - 32, width: width - 80, height: 32, color: data.istData.mw === "M" ? rgb(0.97, 0.95, 1) : data.istData.mw === "W" ? rgb(0.93, 1, 0.95) : rgb(0.96, 0.96, 0.97), borderColor: data.istData.mw === "M" ? rgb(0.85, 0.78, 1) : data.istData.mw === "W" ? rgb(0.66, 0.85, 0.78) : rgb(0.9, 0.9, 0.92), borderWidth: 1 });
    page.drawText(`Tipe: ${data.istData.mw}`, { x: 48, y: y - 12, size: 12, font: bold, color: data.istData.mw === "M" ? pine : data.istData.mw === "W" ? rgb(0.06, 0.65, 0.52) : slate });
    page.drawText(`${data.istData.mw === "M" ? "Teoretis (GE+ZR+WU > SE+RA+FA) --- abstrak, analitis" : data.istData.mw === "W" ? "Praktis (SE+RA+FA > GE+ZR+WU) --- konkret, operasional" : "Seimbang --- fleksibel teoretis & praktis"}`, { x: 48, y: y - 22, size: 7, font, color: muted });
    y -= 40;
    draw("ANALISIS ANTAR-SUBTES --- Perbandingan", { size: 10, f: bold, color: pine });
    const interRows = [
      { a: "SE vs GE", v: data.istData.inter.seVsGe, desc: data.istData.inter.seVsGe > 3 ? "SE > GE --- praktis/konkret" : data.istData.inter.seVsGe < -3 ? "GE > SE --- konseptual/abstrak" : "Seimbang" },
      { a: "RA vs ZR", v: data.istData.inter.raVsZr, desc: data.istData.inter.raVsZr > 3 ? "RA > ZR --- hitung praktis" : data.istData.inter.raVsZr < -3 ? "ZR > RA --- pola induktif" : "Seimbang" },
      { a: "FA vs WU", v: data.istData.inter.faVsWu, desc: data.istData.inter.faVsWu > 3 ? "FA > WU --- konstruktif figural" : data.istData.inter.faVsWu < -3 ? "WU > FA --- rotasi 3D" : "Seimbang" },
    ];
    for (const r of interRows) {
      if (y < 60) { page = pdf.addPage([595, 842]); y = height - 40; }
      page.drawRectangle({ x: 40, y: y - 14, width: width - 80, height: 14, color: rgb(1, 1, 1), borderColor: rgb(0.91, 0.87, 0.99), borderWidth: 0.5 });
      page.drawText(r.a, { x: 48, y: y - 9, size: 7, font: bold, color: slate });
      page.drawText(r.desc, { x: 120, y: y - 9, size: 7, font, color: Math.abs(r.v) > 3 ? pine : muted });
      page.drawText(`Delta ${r.v > 0 ? "+" : ""}${r.v}`, { x: width - 60, y: y - 9, size: 7, font: bold, color: Math.abs(r.v) > 3 ? pine : muted });
      y -= 18;
    }
    y -= 4;

    // Interpretasi 3 level --- detail per Pedoman dengan font lebih besar
    draw("INTERPRETASI PROFESIONAL --- 3 Level (Pedoman Sec 4.2-4.3)", { size: 11, f: bold, color: pine });
    draw("Level 1 --- Data --- Level 2 --- Konstruk --- Level 3 --- Implikasi --- Bahasa probabilistik: cenderung, mengindikasikan, perlu dikonfirmasi (hindari 'pasti')", { size: 6, color: muted, maxWidth: width - 80 });
    y -= 2;
    const interpLevels = [
      { lv: "Level 1 --- Data", color: rgb(0.97, 0.95, 1), border: rgb(0.91, 0.87, 0.99), text: `Skor total ${data.rawScore ?? 0}/${data.isIST ? 192 : "-"} berada pada rentang ${data.rawScore != null && data.rawScore > 140 ? "tinggi" : data.rawScore != null && data.rawScore > 100 ? "sedang" : "perlu pendalaman"} berdasarkan norma ${( (data.methodology as Record<string, unknown>)?.normVersion as string) ?? "DRAFT"} --- bukan diagnosis.` },
      { lv: "Level 2 --- Konstruk", color: rgb(0.93, 0.95, 1), border: rgb(0.82, 0.88, 0.99), text: `Menggambarkan kemampuan relatif pada domain ${data.istData.groups.verbal > data.istData.groups.numerical ? "verbal" : data.istData.groups.numerical > data.istData.groups.verbal ? "numerik" : "spasial/memori"} --- perlu dibandingkan dengan observasi & wawancara.` },
      { lv: "Level 3 --- Implikasi", color: rgb(0.93, 1, 0.95), border: rgb(0.82, 0.93, 0.88), text: `Dapat menjadi modal pada aktivitas yang membutuhkan ${data.istData.groups.memory > 15 ? "retensi & konsentrasi" : "analisis & pemecahan masalah"}, dengan mempertimbangkan minat & faktor lain. Hasil bukan pembuktian gangguan.` },
    ];
    for (const it of interpLevels) {
      if (y < 70) { page = pdf.addPage([595, 842]); y = height - 40; }
      page.drawRectangle({ x: 40, y: y - 36, width: width - 80, height: 36, color: it.color as unknown as ReturnType<typeof rgb>, borderColor: it.border as unknown as ReturnType<typeof rgb>, borderWidth: 1 });
      page.drawText(it.lv, { x: 48, y: y - 10, size: 7, font: bold, color: pine });
      draw(it.text, { x: 48, size: 6, color: slate, maxWidth: width - 96 });
      y -= 8;
    }
    // Detail 9 subtes --- tabel profesional dengan font nilai diperbesar (sesuai request)
    if (y < 140) { page = pdf.addPage([595, 842]); y = height - 40; }
    draw("DETAIL 9 SUBTES --- Nilai IST dengan Font Diperbesar", { size: 11, f: bold, color: pine });
    draw("Skor mentah per subtes --- GE max 32, lainnya 20 --- Kategori: Sangat Tinggi---Sangat Rendah", { size: 7, color: muted });
    y -= 2;
    // Header tabel
    const dColW = [58, 62, 48, 48, 70, 130];
    const dHeaders = ["SUBTES", "SKOR", "MAX", "%", "KATEGORI", "FOKUS"];
    page.drawRectangle({ x: 40, y: y - 16, width: width - 80, height: 16, color: rgb(0.12, 0.1, 0.28) });
    dHeaders.forEach((h, i) => {
      const x = 40 + dColW.slice(0, i).reduce((a, b) => a + b, 0) + 4;
      page.drawText(h, { x, y: y - 11, size: 6, font: bold, color: rgb(1, 1, 1) });
    });
    y -= 16;
    for (const p of data.istData.profile) {
      if (y < 40) { page = pdf.addPage([595, 842]); y = height - 40; }
      const pct = Math.round((p.raw / p.max) * 100);
      const cat = pct >= 85 ? "S.Tinggi" : pct >= 70 ? "Tinggi" : pct >= 50 ? "Sedang" : pct >= 30 ? "Rendah" : "S.Rendah";
      const rowColor = pct >= 70 ? rgb(0.97, 0.95, 1) : pct >= 50 ? rgb(0.93, 1, 0.95) : pct >= 30 ? rgb(1, 0.97, 0.94) : rgb(0.97, 0.97, 0.97);
      page.drawRectangle({ x: 40, y: y - 18, width: width - 80, height: 18, color: rowColor, borderColor: rgb(0.91, 0.87, 0.99), borderWidth: 0.5 });
      const meta = { SE: "praktis", WA: "bahasa", AN: "analogi", GE: "abstraksi", RA: "hitung", ZR: "pola", FA: "figural", WU: "kubus", ME: "memori" } as Record<string, string>;
      // Subtes
      page.drawText(`${p.code}`, { x: 44, y: y - 8, size: 8, font: bold, color: pine });
      page.drawText(`${p.name.slice(0, 12)}`, { x: 44, y: y - 14, size: 5, font, color: muted });
      // Skor besar
      page.drawText(String(p.raw), { x: 40 + dColW[0] + 12, y: y - 9, size: 12, font: bold, color: pine });
      page.drawText(`/${p.max}`, { x: 40 + dColW[0] + 28, y: y - 9, size: 7, font, color: muted });
      // Max
      page.drawText(String(p.max), { x: 40 + dColW[0] + dColW[1] + 12, y: y - 9, size: 8, font, color: slate });
      // %
      page.drawText(`${pct}%`, { x: 40 + dColW[0] + dColW[1] + dColW[2] + 10, y: y - 9, size: 8, font: bold, color: pct >= 70 ? pine : pct >= 50 ? rgb(0.06, 0.65, 0.52) : slate });
      // Kategori
      page.drawText(cat, { x: 40 + dColW[0] + dColW[1] + dColW[2] + dColW[3] + 6, y: y - 9, size: 7, font, color: slate });
      // Fokus
      page.drawText(meta[p.code] ?? "", { x: 40 + dColW[0] + dColW[1] + dColW[2] + dColW[3] + dColW[4] + 4, y: y - 9, size: 6, font, color: muted });
      y -= 18;
    }
    y -= 4;
    draw("Nilai IST diperbesar untuk keterbacaan profesional --- skor mentah per subtes dengan kategori & fokus. Total 192 max (176 item, GE 32).", { size: 6, color: muted, maxWidth: width - 80 });
    y -= 4;
  } else {
    draw("Dimension Results", { size: 10, f: bold, color: pine });
    for (const d of data.dimensions) {
      if (y < 50) { page = pdf.addPage([595, 842]); y = height - 40; }
      draw(`${d.code} - ${d.name}: ${d.raw} ${d.category ? `(${d.category})` : ""}`, { size: 8 });
    }
  }

  y -= 6;
  if (y < 80) { page = pdf.addPage([595, 842]); y = height - 40; }
  draw("METODOLOGI & AUDIT --- Snapshot Profesional", { size: 9, f: bold, color: pine });
  const snap = (data.methodology ?? {}) as Record<string, unknown>;
  const methRows: Array<[string, string]> = [
    ["Assessment Version", String(snap.assessmentVersionId ?? snap.assessmentVersion ?? "-")],
    ["Scoring Version", String(snap.scoringVersion ?? "-")],
    ["Norm Version", String(snap.normVersion ?? "DRAFT")],
    ["Interpretation Version", String(snap.interpretationVersion ?? "-")],
    ["Generated At", String(snap.generatedAt ?? data.generatedAt ?? "-")],
    ["Report ID", data.reportId],
    ["Peserta", data.participant],
  ];
  // Tabel metodologi rapi
  const rowH = 14;
  const col1W = 130;
  const col2W = width - 80 - col1W;
  // Header
  page.drawRectangle({ x: 40, y: y - rowH, width: width - 80, height: rowH, color: rgb(0.97, 0.95, 1), borderColor: rgb(0.91, 0.87, 0.99), borderWidth: 1 });
  page.drawText("FIELD", { x: 46, y: y - 9, size: 6, font: bold, color: pine });
  page.drawText("VALUE", { x: 40 + col1W + 6, y: y - 9, size: 6, font: bold, color: pine });
  y -= rowH;
  for (const [k, v] of methRows) {
    if (y < 40) { page = pdf.addPage([595, 842]); y = height - 40; }
    page.drawRectangle({ x: 40, y: y - rowH, width: col1W, height: rowH, color: rgb(1, 1, 1), borderColor: rgb(0.91, 0.87, 0.99), borderWidth: 0.5 });
    page.drawRectangle({ x: 40 + col1W, y: y - rowH, width: col2W, height: rowH, color: rgb(1, 1, 1), borderColor: rgb(0.91, 0.87, 0.99), borderWidth: 0.5 });
    page.drawText(k, { x: 46, y: y - 9, size: 6, font, color: slate });
    const val = String(v).length > 60 ? String(v).slice(0, 60) + "---" : String(v);
    page.drawText(val, { x: 40 + col1W + 6, y: y - 9, size: 6, font, color: slate });
    y -= rowH;
  }
  y -= 4;
  draw("Semua jawaban, kunci (server-side), versi asset, dan norma tercatat di audit_log. Hasil tidak dapat dihitung ulang dengan versi berbeda tanpa jejak.", { size: 6, color: muted, maxWidth: width - 80 });

  y -= 6;
  if (y < 80) { page = pdf.addPage([595, 842]); y = height - 40; }
  draw("BATASAN & DISCLAIMER", { size: 9, f: bold, color: amber });
  draw("Hasil bukan diagnosis klinis. Interpretasi mengikuti norma resmi. Skor bukan pembuktian gangguan. Gunakan bersama profesional.", { size: 7, maxWidth: width - 80 });
  y -= 4;
  draw("VERIFIKASI", { size: 9, f: bold, color: pine });
  draw(`Report ID ${data.reportId} --- verifikasi keaslian di /results/${data.reportId} --- Hash tercatat audit_log`, { size: 7, color: muted });

  return await pdf.save();
}
