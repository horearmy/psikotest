import type { PrismaClient } from "@prisma/client";
import crypto from "crypto";
import fs from "fs";
import path from "path";

const DOC_CODE = "PANDUAN-IST-LENGKAP-v1.0";
const DOC_TITLE = "Panduan Lengkap Tes IST — Amthauer (1953, UNPAD 1971)";

const IST_SUBTESTS = [
  { code: "SE", name: "Satzergänzung", items: 20, duration: 360, scoring: "binary" },
  { code: "WA", name: "Wortauswahl", items: 20, duration: 360, scoring: "binary" },
  { code: "AN", name: "Analogien", items: 20, duration: 420, scoring: "binary" },
  { code: "GE", name: "Gemeinsamkeiten", items: 20, duration: 480, scoring: "rubric_0_1_2" },
  { code: "RA", name: "Rechenaufgaben", items: 20, duration: 600, scoring: "binary" },
  { code: "ZR", name: "Zahlenreihen", items: 20, duration: 600, scoring: "binary" },
  { code: "FA", name: "Figurenauswahl", items: 20, duration: 420, scoring: "binary" },
  { code: "WU", name: "Würfelaufgaben", items: 20, duration: 540, scoring: "binary" },
  { code: "ME", name: "Merkaufgaben", items: 20, duration: 540, scoring: "binary", memorization: 180 },
];

export async function seedISTReference(prisma: PrismaClient) {
  const candidates = [
    path.join(process.cwd(), "data/reference/panduan-ist-lengkap-v1.0.md"),
    path.join(process.cwd(), "panduan_lengkap_tes_ist.md"),
    path.join("C:/Users/st4th/Downloads/panduan_lengkap_tes_ist.md"),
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
  // copy ke data/reference jika belum ada
  try {
    const dest = path.join(process.cwd(), "data/reference/panduan-ist-lengkap-v1.0.md");
    if (!fs.existsSync(dest) && fs.existsSync(actualPath)) {
      fs.copyFileSync(actualPath, dest);
      actualPath = dest;
    }
  } catch {}

  const doc = await prisma.referenceDocument.upsert({
    where: { code: DOC_CODE },
    update: { title: DOC_TITLE, filePath: actualPath, hash: hash ?? undefined, version: "1.0" },
    create: { code: DOC_CODE, title: DOC_TITLE, filePath: actualPath, hash: hash ?? undefined, version: "1.0" },
  });

  const construct = await prisma.referenceConstruct.upsert({
    where: { documentId_code: { documentId: doc.id, code: "IST" } },
    update: { name: "IST — Intelligenz Struktur Test", description: "9 subtes, 71 menit bersih, GE 0/1/2, SW mean 100 SD10" },
    create: { documentId: doc.id, code: "IST", name: "IST — Intelligenz Struktur Test", description: "9 subtes, 71 menit bersih, GE 0/1/2, SW mean 100 SD10" },
  });

  for (const s of IST_SUBTESTS) {
    await prisma.referenceDomain.upsert({
      where: { constructId_code: { constructId: construct.id, code: `IST_${s.code}` } },
      update: { name: s.name, metadata: s as never },
      create: { constructId: construct.id, code: `IST_${s.code}`, name: s.name, metadata: s as never },
    });
  }

  console.log(`IST Reference seeded: ${doc.code} — 9 subtes`);
}
