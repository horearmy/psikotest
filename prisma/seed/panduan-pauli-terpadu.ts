import type { PrismaClient } from "@prisma/client";
import crypto from "crypto";
import fs from "fs";
import path from "path";

const DOC_CODE = "PANDUAN-PAULI-TERPADU-v1.0";
const DOC_TITLE = "Panduan Terpadu Penilaian & Interpretasi Tes Pauli dan Kraepelin";

// Sec 3 / Sec 14 — 8 parameter norma terpadu
// Disimpan sebagai ReferenceDocument + InterpretationTemplate + RecommendationRule tambahan
const NORMA_TABLE = [
  { param: "Sigma", symbol: "Σ_total", baik: "≥3000", sedang: "2351–3000", kurang: "≤2350", aspek: "Kecepatan / produktivitas" },
  { param: "%Sa", symbol: "%Sa", baik: "<0,6%", sedang: "0,6–1,5%", kurang: ">1,5%", aspek: "Ketelitian" },
  { param: "%Dib", symbol: "%Dib", baik: "<0,7%", sedang: "0,7–2,0%", kurang: ">2,0%", aspek: "Kewaspadaan / kontrol" },
  { param: "%Si", symbol: "%Si", baik: "2,6–3,0%", sedang: "3,1–4,0%", kurang: "<2,6% (tegang) atau >4,0% (labil)", aspek: "Pengendalian emosi" },
  { param: "Ti", symbol: "Ti", baik: "47–58", sedang: "36–46", kurang: "≤35", aspek: "Keuletan" },
  { param: "Tp", symbol: "Tp", baik: "16–18", sedang: "13–15", kurang: "≤12", aspek: "Strategi energi / kelelahan dini" },
  { param: "Ha", symbol: "Ha", baik: "≥180", sedang: "165–180", kurang: "≤165", aspek: "Kesiagaan awal" },
  { param: "Pa", symbol: "Pa", baik: "<10", sedang: "10–20", kurang: "≥21", aspek: "Adaptasi awal" },
];

// holistic profiles Sec 7 / 13-15
const PROFILES = [
  {
    code: "PAULI_PRESISI_TINGGI",
    title: "Presisi Tinggi",
    conditions: { sigma: "sedang/tinggi", sa: "Baik", dib: "Baik", si: "Baik" },
    result: {
      jabatan: "Auditor, Analis Keuangan, Quality Control, Akuntan",
      synthesis: "Σ sedang/tinggi + %Sa <0,6% + %Dib <0,7% + %Si 2,6–3% + kurva stabil → ketelitian tinggi, cocok presisi.",
    },
  },
  {
    code: "PAULI_KEPEMIMPINAN_TAKTIS",
    title: "Kepemimpinan & Taktis",
    conditions: { sigma: "Tinggi", ti: "Baik", tp: "Baik" },
    result: {
      jabatan: "Manajer Operasional, Project Leader",
      synthesis: "Σ ≥3000 + Ti 47–58 + Tp 16–18 + kurva membangun bertahap → stamina, daya juang, taktis.",
    },
  },
  {
    code: "PAULI_SOSIAL_ADAPTIF",
    title: "Sosial & Adaptif",
    conditions: { ha: "Baik", pa: "Baik", si: "Baik" },
    result: {
      jabatan: "Customer Service, Sales, Humas",
      synthesis: "Ha ≥180 + Pa <10 + %Si terkendali + tidak fluktuasi ekstrem → adaptasi cepat, tahan stimulasi sosial.",
    },
  },
];

const TERPADU_TEMPLATES: Array<{ domainCode: string; level: 1 | 2 | 3; template: string }> = [
  // Level 2 yang sudah ada di pedoman diperkaya dengan konteks terpadu — kita overwrite dengan versi lebih spesifik
  { domainCode: "KINERJA_PRODUKTIVITAS", level: 2, template: "Produktivitas {category} — Σ_total {score} ({category}: ≥3000 Tinggi / 2351-3000 Sedang / ≤2350 Rendah). ≥3000 = energi kerja luar biasa per panduan terpadu Sec 3." },
  { domainCode: "KINERJA_KECEPATAN", level: 2, template: "Kecepatan {category} — mean {score}/interval. Kaitkan dengan Ha {category} untuk melihat kesiagaan awal vs stamina." },
  // tambahan Level 3 holistik disimpan sebagai template baru level 3 khusus terpadu
  { domainCode: "KINERJA_PENGENDALIAN_EMOSI", level: 3, template: "Holistik: %Si {score}% (Baik 2,6-3,0 = stabil/tenang; <2,6 tegang = kurva datar perfeksionis; >4,0 labil = zig-zag). Baca bersama bentuk Pauligram, bukan angka saja Sec 5." },
];

export async function seedPanduanPauliTerpadu(prisma: PrismaClient) {
  // Prioritas: file terkurasi di data/reference (Rahasia & Terbatas, .gitignore)
  const candidates = [
    path.join(process.cwd(), "data/reference/panduan-pauli-hrd-v1.0.pdf"),
    path.join(process.cwd(), "panduan_terpadu_penilaian_interpretasi_pauli_kraepelin.md"),
    path.join("C:/Users/st4th/Downloads/kesimpulan_interpretasi_tes_pauli.pdf"),
    path.join("C:/Users/st4th/Downloads/panduan_terpadu_penilaian_interpretasi_pauli_kraepelin.md"),
  ];
  let hash: string | null = null;
  let actualPath = candidates[0];
  for (const p of candidates) {
    try {
      const buf = fs.readFileSync(p);
      hash = crypto.createHash("sha256").update(buf).digest("hex");
      actualPath = p;
      break;
    } catch {}
  }

  const doc = await prisma.referenceDocument.upsert({
    where: { code: DOC_CODE },
    update: { title: DOC_TITLE, filePath: actualPath, hash: hash ?? undefined, version: "1.0" },
    create: { code: DOC_CODE, title: DOC_TITLE, filePath: actualPath, hash: hash ?? undefined, version: "1.0" },
  });

  // Simpan norma sebagai metadata di ReferenceDocument via constructs dummy — atau langsung sebagai RecommendationRule untuk profil
  // Kita simpan norma table sebagai JSON di metadata construct khusus
  const construct = await prisma.referenceConstruct.upsert({
    where: { documentId_code: { documentId: doc.id, code: "PAULI_NORMA_TERPADU" } },
    update: { name: "Norma Terpadu Pauli (Sec 3/14)", description: JSON.stringify(NORMA_TABLE) },
    create: { documentId: doc.id, code: "PAULI_NORMA_TERPADU", name: "Norma Terpadu Pauli (Sec 3/14)", description: JSON.stringify(NORMA_TABLE) },
  });

  // Buat domain dummy untuk norma agar templates bisa attach
  for (const row of NORMA_TABLE) {
    const domain = await prisma.referenceDomain.upsert({
      where: { constructId_code: { constructId: construct.id, code: `NORMA_${row.param.replace(/[^A-Za-z0-9]/g, "")}` } },
      update: { name: row.param, metadata: row as never },
      create: { constructId: construct.id, code: `NORMA_${row.param.replace(/[^A-Za-z0-9]/g, "")}`, name: row.param, metadata: row as never },
    });
    // template level 2 ringkas per norma
    const tmpl = `${row.param} ${row.symbol} ${row.baik} = Baik, ${row.sedang} = Sedang, ${row.kurang} = Kurang — Aspek: ${row.aspek}`;
    await prisma.interpretationTemplate.upsert({
      where: { domainId_level_version: { domainId: domain.id, level: 2, version: "1.0" } },
      update: { template: tmpl },
      create: { domainId: domain.id, level: 2, template: tmpl, version: "1.0" },
    });
  }

  // Overwrite templates Pauli terpadu (Level 2/3) pada KINERJA domains yang sudah ada di PEDOMAN-ASMINAT
  const baseDoc = await prisma.referenceDocument.findUnique({ where: { code: "PEDOMAN-ASMINAT-v1.0" } });
  if (baseDoc) {
    const kinerja = await prisma.referenceConstruct.findFirst({ where: { documentId: baseDoc.id, code: "KINERJA" } });
    if (kinerja) {
      for (const t of TERPADU_TEMPLATES) {
        const domain = await prisma.referenceDomain.findFirst({ where: { constructId: kinerja.id, code: t.domainCode } });
        if (!domain) continue;
        await prisma.interpretationTemplate.upsert({
          where: { domainId_level_version: { domainId: domain.id, level: t.level, version: "1.0-terpadu" } },
          update: { template: t.template },
          create: { domainId: domain.id, level: t.level, template: t.template, version: "1.0-terpadu" },
        });
      }
    }
  }

  for (const p of PROFILES) {
    await prisma.recommendationRule.upsert({
      where: { code: p.code },
      update: { title: p.title, conditions: p.conditions as never, result: p.result as never },
      create: { code: p.code, title: p.title, conditions: p.conditions as never, result: p.result as never, version: "1.0" },
    });
  }

  console.log(`Panduan Pauli Terpadu seeded: ${doc.code} — ${NORMA_TABLE.length} norma, ${PROFILES.length} profil`);
}
