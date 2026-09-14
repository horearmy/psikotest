import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

const groups: Array<{ code: string; name: string; count: number; type: string; scoring: string }> = [
  { code: "SE", name: "Satzergänzung", count: 20, type: "SINGLE_CHOICE", scoring: "binary" },
  { code: "WA", name: "Wortauswahl", count: 20, type: "SINGLE_CHOICE", scoring: "binary" },
  { code: "AN", name: "Analogien", count: 20, type: "SINGLE_CHOICE", scoring: "binary" },
  { code: "GE", name: "Gemeinsamkeiten", count: 16, type: "TEXT", scoring: "ge_semantic" },
  { code: "RA", name: "Rechenaufgaben", count: 20, type: "SINGLE_CHOICE", scoring: "binary" },
  { code: "ZR", name: "Zahlenreihen", count: 20, type: "SINGLE_CHOICE", scoring: "binary" },
  { code: "FA", name: "Figurenauswahl", count: 20, type: "IMAGE_CHOICE", scoring: "binary" },
  { code: "WU", name: "Würfelaufgaben", count: 20, type: "IMAGE_CHOICE", scoring: "binary" },
  { code: "ME", name: "Merkaufgaben", count: 20, type: "SINGLE_CHOICE", scoring: "binary" },
];

async function main() {
  const cat = await prisma.assessmentCategory.findFirst({ where: { slug: "intelligence" } });
  const tenant = await prisma.tenant.findFirst({ where: { slug: "demo" } });
  const assessment = await prisma.assessment.upsert({
    where: { code: "IST_AMTHAUER" },
    update: {},
    create: {
      code: "IST_AMTHAUER",
      slug: "ist-amthauer",
      name: "IST Amthauer — Intelligence Structure Test",
      domain: "INTELLIGENCE",
      description: "IST Amthauer 176 items 9 groups (SE/WA/AN/GE/RA/ZR/FA/WU/ME). DRAFT placeholder — content/scoring/norms require approved spec before production.",
      purpose: "Struktur inteligensi verbal, numerikal, figural, memori",
      audience: "Professional",
      categoryId: cat?.id ?? null,
      tenantId: tenant?.id ?? null,
      status: "DRAFT",
    },
  });

  const version = await prisma.assessmentVersion.upsert({
    where: { assessmentId_version: { assessmentId: assessment.id, version: "1.0.0" } },
    update: {},
    create: {
      assessmentId: assessment.id,
      version: "1.0.0",
      methodologyVersion: "1.0.0",
      scoringVersion: "1.0.0",
      normVersion: "DRAFT",
      interpretationVersion: "DRAFT",
      status: "DRAFT",
      instructions: "IST Terdiri 9 subtes. Ikuti instruksi tiap grup. Visual FA/WU memerlukan asset terpisah.",
      disclaimer: "Hasil DRAFT tidak untuk diagnosis. Norm & IQ memerlukan tabel resmi yang disetujui.",
    },
  });

  // Ensure 9 sections
  for (let i = 0; i < groups.length; i++) {
    const g = groups[i];
    const isME = g.code === "ME";
    await prisma.assessmentSection.upsert({
      where: { versionId_sequence: { versionId: version.id, sequence: i + 1 } },
      update: isME
        ? {
            // Update ME petunjuk jika sudah ada tapi kosong (jangan overwrite jika sudah diisi superadmin)
            timeLimitSeconds: 540,
          }
        : {},
      create: {
        versionId: version.id,
        name: `${g.code} — ${g.name}`,
        description: `${g.count} items, type ${g.type}, scoring ${g.scoring}`,
        sequence: i + 1,
        timeLimitSeconds: isME ? 540 : null,
        navigationPolicy: "FREE",
        randomizeQuestions: false,
        instructions: isME
          ? `ME — Merkaufgaben (Daya Ingat) — 9 menit total (3 menit hafalan + 6 menit menjawab)\n\nHafalkan 30 kata dalam 5 kelompok yang ditampilkan pada gambar petunjuk. DILARANG mencatat apapun. Setelah 3 menit, gambar akan hilang dan Anda menjawab 20 soal berdasarkan hafalan. Gambar petunjuk hanya tampil sekali di awal seksi ini.`
          : undefined,
        examples: isME
          ? ({ petunjukImageUrl: "/images/ist-me-petunjuk.svg", memorizationSeconds: 180, questionSeconds: 360 } as unknown as never)
          : undefined,
      },
    });
    // Jika ME sudah ada, pastikan instructions/examples terisi bila masih kosong
    if (isME) {
      const existing = await prisma.assessmentSection.findUnique({
        where: { versionId_sequence: { versionId: version.id, sequence: i + 1 } },
      });
      if (existing && !existing.instructions) {
        await prisma.assessmentSection.update({
          where: { id: existing.id },
          data: {
            instructions: `ME — Merkaufgaben (Daya Ingat) — 9 menit total (3 menit hafalan + 6 menit menjawab)\n\nHafalkan 30 kata dalam 5 kelompok yang ditampilkan pada gambar petunjuk. DILARANG mencatat apapun. Setelah 3 menit, gambar akan hilang dan Anda menjawab 20 soal berdasarkan hafalan. Gambar petunjuk hanya tampil sekali di awal seksi ini.`,
            examples: { petunjukImageUrl: "/images/ist-me-petunjuk.svg", memorizationSeconds: 180, questionSeconds: 360 } as unknown as never,
            timeLimitSeconds: 540,
          },
        });
      }
    }
  }

  const sections = await prisma.assessmentSection.findMany({ where: { versionId: version.id }, orderBy: { sequence: "asc" } });
  const sectionMap = new Map(sections.map((s) => [s.name.split(" — ")[0], s]));

  let globalNum = 1;
  for (const g of groups) {
    const sec = sectionMap.get(g.code);
    if (!sec) continue;
    for (let i = 0; i < g.count; i++) {
      const num = globalNum++;
      const id = `IST-${g.code}-${String(num).padStart(3, "0")}`;
      const existing = await prisma.question.findFirst({ where: { versionId: version.id, sectionId: sec.id, sequence: i + 1 } });
      if (existing) continue;
      const isVisual = g.code === "FA" || g.code === "WU";
      const isGE = g.code === "GE";
      await prisma.question.create({
        data: {
          versionId: version.id,
          sectionId: sec.id,
          sequence: i + 1,
          prompt: isGE
            ? `[${id}] GE placeholder — free response. Rubric 0/1/2 required. Original: konsep GE #${num}`
            : isVisual
            ? `[${id}] Visual placeholder — asset required. FA/WU item #${num}`
            : `[${id}] ${g.code} placeholder — text_multiple_choice #${num}. Prompt asli memerlukan PDF source.`,
          stimulusType: isVisual ? "IMAGE" : "NONE",
          responseType: g.type as never,
          required: true,
          metadata: { group: g.code, number: num, scoringMode: g.scoring, active: false },
          scoringReference: isGE ? { rubric: "GE-1.0", maxScore: 2, status: "REVIEW_REQUIRED" } : { correctValue: null, status: "REVIEW_REQUIRED" },
        },
      });
    }
  }

  // Dimensions per group + total
  for (const g of groups) {
    await prisma.dimension.upsert({
      where: { versionId_code: { versionId: version.id, code: g.code } },
      update: {},
      create: { versionId: version.id, code: g.code, name: g.name, sequence: groups.findIndex((x) => x.code === g.code) },
    });
  }
  await prisma.dimension.upsert({
    where: { versionId_code: { versionId: version.id, code: "TOTAL" } },
    update: {},
    create: { versionId: version.id, code: "TOTAL", name: "Total Raw", sequence: 99 },
  });

  // Scoring rules
  await prisma.scoringRule.upsert({
    where: { id: `ist-scoring-1` },
    update: {},
    create: { id: `ist-scoring-1`, versionId: version.id, scope: "GROUP", dimensionCode: "SE", config: { type: "binary", perCorrect: 1 }, priority: 0 },
  });

  console.log(`Seed IST done: ${assessment.code} ${version.version} DRAFT, 9 sections, 176 placeholders`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => prisma.$disconnect());
