import { PDFDocument, StandardFonts, degrees, rgb, type PDFFont } from "pdf-lib";

export type EppsPdfScale = {
  code: string;
  name: string;
  r?: number | null;
  c?: number | null;
  raw: number | null;
  percentile: number | null;
  category: string | null;
  profile?: string | null;
};

type Participant = {
  name: string;
  gender?: string | null;
  birthDate?: string | null;
  education?: string | null;
  ageBand?: string | null;
};

type Color = ReturnType<typeof rgb>;

const SCALE_INTERPRETATION: Record<string, { high: string; low: string }> = {
  ACH: { high: "Ambisius, suka tantangan, berorientasi target, mandiri, ingin diakui", low: "Kurang dorongan maju, cepat menyerah, hindari tanggung jawab" },
  DEF: { high: "Patuh, konformis, loyal otoritas, suka instruksi jelas, dipimpin", low: "Sulit dipengaruhi, kritis, mandiri, kurang disiplin jika sangat rendah" },
  ORD: { high: "Rapi, sistematis, disiplin, detail, suka rutinitas", low: "Kurang terorganisir, tidak rapi, kurang sistematis" },
  EXH: { high: "Pusat perhatian, ekspresif, pandai bicara, spontan", low: "Pendiam, pemalu, enggan menonjol, kurang pede jika sangat rendah" },
  AUT: { high: "Independen, tidak suka batasan, berani menolak, kerja cara sendiri", low: "Tergantung orang lain, cemas tanpa arahan" },
  AFF: { high: "Hangat, setia kawan, mudah bersosialisasi, kolaboratif", low: "Individualistis, penyendiri, dingin" },
  INT: { high: "Empati tinggi, suka analisis motif, reflektif", low: "Kurang peka, pragmatis dari penampilan" },
  SUC: { high: "Harap simpati, manja, mudah mengeluh", low: "Tertutup, enggan minta tolong, rentan stres" },
  DOM: { high: "Suka memimpin, kompetitif, asertif", low: "Mengalah, pasif, enggan memimpin" },
  ABA: { high: "Toleran kritik, mengalah, rendah hati, rendah diri jika berlebih", low: "Keras kepala, sulit akui salah, konfrontatif" },
  NUR: { high: "Dermawan, penolong, hangat, take and give", low: "Acuh, egosentris, dingin" },
  CHG: { high: "Suka variasi, adaptif, fleksibel, mudah bosan rutin", low: "Konservatif, sulit adaptasi, kaku" },
  END: { high: "Ulet, pekerja keras, fokus, tidak mudah putus asa", low: "Mudah teralihkan, penunda, cepat bosan" },
  HET: { high: "Aktif bergaul lawan jenis, nyaman diskusi seks wajar", low: "Repressed libido, canggung heterogen" },
  AGG: { high: "Kritis, blak-blakan, berani debat, agresif jika tak terkontrol", low: "Hindari debat, pasif, pendam marah" },
};

export async function generateEppsPdf(data: {
  reportId: string;
  participant: Participant;
  testDate: string;
  duration: string;
  generatedAt?: string;
  answers: Array<{ item_no: number; selected: string | null }>;
  scales: EppsPdfScale[];
  consistency: { score: number | null; status: string; details?: Array<{ pair: [number, number]; consistent: boolean | null }> };
  total: number | null;
  instrument: { name: string; version: string; scoringKeyVersion?: string | null; normVersion?: string | null };
  methodology?: unknown;
}) {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const pageW = 595;
  const pageH = 842;
  const MX = 40;
  const MW = pageW - MX * 2;

  const pine: Color = rgb(0.03, 0.45, 0.32);
  const navy: Color = rgb(0.12, 0.1, 0.28);
  const slate: Color = rgb(0.1, 0.1, 0.1);
  const muted: Color = rgb(0.39, 0.45, 0.55);
  const amber: Color = rgb(0.85, 0.45, 0);
  const green: Color = rgb(0.03, 0.55, 0.42);
  const red: Color = rgb(0.85, 0.25, 0.2);
  const white: Color = rgb(1, 1, 1);
  const lavender: Color = rgb(0.97, 0.95, 1);
  const lavenderBorder: Color = rgb(0.91, 0.87, 0.99);
  const lightGray: Color = rgb(0.96, 0.96, 0.97);
  const midGray: Color = rgb(0.88, 0.88, 0.9);

  const validity = data.consistency.status === "DAPAT_DIINTERPRETASI" || data.consistency.status === "valid" || (data.consistency.score ?? 0) >= 10;
  const meragukan = !validity;

  const reportIdShort = data.reportId.slice(0, 8).toUpperCase();
  const generatedAt = data.generatedAt ?? data.testDate;

  let page = pdf.addPage([pageW, pageH]);
  let y = pageH - 40;

  const wrapLines = (text: string, f: PDFFont, size: number, maxW: number): string[] => {
    const words = text.split(" ");
    const lines: string[] = [];
    let cur = "";
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (f.widthOfTextAtSize(test, size) > maxW && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  };

  const newPage = () => {
    page = pdf.addPage([pageW, pageH]);
    y = pageH - 40;
    page.drawRectangle({ x: 0, y: pageH - 30, width: pageW, height: 30, color: navy });
    page.drawText("PSIKOTEST", { x: MX, y: pageH - 21, size: 8, font: bold, color: white });
    page.drawText("LAPORAN HASIL TES EPPS", { x: MX + 60, y: pageH - 21, size: 7, font, color: rgb(0.85, 0.83, 0.98) });
    page.drawText(`ID: ${reportIdShort}`, { x: pageW - MX - 110, y: pageH - 21, size: 6, font, color: rgb(0.85, 0.83, 0.98) });
    if (meragukan) {
      page.drawText("MERAGUKAN", { x: 70, y: 340, size: 74, font: bold, color: rgb(0.94, 0.86, 0.85), rotate: degrees(35) });
    }
    y = pageH - 48;
  };

  const ensure = (h: number) => {
    if (y - h < 64) newPage();
  };

  const drawWrapped = (text: string, opts: { x?: number; size?: number; f?: PDFFont; color?: Color; maxWidth?: number; gap?: number } = {}) => {
    const size = opts.size ?? 8;
    const f = opts.f ?? font;
    const color = opts.color ?? slate;
    const x = opts.x ?? MX;
    const maxW = opts.maxWidth ?? MW - Math.max(0, x - MX);
    for (const ln of wrapLines(text, f, size, maxW)) {
      page.drawText(ln, { x, y, size, font: f, color });
      y -= size + (opts.gap ?? 2.2);
    }
  };

  const sectionTitle = (text: string, note?: string) => {
    ensure(36);
    page.drawText(text, { x: MX, y: y - 8, size: 11, font: bold, color: pine });
    page.drawRectangle({ x: MX, y: y - 12, width: MW, height: 0.8, color: midGray });
    y -= 18;
    if (note) {
      drawWrapped(note, { size: 6.5, color: muted });
      y -= 2;
    }
  };

  const profileSign = (sc: EppsPdfScale): string => {
    if (sc.profile) return sc.profile;
    const s = sc.raw;
    if (s == null) return "-";
    return s > 14 ? "+" : s < 14 ? "-" : "0";
  };

  const catColor = (cat: string | null): Color => {
    if (!cat) return muted;
    if (cat === "Sangat tinggi" || cat === "Tinggi") return green;
    if (cat === "Rendah" || cat === "Sangat Rendah") return red;
    return slate;
  };

  const displayPct = (sc: EppsPdfScale): number | null => {
    if (sc.percentile != null) return sc.percentile;
    if (sc.raw != null) return Math.round((sc.raw / 28) * 100);
    return null;
  };

  // ---------- PAGE 1: brand band ----------
  page.drawRectangle({ x: 0, y: pageH - 80, width: pageW, height: 80, color: navy });
  page.drawText("PSIKOTEST", { x: MX, y: pageH - 30, size: 12, font: bold, color: white });
  page.drawText("EPPS — LAPORAN PROFESIONAL", { x: MX, y: pageH - 46, size: 8, font, color: rgb(0.82, 0.8, 0.99) });
  page.drawText(`Report ID: ${reportIdShort}`, { x: pageW - MX - 130, y: pageH - 30, size: 7, font, color: white });
  page.drawText(`Generated: ${generatedAt}`, { x: pageW - MX - 130, y: pageH - 46, size: 6.5, font, color: rgb(0.82, 0.8, 0.99) });
  y = pageH - 100;

  if (meragukan) {
    page.drawText("MERAGUKAN", { x: 70, y: 320, size: 74, font: bold, color: rgb(0.94, 0.86, 0.85), rotate: degrees(35) });
  }

  drawWrapped("LAPORAN HASIL TES EPPS", { size: 17, f: bold, color: pine });
  drawWrapped("EDWARDS PERSONAL PREFERENCE SCHEDULE — 225 pasangan pernyataan (pilihan A/B)", { size: 8, color: muted });
  y -= 4;

  // Identity card
  page.drawText("IDENTITAS PESERTA", { x: MX, y: y - 7, size: 8.5, font: bold, color: pine });
  y -= 14;
  const ident: Array<[string, string]> = [
    ["Nama", data.participant.name || "-"],
    ["Jenis Kelamin", data.participant.gender || "-"],
    ["Pendidikan", data.participant.education || "-"],
    ["Kelompok Usia", data.participant.ageBand || "-"],
    ["Tgl Lahir", data.participant.birthDate || "-"],
    ["Tgl Tes", data.testDate],
    ["Durasi", data.duration],
    ["ID Laporan", data.reportId],
  ];
  const colGap = 16;
  const identColW = (MW - colGap) / 2;
  const rowsN = Math.ceil(ident.length / 2);
  const rowH2 = 26;
  const boxH = rowsN * rowH2 + 8;
  ensure(boxH + 16);
  page.drawRectangle({ x: MX, y: y - boxH, width: MW, height: boxH, color: lightGray, borderColor: midGray, borderWidth: 0.6 });
  const startY = y - 10;
  let rowY = startY;
  for (let r = 0; r < rowsN; r++) {
    for (let side = 0; side < 2; side++) {
      const entry = ident[r * 2 + side];
      if (!entry) continue;
      const ex = MX + 8 + side * (identColW + colGap);
      const labelW = 90;
      page.drawText(entry[0], { x: ex, y: rowY - 6, size: 7.5, font: bold, color: slate });
      const valueLines = wrapLines(entry[1], font, 7.5, identColW - labelW - 10);
      valueLines.forEach((ln, i) => {
        page.drawText(ln, { x: ex + labelW, y: rowY - 6 - i * 9.5, size: 7.5, font, color: slate });
      });
    }
    rowY -= rowH2;
  }
  y = startY - boxH;

  // Summary box
  y -= 8;
  ensure(120);
  page.drawRectangle({ x: MX, y: y - 104, width: MW, height: 104, color: lavender, borderColor: lavenderBorder, borderWidth: 1 });
  page.drawText("RINGKASAN EKSEKUTIF", { x: MX + 8, y: y - 12, size: 9, font: bold, color: pine });
  page.drawText(`Validitas: ${meragukan ? "MERAGUKAN (perlu review asesor)" : "DAPAT DIINTERPRETASI"}`, { x: MX + 8, y: y - 26, size: 8, font: bold, color: meragukan ? amber : green });
  page.drawText(`Total S: ${data.total ?? "-"} / 216   •   Konsistensi (Con): ${data.consistency.score ?? "-"} / 15`, { x: MX + 8, y: y - 40, size: 8, font, color: slate });
  const highs = data.scales.filter((s) => profileSign(s) === "+").map((s) => `${s.name} (${s.code})`);
  const lows = data.scales.filter((s) => profileSign(s) === "-").map((s) => `${s.name} (${s.code})`);
  const summaryNar = `Dorongan kuat: ${highs.length ? highs.slice(0, 3).join(", ") : "-"}  •  Cenderung rendah: ${lows.length ? lows.slice(0, 3).join(", ") : "-"}`;
  {
    const sy = y - 54;
    y = sy;
    drawWrapped(summaryNar, { x: MX + 8, size: 7.5, color: slate, maxWidth: MW - 16 });
    const used = sy - y;
    y = sy - Math.max(used, 20);
  }
  y -= 4;

  // ---------- SECTION: tabel skor ----------
  newPage();
  sectionTitle("TABEL SKOR — 15 Skala EPPS (r, c, s, Persentil, Kategori, Profil)", "Colom PCTL bertanda * memakai fallback raw/28×100 bila persentil norma belum tersedia.");

  const colW = [45, 170, 32, 32, 32, 52, 116, 36];
  const headerNames = ["KODE", "VARIABEL", "r", "c", "s", "PCTL", "KATEGORI", "PROFIL"];
  const rowH = 17;
  const headH = 16;
  const totalW = colW.reduce((a, b) => a + b, 0);
  const tableX = MX + (MW - totalW) / 2;

  page.drawRectangle({ x: tableX, y: y - headH, width: totalW, height: headH, color: navy });
  let cx = tableX;
  headerNames.forEach((h, i) => {
    const textW = font.widthOfTextAtSize(h, 6.5);
    page.drawText(h, { x: cx + (colW[i] - textW) / 2, y: y - 11, size: 6.5, font: bold, color: white });
    cx += colW[i];
  });
  y -= headH;

  data.scales.forEach((sc, idx) => {
    ensure(rowH + 2);
    const bg = idx % 2 === 0 ? lightGray : white;
    page.drawRectangle({ x: tableX, y: y - rowH, width: totalW, height: rowH, color: bg, borderColor: midGray, borderWidth: 0.4 });
    const sign = profileSign(sc);
    const cells: Array<{ t: string; align: "c" | "l"; bold?: boolean; color?: Color }> = [
      { t: sc.code, align: "c", bold: true, color: pine },
      { t: sc.name, align: "l" },
      { t: String(sc.r ?? "-"), align: "c" },
      { t: String(sc.c ?? "-"), align: "c" },
      { t: String(sc.raw ?? "-"), align: "c", bold: true },
      { t: sc.percentile != null ? String(sc.percentile) : displayPct(sc) != null ? `${displayPct(sc)}*` : "-", align: "c" },
      { t: sc.category ?? "-", align: "l", color: catColor(sc.category) },
      { t: sign, align: "c", bold: true, color: sign === "+" ? green : sign === "-" ? red : muted },
    ];
    cx = tableX;
    cells.forEach((c, i) => {
      const textW = font.widthOfTextAtSize(c.t, 7);
      const x = c.align === "c" ? cx + (colW[i] - textW) / 2 : cx + 3;
      page.drawText(c.t, { x, y: y - 11, size: 7, font: c.bold ? bold : font, color: c.color ?? slate });
      cx += colW[i];
    });
    y -= rowH;
  });

  ensure(28);
  page.drawRectangle({ x: tableX, y: y - 18, width: totalW, height: 18, color: lavender, borderColor: lavenderBorder, borderWidth: 0.5 });
  cx = tableX;
  const totalCells = [
    { t: "Total S", align: "l", bold: true, color: slate },
    { t: "", align: "l" },
    { t: "", align: "c" },
    { t: "", align: "c" },
    { t: String(data.total ?? "-"), align: "c", bold: true, color: pine },
    { t: "/ 216", align: "c", color: muted },
    { t: "Mean 14 — + kuat, - lemah, 0 wajar", align: "l", color: muted },
    { t: "Con: " + (data.consistency.score ?? "-"), align: "c", color: muted },
  ];
  y -= 9;
  totalCells.forEach((c, i) => {
    const textW = font.widthOfTextAtSize(c.t, 7);
    const x = c.align === "c" ? cx + (colW[i] - textW) / 2 : cx + 6;
    page.drawText(c.t, { x, y: y - 6, size: 7, font: c.bold ? bold : font, color: c.color ?? slate });
    cx += colW[i];
  });
  y -= 18;
  y -= 4;

  // ---------- SECTION: grafik profil ----------
  newPage();
  sectionTitle("GRAFIK PROFIL — Persentil 15 Skala", "Grid 0–100. Warna bar: hijau = tinggi, abu/slate = rata-rata, merah = rendah (relatif norma).");

  const chartX = 100;
  const chartW = 360;
  const barX0 = chartX;
  const barH = 9;
  const barGap = 12.5;

  data.scales.forEach((sc) => {
    ensure(16);
    const pct = displayPct(sc);
    const w = pct != null ? Math.max(2, Math.min(chartW, (pct / 100) * chartW)) : 0;
    const sign = profileSign(sc);
    [0, 25, 50, 75, 100].forEach((g) => {
      const gx = barX0 + (g / 100) * chartW;
      page.drawLine({ start: { x: gx, y }, end: { x: gx, y: y + barH + 3 }, thickness: 0.4, color: g === 0 || g === 100 ? midGray : rgb(0.9, 0.9, 0.92) });
    });
    page.drawText(sc.code, { x: MX, y, size: 7.5, font: bold, color: slate });
    page.drawText(sign, { x: MX + 36, y, size: 8, font: bold, color: sign === "+" ? green : sign === "-" ? red : muted });
    page.drawRectangle({ x: barX0, y, width: chartW, height: barH, color: rgb(0.95, 0.95, 0.97), borderColor: rgb(0.88, 0.88, 0.9), borderWidth: 0.5 });
    if (w > 0) page.drawRectangle({ x: barX0, y, width: w, height: barH, color: catColor(sc.category) });
    page.drawText(String(sc.raw ?? "-"), { x: chartX + chartW + 12, y, size: 7.5, font: bold, color: slate });
    page.drawText(`${pct != null ? `${pct}%` : "-"}`, { x: chartX + chartW + 38, y, size: 7, font, color: muted });
    y -= barGap;
  });

  // ---------- SECTION: interpretasi kualitatif ----------
  newPage();
  sectionTitle("INTERPRETASI KUALITATIF — 15 Aspek (Tinggi vs Rendah)", "Aspek bertanda + cenderung dominan pada diri peserta; bertanda - cenderung rendah.");

  for (const sc of data.scales) {
    const info = SCALE_INTERPRETATION[sc.code] ?? { high: "-", low: "-" };
    const sign = profileSign(sc);
    const highLines = wrapLines(`Tinggi: ${info.high}`, font, 7.5, MW - 24);
    const lowLines = wrapLines(`Rendah: ${info.low}`, font, 7.5, MW - 24);
    const cardH = 24 + (highLines.length + lowLines.length) * 10 + 4;
    ensure(cardH + 4);
    page.drawRectangle({ x: MX, y: y - cardH, width: MW, height: cardH, color: white, borderColor: lavenderBorder, borderWidth: 0.7 });
    page.drawText(`${sc.code} — ${sc.name}`, { x: MX + 8, y: y - 11, size: 8.5, font: bold, color: slate });
    let tag = `${sc.category ?? "-"}  (${sign})`;
    if (sign === "+") tag += "  •  dominan";
    if (sign === "-") tag += "  •  cenderung rendah";
    page.drawText(tag, { x: MX + 8, y: y - 20, size: 7, font: bold, color: sign === "+" ? green : sign === "-" ? red : muted });
    let cy = y - 32;
    highLines.forEach((ln) => {
      page.drawText(ln, { x: MX + 8, y: cy, size: 7.5, font, color: slate });
      cy -= 10;
    });
    lowLines.forEach((ln) => {
      page.drawText(ln, { x: MX + 8, y: cy, size: 7.5, font, color: slate });
      cy -= 10;
    });
    y -= cardH + 4;
  }

  // ---------- SECTION: kesimpulan naratif ----------
  newPage();
  sectionTitle("KESIMPULAN NARATIF");
  y -= 2;
  const validSent = meragukan ? "Hasil tes perlu review asesor karena validitas meragukan (Con < 10 atau total bukan 216)." : "Hasil tes valid dan dapat diinterpretasikan.";
  let nar = `${data.participant.name || "Peserta"}. ${validSent} `;
  if (highs.length) {
    nar += `Memiliki dorongan kuat pada ${highs.slice(0, 3).join(", ")}${highs.length > 3 ? `, dan ${highs.length - 3} aspek lainnya` : ""}. `;
  } else {
    nar += "Tidak menunjukkan dorongan yang sangat menonjol. ";
  }
  if (lows.length) {
    nar += `Di sisi lain, dorongan untuk ${lows.slice(0, 3).join(", ")}${lows.length > 3 ? `, dan ${lows.length - 3} aspek lainnya` : ""} cenderung rendah. `;
  } else {
    nar += "Aspek lain berada pada rentang wajar. ";
  }
  nar += "Skor rata-rata (mean) adalah 14; tanda + berarti di atas rata-rata (kuat), - di bawah (lemah), 0 di sekitar rata-rata (wajar). Gunakan profil ini untuk memahami preferensi, bukan label benar/salah.";
  ensure(130);
  page.drawRectangle({ x: MX, y: y - 116, width: MW, height: 116, color: rgb(0.94, 0.98, 0.96), borderColor: rgb(0.82, 0.93, 0.88), borderWidth: 1 });
  {
    const ny = y - 16;
    y = ny;
    drawWrapped(nar, { size: 8, color: slate, maxWidth: MW - 16 });
    const used = ny - y;
    y = ny - Math.max(used, 40);
  }
  y -= 8;
  if (meragukan) {
    ensure(30);
    drawWrapped("PERINGATAN: HASIL MEMERLUKAN REVIEW ASSESSOR — validitas meragukan (Con < 10) atau total bukan 216.", { size: 8, f: bold, color: amber });
  }
  y -= 4;
  ensure(96);
  page.drawRectangle({ x: MX, y: y - 64, width: MW, height: 64, color: lavender, borderColor: lavenderBorder, borderWidth: 0.7 });
  {
    const ny = y - 14;
    y = ny;
    drawWrapped("PEMBACAAN: Kategori persentil — 95-100 Sangat tinggi, 90-94 Tinggi, 16-89 Rata-rata, 5-15 Rendah, 0-4 Sangat Rendah. Total S harus 216 untuk interpretasi penuh. Garis merah 7,13,19,107,113,119,207,213,219 tidak dihitung.", { size: 7, color: slate, maxWidth: MW - 16 });
    const used = ny - y;
    y = ny - Math.max(used, 16);
  }

  // ---------- SECTION: metodologi & audit ----------
  newPage();
  sectionTitle("METODOLOGI & AUDIT — Versi & Snapshot");
  const methRows: Array<[string, string]> = [
    ["Instrument", data.instrument.name],
    ["Versi Assessment", data.instrument.version],
    ["Scoring Key", data.instrument.scoringKeyVersion ?? "pending"],
    ["Norma", data.instrument.normVersion ?? "pending"],
    ["Generated At", generatedAt],
    ["Report ID", data.reportId],
    ["Peserta", data.participant.name || "-"],
  ];
  const snap = (data.methodology ?? {}) as Record<string, unknown>;
  if (Object.keys(snap).length) methRows.push(["Methodology Snapshot", JSON.stringify(snap).slice(0, 100)]);

  const rowHm = 15;
  const col1W = 130;
  const col2W = MW - col1W;
  const mx = MX;

  y -= 4;
  page.drawRectangle({ x: mx, y: y - rowHm, width: MW, height: rowHm, color: navy });
  page.drawText("FIELD", { x: mx + 6, y: y - 9, size: 6.5, font: bold, color: white });
  page.drawText("VALUE", { x: mx + col1W + 6, y: y - 9, size: 6.5, font: bold, color: white });
  y -= rowHm;
  for (const [k, v] of methRows) {
    ensure(rowHm + 2);
    page.drawRectangle({ x: mx, y: y - rowHm, width: col1W, height: rowHm, color: white, borderColor: midGray, borderWidth: 0.4 });
    page.drawRectangle({ x: mx + col1W, y: y - rowHm, width: col2W, height: rowHm, color: white, borderColor: midGray, borderWidth: 0.4 });
    page.drawText(k, { x: mx + 6, y: y - 9, size: 6.5, font: bold, color: slate });
    const val = String(v).length > Math.floor(col2W / 4) ? String(v).slice(0, Math.floor(col2W / 4)) + "…" : String(v);
    page.drawText(val, { x: mx + col1W + 6, y: y - 9, size: 6.5, font, color: slate });
    y -= rowHm;
  }
  y -= 6;
  if (meragukan) {
    drawWrapped("Hasil ini mengandung jawaban dengan konsistensi di bawah ambang atau total tidak sesuai — wajib dikaji asesor sebelum dipakai.", { size: 7, f: bold, color: amber });
    y -= 2;
  }
  drawWrapped("Semua jawaban, kunci (server-side), versi asset, dan norma tercatat di audit_log. Hasil tidak dapat dihitung ulang dengan versi berbeda tanpa jejak.", { size: 6.5, color: muted });

  // ---------- disclaimer ----------
  y -= 4;
  ensure(84);
  drawWrapped("BATASAN & DISCLAIMER", { size: 9, f: bold, color: amber });
  page.drawRectangle({ x: MX, y: y + 2, width: MW, height: 0.8, color: midGray });
  y -= 4;
  drawWrapped("Hasil bukan diagnosis klinis. Interpretasi mengikuti norma resmi dan penilaian profesional. Gunakan bersama psikolog/asesor.", { size: 7, color: slate });
  y -= 3;
  drawWrapped("VERIFIKASI", { size: 9, f: bold, color: pine });
  page.drawRectangle({ x: MX, y: y + 2, width: MW, height: 0.8, color: midGray });
  y -= 4;
  drawWrapped(`Report ID ${data.reportId} — verifikasi keaslian di /results/${data.reportId}. Hasil immutable terhadap versi (PRD 27).`, { size: 7, color: muted });

  // ---------- LAMPIRAN: lembar jawaban ----------
  if (data.answers.length) {
    newPage();
    sectionTitle("LAMPIRAN — LEMBAR JAWABAN 225 ITEM (3 Blok)", "Jawaban peserta per item (A/B). Tanda '-' berarti belum dijawab.");
    const answerMap = new Map(data.answers.map((a) => [a.item_no, a.selected]));
    const cols = 5;
    const rows = 15;
    const cellW = MW / cols;
    const cellH = 12;
    const blocks: Array<[number, number, string]> = [
      [1, 75, "BLOK 1 — 1 s.d. 75"],
      [76, 150, "BLOK 2 — 76 s.d. 150"],
      [151, 225, "BLOK 3 — 151 s.d. 225"],
    ];
    for (const [start, end, title] of blocks) {
      ensure(16);
      drawWrapped(title, { size: 8, f: bold, color: pine });
      y -= 2;
      const blockTop = y;
      const blockH = rows * cellH + 14;
      ensure(blockH + 8);
      page.drawRectangle({ x: MX, y: y - blockH, width: MW, height: blockH, color: lightGray, borderColor: midGray, borderWidth: 0.5 });
      for (let col = 0; col < cols; col++) {
        for (let rowI = 0; rowI < rows; rowI++) {
          const item = start + col * rows + rowI;
          if (item > end) continue;
          const sel = answerMap.get(item) ?? "-";
          const x = MX + col * cellW + 2;
          const cy = blockTop - 14 - rowI * cellH;
          page.drawText(`${item}:${sel}`, { x, y: cy, size: 6.5, font, color: sel === "-" ? muted : slate });
        }
      }
      y = blockTop - blockH - 6;
    }
  }

  // ---------- footer pass all pages ----------
  pdf.getPages().forEach((p, i) => {
    const total = pdf.getPageCount();
    p.drawRectangle({ x: 0, y: 0, width: pageW, height: 26, color: rgb(0.97, 0.97, 0.99) });
    p.drawText(`Halaman ${i + 1} dari ${total}`, { x: MX, y: 11, size: 6, font, color: muted });
    p.drawText(`Laporan EPPS • ${data.instrument.name} v${data.instrument.version}`, { x: MX, y: 18, size: 5.5, font, color: muted });
    p.drawText(`ID: ${data.reportId}  •  Generated: ${generatedAt}`, { x: pageW - MX - 130, y: 11, size: 5.5, font, color: muted });
  });

  return await pdf.save();
}