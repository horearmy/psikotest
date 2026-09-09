import type { PrismaClient } from "@prisma/client";
import crypto from "crypto";
import fs from "fs";
import path from "path";

// Sec 5 & 41 — master taxonomy 65+ aspek + Sec 4.2 template probabilistik, Sec 34 rekomendasi
// Prinsip: tidak hard-code norma numerik; semua kategori lewat NormTable/InterpretationRule per version

const DOC_CODE = "PEDOMAN-ASMINAT-v1.0";
const DOC_TITLE = "Pedoman Acuan Penilaian Psikologis — Buku Ajar Asesmen Minat dan Bakat (Nastiti & Laili 2020)";

// Construct → Domain tree Sec 41
const CONSTRUCTS: Array<{ code: string; name: string; description: string; domains: Array<{ code: string; name: string; meta: Record<string, unknown> }> }> = [
  {
    code: "MINAT",
    name: "Minat",
    description: "Kecenderungan memperhatikan, menyukai, melakukan aktivitas (Sec 3.1)",
    domains: [
      { code: "MINAT_OUTDOOR", name: "Outdoor", meta: { examples: ["Kuder", "RMIB"], focus: "aktivitas luar ruang" } },
      { code: "MINAT_MECHANICAL", name: "Mechanical", meta: { examples: ["Kuder", "RMIB"] } },
      { code: "MINAT_COMPUTATIONAL", name: "Computational", meta: { examples: ["Kuder", "RMIB"] } },
      { code: "MINAT_SCIENTIFIC", name: "Scientific", meta: { examples: ["Kuder", "RMIB"] } },
      { code: "MINAT_PERSUASIVE", name: "Persuasive / Personal Contact", meta: { examples: ["Kuder", "RMIB"] } },
      { code: "MINAT_ARTISTIC", name: "Artistic / Aesthetic", meta: { examples: ["Kuder", "RMIB", "Holland"] } },
      { code: "MINAT_LITERARY", name: "Literary", meta: { examples: ["Kuder", "RMIB"] } },
      { code: "MINAT_MUSICAL", name: "Musical", meta: { examples: ["Kuder", "RMIB"] } },
      { code: "MINAT_SOCIAL_SERVICE", name: "Social Service", meta: { examples: ["Kuder", "RMIB"] } },
      { code: "MINAT_CLERICAL", name: "Clerical", meta: { examples: ["Kuder", "RMIB"] } },
      { code: "MINAT_PRACTICAL", name: "Practical", meta: { examples: ["RMIB"] } },
      { code: "MINAT_MEDICAL", name: "Medical", meta: { examples: ["RMIB"] } },
      { code: "MINAT_REALISTIC", name: "Realistic (RIASEC)", meta: { examples: ["SDS/Holland"] } },
      { code: "MINAT_INVESTIGATIVE", name: "Investigative (RIASEC)", meta: { examples: ["SDS/Holland"] } },
      { code: "MINAT_SOCIAL", name: "Social (RIASEC)", meta: { examples: ["SDS/Holland"] } },
      { code: "MINAT_ENTERPRISING", name: "Enterprising (RIASEC)", meta: { examples: ["SDS/Holland"] } },
      { code: "MINAT_CONVENTIONAL", name: "Conventional (RIASEC)", meta: { examples: ["SDS/Holland", "Holland"] } },
    ],
  },
  {
    code: "BAKAT",
    name: "Bakat (Aptitude)",
    description: "Kemampuan potensial untuk belajar keterampilan dengan cepat (Sec 3.2)",
    domains: [
      { code: "BAKAT_VERBAL", name: "Verbal reasoning", meta: { instrument: "DAT/GATB", aspects: ["generalization", "komunikasi ide"] } },
      { code: "BAKAT_NUMERICAL", name: "Numerical ability", meta: { instrument: "DAT/GATB" } },
      { code: "BAKAT_ABSTRACT", name: "Abstract reasoning", meta: { instrument: "DAT" } },
      { code: "BAKAT_SPATIAL", name: "Spatial / 3D", meta: { instrument: "DAT/GATB" } },
      { code: "BAKAT_MECHANICAL", name: "Mechanical reasoning", meta: { instrument: "DAT/FACT" } },
      { code: "BAKAT_PERCEPTUAL", name: "Perceptual speed & accuracy", meta: { instrument: "DAT" } },
      { code: "BAKAT_LANGUAGE", name: "Language usage", meta: { instrument: "DAT" } },
      { code: "BAKAT_GLEARNING", name: "General learning ability (GATB)", meta: { instrument: "GATB" } },
      { code: "BAKAT_FORM_PERCEPTION", name: "Form perception", meta: { instrument: "GATB/FACT" } },
      { code: "BAKAT_CLERICAL_PERCEPTION", name: "Clerical perception", meta: { instrument: "GATB" } },
      { code: "BAKAT_MOTOR_COORD", name: "Motor coordination", meta: { instrument: "GATB" } },
      { code: "BAKAT_FINGER_DEX", name: "Finger dexterity", meta: { instrument: "GATB/FACT" } },
      { code: "BAKAT_MANUAL_DEX", name: "Manual dexterity", meta: { instrument: "GATB" } },
      { code: "BAKAT_DETAIL_INSPECTION", name: "Detail inspection (FACT)", meta: { instrument: "FACT" } },
      { code: "BAKAT_MEMORY", name: "Memory", meta: { instrument: "FACT" } },
      { code: "BAKAT_PRECISION", name: "Precision", meta: { instrument: "FACT" } },
      { code: "BAKAT_CODING", name: "Coding", meta: { instrument: "FACT" } },
      { code: "BAKAT_ARITHMETIC", name: "Arithmetic", meta: { instrument: "FACT" } },
      { code: "BAKAT_SCALES", name: "Scale/graph reading", meta: { instrument: "FACT" } },
      { code: "BAKAT_JUDGMENT", name: "Judgment & comprehension", meta: { instrument: "FACT" } },
      { code: "BAKAT_ASSEMBLY", name: "Assembly", meta: { instrument: "FACT" } },
      { code: "BAKAT_PATTERN", name: "Pattern reproduction", meta: { instrument: "FACT" } },
      { code: "BAKAT_COMPONENTS", name: "Components", meta: { instrument: "FACT" } },
      { code: "BAKAT_TABLES", name: "Tables", meta: { instrument: "FACT" } },
      { code: "BAKAT_EXPRESSION", name: "Expression", meta: { instrument: "FACT" } },
    ],
  },
  {
    code: "KINERJA",
    name: "Kinerja Kerja",
    description: "Kraepelin/Pauli (Sec 16-17) — 10 aspek Pauli sebagai cermin cara kerja & kepribadian",
    domains: [
      { code: "KINERJA_KECEPATAN", name: "Kecepatan", meta: { instrument: "Kraepelin/Pauli", dataObserved: "jumlah pekerjaan dalam interval 3 menit", meaning: "kemampuan bekerja cepat", formula: "mean = ΣP / 20 atau kecepatan/menit = mean/3", aspect: "Kecepatan — tempo mengatasi masalah" } },
      { code: "KINERJA_KETELITIAN", name: "Ketelitian", meta: { instrument: "Kraepelin/Pauli", dataObserved: "jumlah kesalahan (Sa) & pembetulan (Dib)", meaning: "akurasi, cermat vs ceroboh", formula: "Sa% = salah×100/400 (1 hal) atau /500 (>1 hal)" } },
      { code: "KINERJA_KEAJEGAN", name: "Keajegan / konsistensi", meta: { instrument: "Kraepelin/Pauli", dataObserved: "kestabilan output antarinterval", meaning: "keajegan, fluktuasi rendah = stabil", formula: "CV = SD/mean×100; Ti = max-min" } },
      { code: "KINERJA_KETAHANAN", name: "Ketahanan", meta: { instrument: "Kraepelin/Pauli", dataObserved: "performa sepanjang 60 menit", meaning: "kemampuan mempertahankan kerja", formula: "endurance = lateMean/earlyMean×100" } },
      { code: "KINERJA_PRODUKTIVITAS", name: "Produktivitas", meta: { instrument: "Pauli", dataObserved: "output keseluruhan ΣP", meaning: "kapasitas & sumber tenaga kerja", formula: "ΣP = Σ score 1..20" } },
      { code: "KINERJA_KEULETAN", name: "Keuletan", meta: { instrument: "Pauli", dataObserved: "keberlanjutan usaha (mean |Δ| + endurance)", meaning: "persistensi kerja", formula: "mean |Δ| = rata-rata |P_i - P_{i-1}|" } },
      { code: "KINERJA_SIKAP_TEKANAN", name: "Sikap terhadap tekanan", meta: { instrument: "Pauli", dataObserved: "perubahan performa", meaning: "respons terhadap tuntutan", formula: "slope regresi y = a+bx" } },
      { code: "KINERJA_PENGENDALIAN_EMOSI", name: "Pengendalian emosi", meta: { instrument: "Pauli", dataObserved: "ketidakstabilan performa sebagai data pendukung", meaning: "regulasi emosi — perlu observasi", formula: "CV & Si kuadran sebagai indikator pendukung" } },
    ],
  },
  {
    code: "KREATIVITAS",
    name: "Kreativitas",
    description: "Sec 18",
    domains: [
      { code: "KREATIVITAS_KELANCARAN", name: "Kelancaran (Fluency)", meta: {} },
      { code: "KREATIVITAS_KELENTURAN", name: "Kelenturan / Fleksibilitas", meta: {} },
      { code: "KREATIVITAS_ORIGINALITAS", name: "Originalitas", meta: {} },
      { code: "KREATIVITAS_ELABORASI", name: "Elaborasi", meta: {} },
    ],
  },
  {
    code: "SENSORIK",
    name: "Sensorik",
    description: "Sec 19",
    domains: [
      { code: "SENSORIK_PENGLIHATAN", name: "Ketajaman penglihatan", meta: {} },
      { code: "SENSORIK_PENDENGARAN", name: "Ketajaman pendengaran", meta: {} },
    ],
  },
  {
    code: "MOTORIK",
    name: "Motorik",
    description: "Sec 22",
    domains: [{ code: "MOTORIK_DEXTERITY", name: "Motor dexterity", meta: {} }],
  },
];

const INSTRUMENTS: Array<{ code: string; name: string; constructCodes: string[]; manualRef: string }> = [
  { code: "KUDER", name: "Kuder (KGIS/KOIS/KPR-V)", constructCodes: ["MINAT"], manualRef: "Buku hlm 23-25" },
  { code: "RMIB", name: "RMIB", constructCodes: ["MINAT"], manualRef: "Buku hlm 26-34" },
  { code: "SDS", name: "SDS / Holland RIASEC", constructCodes: ["MINAT"], manualRef: "Buku hlm 35-36" },
  { code: "SII", name: "Strong Interest Inventory", constructCodes: ["MINAT"], manualRef: "Buku hlm 44" },
  { code: "JVIS", name: "JVIS", constructCodes: ["MINAT"], manualRef: "Buku hlm 45-46" },
  { code: "CAI", name: "Career Assessment Inventory", constructCodes: ["MINAT"], manualRef: "Buku hlm 46-48" },
  { code: "DAT", name: "DAT", constructCodes: ["BAKAT"], manualRef: "Bennet dkk., hlm 52-58" },
  { code: "GATB", name: "GATB", constructCodes: ["BAKAT"], manualRef: "Odell, hlm 59-61" },
  { code: "FACT", name: "FACT", constructCodes: ["BAKAT"], manualRef: "Flanagan, hlm 63-70" },
  { code: "KRAEPELIN", name: "Kraepelin", constructCodes: ["KINERJA"], manualRef: "Buku hlm 71-72" },
  { code: "PAULI", name: "Pauli", constructCodes: ["KINERJA"], manualRef: "Buku hlm 75-76" },
  { code: "KREATIVITAS_FIGURAL", name: "Tes Kreativitas Figural", constructCodes: ["KREATIVITAS"], manualRef: "Buku hlm 73" },
  { code: "TKV", name: "Tes Kreativitas Verbal", constructCodes: ["KREATIVITAS"], manualRef: "Buku hlm 74-75" },
  { code: "SENSORY", name: "Tes Sensory (Snellen/audiometer)", constructCodes: ["SENSORIK"], manualRef: "Buku hlm 76" },
  { code: "KLERIKAL", name: "Tes Klerikal", constructCodes: ["BAKAT"], manualRef: "Buku hlm 77" },
  { code: "MOTOR", name: "Motor Dexterity", constructCodes: ["MOTORIK"], manualRef: "Buku hlm 77" },
];

const OBSERVATION_DOMAINS = [
  { code: "INSTRUCTION_UNDERSTANDING", name: "Pemahaman instruksi", description: "Sec 25.3" },
  { code: "COOPERATION", name: "Kerjasama", description: "Sec 25.3" },
  { code: "WORK_STYLE", name: "Gaya kerja", description: "Sec 25.3" },
  { code: "RESPONSE_TO_TIME", name: "Respons terhadap batas waktu", description: "Sec 25.3" },
  { code: "PERSISTENCE", name: "Persistensi/ketekunan", description: "Sec 25.3" },
  { code: "NOTABLE_BEHAVIOR", name: "Perilaku menonjol", description: "Sec 25.3" },
];

// Sec 4.2 — bahasa probabilistik, Level 1/2/3 Sec 4.3 — diperhalus per aspek Pauli (Sec 17)
const TEMPLATE_SEED: Array<{ domainCode: string; level: 1 | 2 | 3; template: string }> = [
  { domainCode: "BAKAT_NUMERICAL", level: 1, template: "Skor mentah {score} pada {domain} tercatat; kategori: {category}." },
  { domainCode: "BAKAT_NUMERICAL", level: 2, template: "Hasil tersebut menggambarkan kemampuan relatif dalam memahami hubungan numerik pada {domain} (skor {score}, {category})." },
  { domainCode: "BAKAT_NUMERICAL", level: 3, template: "Kemampuan tersebut dapat menjadi modal pada aktivitas yang membutuhkan pengolahan angka, dengan tetap mempertimbangkan minat dan faktor lain (skor {score})." },

  // ── KINERJA / Pauli — Level 1 (Data) spesifik ──
  { domainCode: "KINERJA_KECEPATAN", level: 1, template: "Kecepatan tercatat {score} (mean {score}/interval, {score}/3 per menit); kategori: {category}. Waktu pengerjaan 20 interval × 3 menit." },
  { domainCode: "KINERJA_KETELITIAN", level: 1, template: "Ketelitian tercatat skor {score} (error rate); kategori: {category}. Semakin kecil skor semakin teliti." },
  { domainCode: "KINERJA_KEAJEGAN", level: 1, template: "Keajegan tercatat {score} (CV); kategori: {category}. CV rendah = variasi relatif kecil." },
  { domainCode: "KINERJA_KETAHANAN", level: 1, template: "Ketahanan tercatat {score}% (endurance late/early×100); kategori: {category}. Di atas 100% = output akhir melampaui awal." },
  { domainCode: "KINERJA_PRODUKTIVITAS", level: 1, template: "Produktivitas tercatat {score} (ΣP 20 interval); kategori: {category}." },
  { domainCode: "KINERJA_KEULETAN", level: 1, template: "Keuletan tercatat {score} (mean |Δ|); kategori: {category}. Nilai kecil = fluktuasi antarinterval rendah." },
  { domainCode: "KINERJA_SIKAP_TEKANAN", level: 1, template: "Sikap terhadap tekanan tercatat slope {score}; kategori: {category}. Slope >0 = tren naik, <0 = menurun." },
  { domainCode: "KINERJA_PENGENDALIAN_EMOSI", level: 1, template: "Pengendalian emosi tercatat {score} (CV {score}%); kategori: {category}. Data pendukung, bukan diagnosis tunggal." },

  // ── Level 2 (Konstruk) — probabilistik spesifik per aspek ──
  { domainCode: "KINERJA_KECEPATAN", level: 2, template: "Hasil menggambarkan kecepatan {category} — kemampuan menghasilkan {score} pekerjaan/interval (rerata). Perlu dibandingkan dengan ketelitian; kecepatan tinggi tanpa ketelitian dapat mengindikasikan trade-off, bukan keunggulan mutlak." },
  { domainCode: "KINERJA_KETELITIAN", level: 2, template: "Hasil mengindikasikan ketelitian {category} (error {score}%) — cermat dalam {domain}. Konfirmasi dengan pembetulan dan pola kesalahan awal/tengah/akhir sebelum simpulan." },
  { domainCode: "KINERJA_KEAJEGAN", level: 2, template: "Hasil menggambarkan keajegan {category} — stabilitas performa lintas interval dengan CV {score}%. Variasi relatif kecil mengindikasikan konsistensi; sedang/tinggi perlu dikaitkan dengan observasi kelelahan." },
  { domainCode: "KINERJA_KETAHANAN", level: 2, template: "Hasil menggambarkan ketahanan {category} — kemampuan mempertahankan output (endurance {score}% late/early). Di atas 95% cenderung bertahan; di bawah 85% mengindikasikan penurunan yang perlu integrasi dengan wawancara." },
  { domainCode: "KINERJA_PRODUKTIVITAS", level: 2, template: "Hasil menggambarkan produktivitas {category} — kapasitas kerja keseluruhan ΣP {score}. Produktivitas tinggi mengindikasikan energi psikis memadai pada durasi 60 menit, bukan determinan tunggal keberhasilan." },
  { domainCode: "KINERJA_KEULETAN", level: 2, template: "Hasil menggambarkan keuletan {category} — persistensi dengan rerata perubahan {score}. Nilai kecil + endurance baik mengindikasikan keuletan; fluktuasi besar perlu dilihat pola fase." },
  { domainCode: "KINERJA_SIKAP_TEKANAN", level: 2, template: "Hasil menggambarkan respons terhadap tekanan {category} — slope {score} menunjukkan arah tren. Tren naik mengindikasikan adaptasi; menurun atau fluktuatif jangan langsung diartikan sebagai tidak tahan tekanan tanpa observasi." },
  { domainCode: "KINERJA_PENGENDALIAN_EMOSI", level: 2, template: "Hasil menggambarkan pengendalian emosi {category} sebagai data pendukung (CV {score}%). Stabilitas rendah mungkin terkait regulasi emosi, namun satu indikator performa tidak sama dengan kondisi emosi; integrasi dengan wawancara wajib." },

  // ── Level 3 (Implikasi) spesifik Pauli ──
  { domainCode: "KINERJA_KECEPATAN", level: 3, template: "Implikasi: kecepatan {score} dapat menjadi modal pada tugas rutin berdurasi panjang; pertimbangkan minat pada pekerjaan terstruktur dan latihan manajemen tempo." },
  { domainCode: "KINERJA_KETELITIAN", level: 3, template: "Implikasi: ketelitian {score} relevan untuk tugas yang menuntut akurasi (administrasi, quality control); lakukan latihan cek ulang dan klarifikasi pola error." },
  { domainCode: "KINERJA_PRODUKTIVITAS", level: 3, template: "Implikasi: produktivitas {score} dapat dipadukan dengan minat dan motivasi untuk rekomendasi penjurusan/penempatan (Sec 33-34)." },

  // fallback generik untuk domain lain
  { domainCode: "*", level: 1, template: "Skor mentah {score} pada {domain} tercatat; kategori resmi: {category}. Skor perlu dikonversi dengan norma resmi sebelum interpretasi." },
  { domainCode: "*", level: 2, template: "Hasil tersebut menggambarkan kecenderungan pada {domain} berdasarkan skor {score} ({category}), berdasarkan alat ukur ini dan perlu dikonfirmasi melalui observasi/wawancara." },
  { domainCode: "*", level: 3, template: "Implikasi {domain} dapat menjadi pertimbangan dalam pengembangan pendidikan/karier bersama minat, pengalaman, dan motivasi (Sec 33), skor {score}." },
];

// Sec 34 — 4 kuadran minat+bakat
const RECOMMENDATION_RULES = [
  {
    code: "MINAT_TINGGI_BAKAT_TINGGI",
    title: "Minat tinggi + Bakat tinggi",
    conditions: { interest: "TINGGI", aptitude: "TINGGI" },
    result: { interpretation: "Bidang memiliki ketertarikan dan dukungan kemampuan.", recommendation: "Dapat menjadi prioritas eksplorasi, pengembangan lebih lanjut dan pengalaman praktik relevan." },
  },
  {
    code: "MINAT_TINGGI_BAKAT_RENDAH",
    title: "Minat tinggi + Bakat relatif rendah",
    conditions: { interest: "TINGGI", aptitude: "RENDAH" },
    result: { interpretation: "Terdapat ketertarikan, kemampuan belum menjadi kekuatan relatif.", recommendation: "Latihan, pembelajaran, pengalaman; evaluasi ulang bila diperlukan." },
  },
  {
    code: "MINAT_RENDAH_BAKAT_TINGGI",
    title: "Minat rendah + Bakat tinggi",
    conditions: { interest: "RENDAH", aptitude: "TINGGI" },
    result: { interpretation: "Kemampuan potensial tersedia, ketertarikan relatif rendah.", recommendation: "Eksplorasi lebih lanjut; jangan langsung mengarahkan hanya karena skor bakat tinggi." },
  },
  {
    code: "MINAT_RENDAH_BAKAT_RENDAH",
    title: "Minat rendah + Bakat rendah",
    conditions: { interest: "RENDAH", aptitude: "RENDAH" },
    result: { interpretation: "Bidang bukan prioritas berdasarkan data tersebut.", recommendation: "Eksplorasi alternatif yang lebih sesuai." },
  },
];

export async function seedPedoman(prisma: PrismaClient) {
  const mdPath = path.join(process.cwd(), "Pedoman_Acuan_Penilaian_Psikologis_Berbasis_Buku_Asesmen_Minat_Bakat.md");
  let hash: string | null = null;
  try {
    const buf = fs.readFileSync(mdPath);
    hash = crypto.createHash("sha256").update(buf).digest("hex");
  } catch {}

  const doc = await prisma.referenceDocument.upsert({
    where: { code: DOC_CODE },
    update: { title: DOC_TITLE, filePath: mdPath, hash: hash ?? undefined, version: "1.0" },
    create: { code: DOC_CODE, title: DOC_TITLE, filePath: mdPath, hash: hash ?? undefined, version: "1.0" },
  });

  for (const c of CONSTRUCTS) {
    const construct = await prisma.referenceConstruct.upsert({
      where: { documentId_code: { documentId: doc.id, code: c.code } },
      update: { name: c.name, description: c.description },
      create: { documentId: doc.id, code: c.code, name: c.name, description: c.description, sequence: CONSTRUCTS.indexOf(c) },
    });
    for (const d of c.domains) {
      const domain = await prisma.referenceDomain.upsert({
        where: { constructId_code: { constructId: construct.id, code: d.code } },
        update: { name: d.name, metadata: d.meta as never },
        create: { constructId: construct.id, code: d.code, name: d.name, description: d.meta ? JSON.stringify(d.meta) : null, metadata: d.meta as never, sequence: c.domains.indexOf(d) },
      });
      // seed templates per domain (probabilistik)
      for (const t of TEMPLATE_SEED.filter((x) => x.domainCode === d.code || x.domainCode === "*")) {
        const actualCode = t.domainCode === "*" ? d.code : t.domainCode;
        if (actualCode !== d.code) continue;
        await prisma.interpretationTemplate.upsert({
          where: { domainId_level_version: { domainId: domain.id, level: t.level, version: "1.0" } },
          update: { template: t.template },
          create: { domainId: domain.id, level: t.level, template: t.template, version: "1.0" },
        });
      }
    }
    // generik template untuk domain yang belum punya (fallback already seeded via * logic)
  }

  // Fallback generic templates for all domains that still missing (ensure at least L1-3)
  const allDomains = await prisma.referenceDomain.findMany({ where: { constructId: { in: (await prisma.referenceConstruct.findMany({ where: { documentId: doc.id } })).map((x) => x.id) } } });
  for (const dom of allDomains) {
    const existing = await prisma.interpretationTemplate.findMany({ where: { domainId: dom.id } });
    if (existing.length === 0) {
      for (const t of TEMPLATE_SEED.filter((x) => x.domainCode === "*")) {
        await prisma.interpretationTemplate.upsert({
          where: { domainId_level_version: { domainId: dom.id, level: t.level, version: "1.0" } },
          update: {},
          create: { domainId: dom.id, level: t.level, template: t.template, version: "1.0" },
        });
      }
    }
  }

  for (const inst of INSTRUMENTS) {
    await prisma.referenceInstrument.upsert({
      where: { documentId_code: { documentId: doc.id, code: inst.code } },
      update: { name: inst.name, constructCodes: inst.constructCodes, manualRef: inst.manualRef },
      create: { documentId: doc.id, code: inst.code, name: inst.name, constructCodes: inst.constructCodes, manualRef: inst.manualRef, version: "1.0" },
    });
  }

  for (const o of OBSERVATION_DOMAINS) {
    await prisma.observationDomain.upsert({ where: { code: o.code }, update: { name: o.name }, create: { code: o.code, name: o.name, description: o.description } });
  }

  for (const r of RECOMMENDATION_RULES) {
    await prisma.recommendationRule.upsert({
      where: { code: r.code },
      update: { title: r.title, conditions: r.conditions as never, result: r.result as never },
      create: { code: r.code, title: r.title, conditions: r.conditions as never, result: r.result as never, version: "1.0" },
    });
  }

  console.log(`Pedoman seeded: ${doc.code} — ${CONSTRUCTS.length} konstruk, ${allDomains.length} domain, ${INSTRUMENTS.length} instrumen`);
}


