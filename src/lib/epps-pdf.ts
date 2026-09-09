import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export async function generateEppsPdf(data: {
  reportId: string;
  participant: string;
  testDate: string;
  duration: string;
  answers: Array<{ item_no: number; selected: string | null }>;
  scales: Array<{ code: string; name: string; r?: number | null; c?: number | null; raw: number | null; percentile: number | null; category: string | null; profile?: string | null }>;
  consistency: { score: number | null; status: string };
  total: number | null;
  instrument: { name: string; version: string };
}) {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const pageW = 595, pageH = 842;
  let page = pdf.addPage([pageW, pageH]);
  let y = pageH - 40;

  const draw = (text: string, opts: { x?: number; size?: number; f?: typeof font; color?: ReturnType<typeof rgb>; yOffset?: number } = {}) => {
    if (y < 40) {
      page = pdf.addPage([pageW, pageH]);
      y = pageH - 40;
    }
    page.drawText(text, { x: opts.x ?? 40, y, size: opts.size ?? 9, font: opts.f ?? font, color: opts.color ?? rgb(0.1, 0.1, 0.1) });
    y -= (opts.size ?? 9) + 5 + (opts.yOffset ?? 0);
  };

  // Header
  draw("LAPORAN HASIL TES EPPS", { size: 14, f: bold, color: rgb(0.42, 0.15, 0.85) });
  draw("EDWARD'S PERSONAL PREFERENCE SCHEDULE - 225 Pasang A/B", { size: 8, color: rgb(0.4, 0.4, 0.4) });
  draw(`Peserta: ${data.participant} - Tgl Tes: ${data.testDate} - Durasi: ${data.duration} - ID: ${data.reportId.slice(0, 8).toUpperCase()}`, { size: 8 });
  y -= 4;
  // Lembar jawaban 3 blok
  draw("LEMBAR JAWABAN - 225 ITEM (3 BLOK)", { size: 10, f: bold, color: rgb(0.42, 0.15, 0.85) });
  const blocks: Array<[number, number, string]> = [[1, 75, "BLOK 1 - 1 s.d. 75"], [76, 150, "BLOK 2 - 76 s.d. 150"], [151, 225, "BLOK 3 - 151 s.d. 225"]];
  for (const [s, e, title] of blocks) {
    draw(title, { size: 8, f: bold });
    let line = "";
    for (let i = s; i <= e; i++) {
      const ans = data.answers.find((a) => a.item_no === i)?.selected ?? "-";
      line += `${i}:${ans} `;
      if ((i - s + 1) % 15 === 0) {
        draw(line.trim(), { size: 6, color: rgb(0.2, 0.2, 0.2) });
        line = "";
      }
    }
    if (line) draw(line.trim(), { size: 6 });
    y -= 2;
  }

  // Tabel skor
  draw("TABEL SKOR - r, c, s, Persentil, Kategori, Profil (Mean 14)", { size: 10, f: bold, color: rgb(0.42, 0.15, 0.85) });
  draw("Kode | Variabel        |  r |  c |  s | Pctl | Kategori      | Profil | Interpretasi", { size: 7, f: bold, color: rgb(0.3, 0.3, 0.3) });
  for (const sc of data.scales) {
    const r = sc.r ?? 0, c = sc.c ?? 0, s = sc.raw ?? 0;
    const cat = sc.category ?? "-";
    const prof = sc.profile ?? (s > 14 ? "+" : s < 14 ? "-" : "0");
    const interp = sc.category === "Sangat tinggi" ? "Menonjol" : sc.category === "Rata-rata" ? "Wajar" : sc.category === "Rendah" ? "Perlu perhatian" : "-";
    draw(`${sc.code.padEnd(4)} | ${sc.name.padEnd(15)} | ${String(r).padStart(2)} | ${String(c).padStart(2)} | ${String(s).padStart(2)} | ${(sc.percentile ?? "-").toString().padStart(3)} | ${cat.padEnd(12)} | ${prof} ${interp}`, { size: 7 });
  }
  draw(`Total S: ${data.total ?? "-"} /210 - Con: ${data.consistency.score ?? "-"} /15 - ${data.consistency.status}`, { size: 8, f: bold });

  // Grafik sederhana - halaman baru
  page = pdf.addPage([pageW, pageH]); y = pageH - 40;
  draw("GRAFIK PROFIL - Persentil 15 Skala", { size: 10, f: bold, color: rgb(0.42, 0.15, 0.85) });
  for (const sc of data.scales) {
    const pct = sc.percentile ?? 0;
    const w = Math.max(2, Math.min(400, (pct / 100) * 400));
    const barY = y;
    page.drawRectangle({ x: 80, y: barY - 6, width: 400, height: 8, color: rgb(0.95, 0.95, 0.95), borderColor: rgb(0.85, 0.85, 0.85), borderWidth: 0.5 });
    page.drawRectangle({ x: 80, y: barY - 6, width: w, height: 8, color: rgb(0.42, 0.15, 0.85) });
    page.drawText(`${sc.code}`, { x: 40, y: barY - 4, size: 7, font });
    page.drawText(`${sc.percentile ?? "-"}%`, { x: 490, y: barY - 4, size: 7, font });
    y -= 12;
  }

  // Interpretasi 15 aspek - halaman baru
  page = pdf.addPage([pageW, pageH]); y = pageH - 40;
  draw("INTERPRETASI KUALITATIF - 15 Aspek (Tinggi vs Rendah)", { size: 10, f: bold, color: rgb(0.42, 0.15, 0.85) });
  const interpMap: Record<string, { high: string; low: string }> = {
    ACH: { high: "Ambisius, suka tantangan, berorientasi target", low: "Kurang dorongan maju, cepat menyerah" },
    DEF: { high: "Patuh, konformis, loyal otoritas", low: "Sulit dipengaruhi, kritis, mandiri" },
    ORD: { high: "Rapi, sistematis, disiplin", low: "Kurang terorganisir, tidak rapi" },
    EXH: { high: "Pusat perhatian, ekspresif", low: "Pendiam, pemalu, enggan menonjol" },
    AUT: { high: "Independen, tidak suka batasan", low: "Tergantung orang lain, cemas" },
    AFF: { high: "Hangat, setia kawan, mudah bersosialisasi", low: "Individualistis, penyendiri" },
    INT: { high: "Empati tinggi, suka analisis motif", low: "Kurang peka, pragmatis" },
    SUC: { high: "Harap simpati, manja", low: "Tertutup, enggan minta tolong" },
    DOM: { high: "Suka memimpin, kompetitif", low: "Mengalah, pasif" },
    ABA: { high: "Toleran kritik, mengalah", low: "Keras kepala, sulit akui salah" },
    NUR: { high: "Dermawan, penolong, hangat", low: "Acuh, egosentris" },
    CHG: { high: "Suka variasi, adaptif", low: "Konservatif, kaku" },
    END: { high: "Ulet, pekerja keras, fokus", low: "Mudah teralihkan, penunda" },
    HET: { high: "Aktif bergaul lawan jenis", low: "Repressed libido, canggung" },
    AGG: { high: "Kritis, blak-blakan", low: "Hindari debat, pasif" },
  };
  for (const sc of data.scales) {
    const prof = (sc as unknown as { profile?: string }).profile ?? (sc.raw != null && sc.raw > 14 ? "+" : sc.raw != null && sc.raw < 14 ? "-" : "0");
    const info = interpMap[sc.code];
    if (y < 80) { page = pdf.addPage([pageW, pageH]); y = pageH - 40; }
    draw(`${sc.code} - ${sc.raw ?? "-"} (${prof})`, { size: 8, f: bold });
    draw(`  Tinggi: ${info?.high ?? "-"}`, { size: 7 });
    draw(`  Rendah: ${info?.low ?? "-"}`, { size: 7 });
    y -= 2;
  }

  // Kesimpulan naratif - halaman baru
  page = pdf.addPage([pageW, pageH]); y = pageH - 40;
  draw("KESIMPULAN NARATIF", { size: 10, f: bold, color: rgb(0.42, 0.15, 0.85) });
  const highs = data.scales.filter(s => (s as unknown as { profile?: string }).profile === "+").map(s => s.code).slice(0, 3).join(", ") || "-";
  const lows = data.scales.filter(s => (s as unknown as { profile?: string }).profile === "-").map(s => s.code).slice(0, 3).join(", ") || "-";
  draw(`Peserta ${data.participant} memiliki dorongan kuat pada ${highs} dan cenderung rendah pada ${lows}.`, { size: 8 });
  draw(`Total S ${data.total ?? "-"} /210, Con ${data.consistency.score ?? "-"} /15 - ${data.consistency.status}. Mean 14.`, { size: 8 });
  draw("Gunakan profil ini untuk memahami preferensi, bukan label benar/salah.", { size: 7, color: rgb(0.4, 0.4, 0.4) });

  // Versi - halaman terakhir
  page = pdf.addPage([pageW, pageH]); y = pageH - 40;
  draw("VERSI INSTRUMEN", { size: 10, f: bold, color: rgb(0.42, 0.15, 0.85) });
  draw(`Instrumen: ${data.instrument.name} v${data.instrument.version} - Scoring key & norma versioned - Hasil immutable`, { size: 7, color: rgb(0.5, 0.5, 0.5) });
  draw(`ID: ${data.reportId} - Verifikasi di /reports/${data.reportId}`, { size: 7, color: rgb(0.4, 0.4, 0.4) });
  if (data.consistency.status !== "valid" && (data.consistency.score ?? 0) < 10) {
    draw("HASIL MEMERLUKAN REVIEW ASSESSOR - validitas meragukan (Con <10) atau total !=210", { size: 8, f: bold, color: rgb(0.8, 0.4, 0) });
  }
  draw("Skor bukan diagnosis. Methodology snapshot tersimpan.", { size: 7, color: rgb(0.6, 0.4, 0) });

  return await pdf.save();
}
