import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type Color,
} from "pdf-lib";

const PAGE_W = 595;
const PAGE_H = 842;
const MARGIN = 40;
const CONTENT_W = PAGE_W - MARGIN * 2;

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
  let page = pdf.addPage([PAGE_W, PAGE_H]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const { height } = page.getSize();
  let y = height - 40;

  const pine = rgb(0.03, 0.45, 0.32);
  const ink = rgb(0.05, 0.46, 0.48);
  const slate = rgb(0.1, 0.1, 0.1);
  const muted = rgb(0.39, 0.45, 0.55);
  const amber = rgb(0.85, 0.45, 0);
  const white = rgb(1, 1, 1);
  const lavender = rgb(0.8, 0.78, 1);
  const track = rgb(0.96, 0.96, 0.97);
  const trackBorder = rgb(0.9, 0.9, 0.92);
  const cellBorder = rgb(0.91, 0.87, 0.99);
  const dark = rgb(0.12, 0.1, 0.28);
  const lv1 = rgb(0.97, 0.95, 1);
  const lv1Border = rgb(0.91, 0.87, 0.99);
  const lv2 = rgb(0.93, 0.95, 1);
  const lv2Border = rgb(0.82, 0.88, 0.99);
  const lv3 = rgb(0.93, 1, 0.95);
  const lv3Border = rgb(0.82, 0.93, 0.88);

  // --- text measurement helpers (grid) -------------------------------
  const textW = (s: string, size: number, f: PDFFont) => f.widthOfTextAtSize(s, size);

  function measureLines(s: string, size: number, f: PDFFont, maxW: number): string[] {
    const words = s.split(/\s+/);
    const lines: string[] = [];
    let line = "";
    for (const w of words) {
      const t = line ? `${line} ${w}` : w;
      if (line && textW(t, size, f) > maxW) {
        lines.push(line);
        line = w;
      } else {
        line = t;
      }
    }
    if (line) lines.push(line);
    return lines.length ? lines : [""];
  }

  function fitText(s: string, size: number, f: PDFFont, maxW: number): string {
    if (textW(s, size, f) <= maxW) return s;
    for (let n = s.length - 1; n > 0; n--) {
      const t = `${s.slice(0, n)}…`;
      if (textW(t, size, f) <= maxW) return t;
    }
    return "";
  }

  // --- draw primitives --------------------------------------------------
  function ensureSpace(needed: number) {
    if (y - needed < 60) {
      page = pdf.addPage([PAGE_W, PAGE_H]);
      y = height - 84;
      drawBand(false);
    }
  }

  function text(s: string, x: number, baselineY: number, size: number, f: PDFFont = font, color: Color = slate) {
    page.drawText(s, { x, y: baselineY, size, font: f, color });
  }

  function box(x: number, w: number, by: number, h: number, fill: Color, border: Color, bw = 1) {
    page.drawRectangle({ x, y: by, width: w, height: h, color: fill, borderColor: border, borderWidth: bw });
  }

  function wrapText(s: string, x: number, size: number, f: PDFFont, color: Color, maxW: number, lineGap = 3) {
    const lines = measureLines(s, size, f, maxW);
    for (const ln of lines) {
      ensureSpace(size + 2);
      page.drawText(ln, { x, y, size, font: f, color });
      y -= size + lineGap;
    }
  }

  function heading(s: string, size = 11, color: Color = pine) {
    ensureSpace(40);
    box(MARGIN, 3, y - 3, size + 4, color, color);
    text(s, MARGIN + 10, y, size, bold, color);
    y -= size + 8;
  }

  function sub(s: string, size = 7, color: Color = muted) {
    wrapText(s, MARGIN + 10, size, font, color, CONTENT_W - 10, 3);
    y -= 2;
  }

  // --- page header band (consistent on every page) ---------------------
  function drawBand(showMeta: boolean) {
    const p = page;
    p.drawRectangle({ x: 0, y: height - 55, width: PAGE_W, height: 55, color: dark, borderColor: dark, borderWidth: 0 });
    p.drawText("PSIKOTEST", { x: MARGIN, y: height - 20, size: 10, font: bold, color: white });
    p.drawText(showMeta ? "IST AMTHAUER --- LAPORAN PROFESIONAL" : data.assessmentName.toUpperCase(), {
      x: MARGIN,
      y: height - 34,
      size: 6.5,
      font,
      color: lavender,
    });
    if (showMeta) {
      p.drawText(`ID: ${data.reportId.slice(0, 12).toUpperCase()}`, { x: PAGE_W - 140, y: height - 20, size: 6.5, font, color: white });
      p.drawText(`Generated: ${data.generatedAt}`, { x: PAGE_W - 140, y: height - 34, size: 6, font, color: lavender });
    }
  }

  drawBand(true);
  y = height - 84;

  heading(data.assessmentName, 14);
  text(`Peserta: ${data.participant} --- Klasifikasi: ${data.classification ?? "-"}`, MARGIN, y, 9, font, muted);
  y -= 16;

  // --- summary: NILAI TOTAL + KLASIFIKASI (prominent, big font) ----------
  ensureSpace(90);
  const SB = y;
  const PH = 60;
  box(MARGIN, CONTENT_W, SB - PH, PH, lv1, lv1Border);
  if (data.isIST && data.istData) {
    const totalVal = data.rawScore ?? 0;
    const totalPct = Math.round((totalVal / 192) * 100);
    const divX = MARGIN + CONTENT_W / 2;
    page.drawLine({ start: { x: divX, y: SB }, end: { x: divX, y: SB - PH }, thickness: 0.5, color: cellBorder });
    // LEFT: NILAI TOTAL (label baris atas, angka besar baris bawah)
    text("NILAI TOTAL", MARGIN + 12, SB - 18, 8, bold, slate);
    const totalStr = String(totalVal);
    const totalW = textW(totalStr, 24, bold);
    text(totalStr, MARGIN + 12, SB - 42, 24, bold, pine);
    const denom = " / 192";
    text(denom, MARGIN + 12 + totalW + 4, SB - 40, 11, font, muted);
    const pctStr = `${totalPct}%`;
    text(pctStr, MARGIN + 12 + totalW + 4 + textW(denom, 11, font) + 4, SB - 40, 11, bold, amber);
    // RIGHT: KLASIFIKASI (label, nilai, deskripsi masing-masing baris)
    text("KLASIFIKASI HASIL", divX + 12, SB - 18, 8, bold, amber);
    text(String(data.classification ?? "-"), divX + 12, SB - 40, 16, bold, slate);
    const totalCat = totalPct >= 85 ? "Sangat Tinggi" : totalPct >= 70 ? "Tinggi" : totalPct >= 50 ? "Sedang" : totalPct >= 30 ? "Rendah" : "Sangat Rendah";
    text(fitText(`${totalCat} (${totalPct}%)`, 6.5, font, CONTENT_W / 2 - 24), divX + 12, SB - 50, 6.5, font, muted);
    y = SB - PH - 14;
    // total progress bar (full width) + caption di BAWAH bar
    const tbY = y - 8;
    box(MARGIN, CONTENT_W, tbY, 7, track, trackBorder, 0.5);
    const tp = Math.max(0, Math.min(1, totalVal / 192));
    if (tp > 0) box(MARGIN, Math.max(1, CONTENT_W * tp), tbY, 7, pine, pine);
    const capBaseline = tbY - 10;
    text(`Progres total: ${totalVal} dari 192 item score --- ${totalPct}% ${totalCat}`, MARGIN, capBaseline, 6.5, font, muted);
    y = capBaseline - 12;
  } else {
    text("RINGKASAN", MARGIN + 8, SB - 12, 8, bold, pine);
    text(`Raw Score: ${data.rawScore ?? "-"} / ${data.isIST ? "192" : "-"} --- 176 item, GE 0/1/2`, MARGIN + 8, SB - 24, 8, font, slate);
    text(`Klasifikasi: ${data.classification ?? "-"} --- Standard: ${data.isIST ? "Menunggu Norma Resmi" : "-"}`, MARGIN + 8, SB - 36, 7, font, muted);
    y = SB - 48 - 12;
  }

  const subtestMeta: Record<string, string> = {
    SE: "praktis", WA: "bahasa", AN: "analogi", GE: "abstraksi",
    RA: "hitung", ZR: "pola", FA: "figural", WU: "kubus", ME: "memori",
  };
  const categorize = (pct: number) =>
    pct >= 85 ? "S.Tinggi" : pct >= 70 ? "Tinggi" : pct >= 50 ? "Sedang" : pct >= 30 ? "Rendah" : "S.Rendah";

  if (data.isIST && data.istData) {
    // --- PROFIL 9 SUBTES (bars: rect first, value on bar) --------------
    ensureSpace(190);
    heading("PROFIL 9 SUBTES --- Skor Mentah (IST)", 12);
    sub("Nilai mentah per subtes --- Max GE 32, lainnya 20 --- Total max 192", 7);
    const barW = 48;
    const barGap = 8;
    const barH = 60;
    const barTop = y - 8;
    for (let i = 0; i < data.istData.profile.length; i++) {
      const p = data.istData.profile[i];
      const x = MARGIN + i * (barW + barGap);
      const pct = p.max ? Math.max(0, Math.min(1, p.raw / p.max)) : 0;
      box(x, barW, barTop - barH, barH, track, trackBorder, 0.5);
      if (pct > 0) box(x, Math.max(1, barW * pct), barTop - barH, barH, pine, pine);
      const valStr = String(p.raw);
      const valW = textW(valStr, 14, bold);
      text(valStr, x + (barW - valW) / 2, barTop - 32, 14, bold, white);
      const maxStr = `/${p.max}`;
      const maxW = textW(maxStr, 8, font);
      text(maxStr, x + (barW - maxW) / 2, barTop - 48, 8, font, rgb(0.92, 0.96, 0.95));
      const cat = categorize(p.raw / p.max * 100);
      const codeW = textW(p.code, 9, bold);
      text(p.code, x + (barW - codeW) / 2, barTop - barH - 9, 9, bold, slate);
      const catW = textW(cat, 6, font);
      text(cat, x + (barW - catW) / 2, barTop - barH - 18, 6, font, muted);
    }
    y = barTop - barH - 26;
    wrapText(
      "Catatan: Grafik skor mentah. Profil resmi IST seharusnya skor terbobot dari norma APPROVED. Tanpa norma APPROVED jangan interpretasikan sebagai profil final.",
      MARGIN, 6, font, amber, CONTENT_W, 3
    );
    y -= 4;

    // --- ANALISIS KELOMPOK ----------------------------------------------
    heading("ANALISIS KELOMPOK --- Domain IST", 11);
    sub("Verbal (SE+WA+AN+GE) --- Numerik (RA+ZR) --- Spasial (FA+WU) --- Memori (ME)", 7);
    const profile = data.istData.profile;
    const breakdown = (codes: string[]) =>
      codes
        .map((c) => {
          const p = profile.find((x) => x.code === c);
          return p ? `${c} ${p.raw}` : c;
        })
        .join("  +  ");
    const groups = [
      { label: "Verbal", sub: "SE+WA+AN+GE", detail: breakdown(["SE", "WA", "AN", "GE"]), val: data.istData.groups.verbal, max: 80, color: pine },
      { label: "Numerik", sub: "RA+ZR", detail: breakdown(["RA", "ZR"]), val: data.istData.groups.numerical, max: 40, color: ink },
      { label: "Spasial", sub: "FA+WU", detail: breakdown(["FA", "WU"]), val: data.istData.groups.spatial, max: 40, color: rgb(0.06, 0.65, 0.52) },
      { label: "Memori", sub: "ME", detail: breakdown(["ME"]), val: data.istData.groups.memory, max: 20, color: amber },
    ];
    const BH = 46;
    for (const g of groups) {
      ensureSpace(BH + 14);
      box(MARGIN, CONTENT_W, y - BH, BH, white, cellBorder, 0.7);
      text(g.label, MARGIN + 8, y - 13, 9, bold, slate);
      text(`${g.sub}  ::  ${g.detail}`, MARGIN + 8, y - 22, 6, font, muted);
      const vs = `${g.val} / ${g.max}`;
      const vW = textW(vs, 13, bold);
      text(vs, PAGE_W - MARGIN - 8 - vW, y - 15, 13, bold, g.color);
      const ps = `${Math.round((g.val / g.max) * 100)}%`;
      const pW = textW(ps, 8, font);
      text(ps, PAGE_W - MARGIN - 8 - pW, y - 26, 8, font, muted);
      const pct = Math.max(0, Math.min(1, g.val / g.max));
      page.drawRectangle({ x: MARGIN + 8, y: y - 40, width: CONTENT_W - 16, height: 5, color: track });
      page.drawRectangle({ x: MARGIN + 8, y: y - 40, width: (CONTENT_W - 16) * pct, height: 5, color: g.color });
      y -= BH + 10;
    }
    y -= 2;

    // --- PROFIL M/W ------------------------------------------------------
    ensureSpace(80);
    heading("PROFIL M/W --- Kecenderungan Teoretis vs Praktis", 11);
    const mwColor = data.istData.mw === "M" ? lv1 : data.istData.mw === "W" ? lv3 : track;
    const mwBorder = data.istData.mw === "M" ? rgb(0.85, 0.78, 1) : data.istData.mw === "W" ? rgb(0.66, 0.85, 0.78) : trackBorder;
    const mwText = data.istData.mw === "M" ? pine : data.istData.mw === "W" ? rgb(0.06, 0.65, 0.52) : slate;
    box(MARGIN, CONTENT_W, y - 36, 36, mwColor, mwBorder);
    text(`Tipe: ${data.istData.mw}`, MARGIN + 8, y - 14, 12, bold, mwText);
    const mwDesc =
      data.istData.mw === "M"
        ? "Teoretis (GE+ZR+WU > SE+RA+FA) --- abstrak, analitis"
        : data.istData.mw === "W"
          ? "Praktis (SE+RA+FA > GE+ZR+WU) --- konkret, operasional"
          : "Seimbang --- fleksibel teoretis & praktis";
    text(fitText(mwDesc, 7, font, CONTENT_W - 16), MARGIN + 8, y - 25, 7, font, muted);
    y -= 36 + 12;

    // --- ANALISIS ANTAR-SUBTES ------------------------------------------
    heading("ANALISIS ANTAR-SUBTES --- Perbandingan", 10);
    const interRows = [
      { a: "SE vs GE", v: data.istData.inter.seVsGe, desc: data.istData.inter.seVsGe > 3 ? "SE > GE --- praktis/konkret" : data.istData.inter.seVsGe < -3 ? "GE > SE --- konseptual/abstrak" : "Seimbang" },
      { a: "RA vs ZR", v: data.istData.inter.raVsZr, desc: data.istData.inter.raVsZr > 3 ? "RA > ZR --- hitung praktis" : data.istData.inter.raVsZr < -3 ? "ZR > RA --- pola induktif" : "Seimbang" },
      { a: "FA vs WU", v: data.istData.inter.faVsWu, desc: data.istData.inter.faVsWu > 3 ? "FA > WU --- konstruktif figural" : data.istData.inter.faVsWu < -3 ? "WU > FA --- rotasi 3D" : "Seimbang" },
    ];
    for (const r of interRows) {
      ensureSpace(22);
      box(MARGIN, CONTENT_W, y - 16, 16, white, cellBorder, 0.5);
      text(r.a, MARGIN + 8, y - 9, 7, bold, slate);
      const dc = Math.abs(r.v) > 3 ? pine : muted;
      text(fitText(r.desc, 7, font, 330), 128, y - 9, 7, font, dc);
      const ds = `Delta ${r.v > 0 ? "+" : ""}${r.v}`;
      text(ds, PAGE_W - MARGIN - 8 - textW(ds, 7, bold), y - 9, 7, bold, dc);
      y -= 18;
    }
    y -= 4;

    // --- INTERPRETASI PROFESIONAL (auto-height boxes) -------------------
    ensureSpace(80);
    heading("INTERPRETASI PROFESIONAL --- 3 Level (Pedoman Sec 4.2-4.3)", 11);
    sub("Level 1 --- Data --- Level 2 --- Konstruk --- Level 3 --- Implikasi --- Bahasa probabilistik: cenderung, mengindikasikan, perlu dikonfirmasi (hindari 'pasti')", 6);
    const interpLevels = [
      { lv: "Level 1 --- Data", color: lv1, border: lv1Border, text: `Skor total ${data.rawScore ?? 0}/${data.isIST ? 192 : "-"} berada pada rentang ${data.rawScore != null && data.rawScore > 140 ? "tinggi" : data.rawScore != null && data.rawScore > 100 ? "sedang" : "perlu pendalaman"} berdasarkan norma ${((data.methodology as Record<string, unknown>)?.normVersion as string) ?? "DRAFT"} --- bukan diagnosis.` },
      { lv: "Level 2 --- Konstruk", color: lv2, border: lv2Border, text: `Menggambarkan kemampuan relatif pada domain ${data.istData.groups.verbal > data.istData.groups.numerical ? "verbal" : data.istData.groups.numerical > data.istData.groups.verbal ? "numerik" : "spasial/memori"} --- perlu dibandingkan dengan observasi & wawancara.` },
      { lv: "Level 3 --- Implikasi", color: lv3, border: lv3Border, text: `Dapat menjadi modal pada aktivitas yang membutuhkan ${data.istData.groups.memory > 15 ? "retensi & konsentrasi" : "analisis & pemecahan masalah"}, dengan mempertimbangkan minat & faktor lain. Hasil bukan pembuktian gangguan.` },
    ];
    for (const it of interpLevels) {
      const innerW = CONTENT_W - 20;
      const lines = measureLines(it.text, 6.5, font, innerW);
      const boxH = 8 + 10 + lines.length * 9.5 + 6;
      ensureSpace(boxH + 10);
      box(MARGIN, CONTENT_W, y - boxH, boxH, it.color, it.border);
      text(it.lv, MARGIN + 8, y - 10, 7, bold, pine);
      let ty = y - 21;
      for (const ln of lines) {
        text(ln, MARGIN + 8, ty, 6.5, font, slate);
        ty -= 9.5;
      }
      y -= boxH + 10;
    }

    // --- DETAIL 9 SUBTES (grid table) -----------------------------------
    ensureSpace(220);
    heading("DETAIL 9 SUBTES --- Nilai IST dengan Font Diperbesar", 11);
    sub("Skor mentah per subtes --- GE max 32, lainnya 20 --- Kategori: Sangat Tinggi---Sangat Rendah", 7);
    const cols = [72, 58, 42, 46, 76, CONTENT_W - (72 + 58 + 42 + 46 + 76)];
    const colLefts: number[] = [];
    let acc = MARGIN;
    for (const c of cols) {
      colLefts.push(acc);
      acc += c;
    }
    const headers = ["SUBTES", "SKOR", "MAX", "%", "KATEGORI", "FOKUS"];
    const HH = 16;
    box(MARGIN, CONTENT_W, y - HH, HH, dark, dark);
    headers.forEach((h, i) => {
      const x = i >= 1 && i <= 3 ? colLefts[i + 1] - 7 - textW(h, 6.5, bold) : colLefts[i] + 7;
      text(h, x, y - 9, 6.5, bold, white);
    });
    for (let i = 1; i < cols.length; i++) {
      page.drawLine({ start: { x: colLefts[i], y }, end: { x: colLefts[i], y: y - HH }, thickness: 0.4, color: rgb(0.55, 0.53, 0.7) });
    }
    y -= HH + 5;
    const rowH = 22;
    for (const p of data.istData.profile) {
      ensureSpace(rowH + 8);
      const top = y - rowH;
      const base = y - 10;
      const pct = p.max ? Math.round((p.raw / p.max) * 100) : 0;
      const cat = categorize(pct);
      const rowFill = pct >= 70 ? lv1 : pct >= 50 ? lv3 : pct >= 30 ? rgb(1, 0.97, 0.94) : track;
      box(MARGIN, CONTENT_W, top, rowH, rowFill, cellBorder, 0.5);
      // SUBTES (kode + nama)
      text(p.code, colLefts[0] + 7, base, 8.5, bold, pine);
      text(fitText(p.name, 5.5, font, cols[0] - 14), colLefts[0] + 7, top + 5, 5.5, font, muted);
      // SKOR (nilai besar, rata kanan)
      const valStr = String(p.raw);
      text(valStr, colLefts[1 + 1] - 7 - textW(valStr, 12, bold), base, 12, bold, pine);
      // MAX (rata kanan)
      text(String(p.max), colLefts[2 + 1] - 7 - textW(String(p.max), 8, font), base, 8, font, slate);
      // PCT (rata kanan)
      const pctStr = `${pct}%`;
      text(pctStr, colLefts[3 + 1] - 7 - textW(pctStr, 8, bold), base, 8, bold, pct >= 70 ? pine : pct >= 50 ? rgb(0.06, 0.65, 0.52) : slate);
      // KATEGORI & FOKUS
      text(cat, colLefts[4] + 7, base, 7, font, slate);
      text(fitText(subtestMeta[p.code] ?? "", 6, font, cols[5] - 14), colLefts[5] + 7, base, 6, font, muted);
      // vertical separators
      for (let i = 1; i < cols.length; i++) {
        page.drawLine({ start: { x: colLefts[i], y: top }, end: { x: colLefts[i], y: top + rowH }, thickness: 0.3, color: cellBorder });
      }
      y -= rowH + 2;
    }
    // TOTAL row
    ensureSpace(rowH + 8);
    const ttop = y - rowH;
    const tRaw = data.istData.profile.reduce((s, p) => s + p.raw, 0);
    const tMax = data.istData.profile.reduce((s, p) => s + p.max, 0);
    const tPct = tMax ? Math.round((tRaw / tMax) * 100) : 0;
    box(MARGIN, CONTENT_W, ttop, rowH, dark, dark);
    text("TOTAL", colLefts[0] + 7, y - 11, 8, bold, white);
    const tRawStr = String(tRaw);
    text(tRawStr, colLefts[1 + 1] - 7 - textW(tRawStr, 11, bold), y - 11, 11, bold, white);
    text(String(tMax), colLefts[2 + 1] - 7 - textW(String(tMax), 8, font), y - 11, 8, font, lavender);
    const tPctStr = `${tPct}%`;
    text(tPctStr, colLefts[3 + 1] - 7 - textW(tPctStr, 8, font), y - 11, 8, font, lavender);
    text(`Total Skor (${data.istData.profile.length} subtes)`, colLefts[4] + 7, y - 11, 6.5, font, white);
    for (let i = 1; i < cols.length; i++) {
      page.drawLine({ start: { x: colLefts[i], y: y - rowH }, end: { x: colLefts[i], y }, thickness: 0.3, color: rgb(0.55, 0.53, 0.7) });
    }
    y -= rowH + 2;
    y -= 2;
    wrapText(
      "Nilai IST diperbesar untuk keterbacaan profesional --- skor mentah per subtes dengan kategori & fokus. Total 192 max (176 item, GE 32).",
      MARGIN, 6, font, muted, CONTENT_W, 3
    );
    y -= 4;
  } else {
    heading("Dimension Results", 10);
    for (const d of data.dimensions) {
      ensureSpace(20);
      wrapText(`${d.code} - ${d.name}: ${d.raw} ${d.category ? `(${d.category})` : ""}`, MARGIN, 8, font, slate, CONTENT_W, 3);
    }
    y -= 4;
  }

  // --- METODOLOGI & AUDIT (grid table) ----------------------------------
  ensureSpace(240);
  heading("METODOLOGI & AUDIT --- Snapshot Profesional", 9);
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
  const mCols = [190, CONTENT_W - 190];
  const mLefts = [MARGIN, MARGIN + 190];
  const mH = 14;
  ensureSpace((methRows.length + 2) * (mH + 1));
  box(MARGIN, CONTENT_W, y - mH, mH, lv1, lv1Border);
  text("FIELD", MARGIN + 8, y - 8, 6.5, bold, pine);
  text("VALUE", mLefts[1] + 8, y - 8, 6.5, bold, pine);
  y -= mH + 1;
  for (const [k, v] of methRows) {
    box(MARGIN, CONTENT_W, y - mH, mH, white, cellBorder, 0.5);
    page.drawLine({ start: { x: mLefts[1], y }, end: { x: mLefts[1], y: y - mH }, thickness: 0.3, color: cellBorder });
    text(k, MARGIN + 8, y - 8, 6, font, slate);
    text(fitText(String(v), 6, font, mCols[1] - 16), mLefts[1] + 8, y - 8, 6, font, slate);
    y -= mH + 1;
  }
  y -= 6;
  wrapText(
    "Semua jawaban, kunci (server-side), versi asset, dan norma tercatat di audit_log. Hasil tidak dapat dihitung ulang dengan versi berbeda tanpa jejak.",
    MARGIN, 6, font, muted, CONTENT_W, 3
  );

  // --- footer ------------------------------------------------------------
  y -= 6;
  ensureSpace(80);
  heading("BATASAN & DISCLAIMER", 9, amber);
  wrapText("Hasil bukan diagnosis klinis. Interpretasi mengikuti norma resmi. Skor bukan pembuktian gangguan. Gunakan bersama profesional.", MARGIN, 7, font, slate, CONTENT_W, 3);
  y -= 4;
  heading("VERIFIKASI", 9, pine);
  wrapText(`Report ID ${data.reportId} --- verifikasi keaslian di /results/${data.reportId} --- Hash tercatat audit_log`, MARGIN, 7, font, muted, CONTENT_W, 3);

  // --- footer: nomor halaman + identitas di setiap halaman --------------
  const pages = pdf.getPages();
  const totalPages = pages.length;
  pages.forEach((pg, idx) => {
    pg.drawRectangle({ x: MARGIN, y: 46, width: CONTENT_W, height: 0.6, color: cellBorder });
    pg.drawText("PSIKOTEST --- IST Amthauer Laporan Profesional", { x: MARGIN, y: 34, size: 6, font, color: muted });
    pg.drawText(`Halaman ${idx + 1} dari ${totalPages}`, { x: PAGE_W - 120, y: 34, size: 6, font, color: muted });
    pg.drawText(`Report ID: ${data.reportId.slice(0, 18)}`, { x: PAGE_W - 120, y: 26, size: 5.5, font, color: muted });
  });

  return await pdf.save();
}