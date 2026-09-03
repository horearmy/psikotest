import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
async function main() {
  const cat = await prisma.assessmentCategory.findFirst({ where: { slug: "intelligence" } });
  const tenant = await prisma.tenant.findFirst({ where: { slug: "demo" } });
  const assessment = await prisma.assessment.upsert({
    where: { code: "PAULI" },
    update: {},
    create: {
      code: "PAULI",
      slug: "pauli",
      name: "Tes Pauli — Continuous Performance",
      domain: "INTELLIGENCE",
      description: "Tes Pauli Kraepelin — mengukur kecepatan, ketelitian, konsistensi, daya tahan via operasi penjumlahan berurutan. DRAFT — norma & interpretasi formal menunggu persetujuan.",
      purpose: "Profil performa kerja sepanjang waktu",
      audience: "Professional / Organization",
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
      timeLimitMinutes: 60,
      instructions: "Jumlahkan dua angka berurutan, tulis satuan. Keypad 0-9 auto-submit.",
      disclaimer: "Laporan DESCRIPTIVE_ONLY — bukan norma. Jangan untuk diagnosis/seleksi final tanpa review profesional.",
    },
  });
  const section = await prisma.assessmentSection.upsert({
    where: { versionId_sequence: { versionId: version.id, sequence: 1 } },
    update: {},
    create: { versionId: version.id, name: "Pauli Continuous", sequence: 1, timeLimitSeconds: 3600, navigationPolicy: "FORWARD_ONLY", randomizeQuestions: false },
  });
  // Create 60 sample operations as placeholder questions (will be generated dynamically in Pauli session)
  const existing = await prisma.question.count({ where: { versionId: version.id } });
  if (existing === 0) {
    for (let i = 0; i < 60; i++) {
      const a = Math.floor(Math.random() * 9) + 1;
      const b = Math.floor(Math.random() * 9) + 1;
      const correct = (a + b) % 10;
      await prisma.question.create({
        data: {
          versionId: version.id,
          sectionId: section.id,
          sequence: i + 1,
          prompt: `Operasi ${i + 1}: ${a} + ${b} = ? (satuan)`,
          responseType: "NUMERIC",
          required: true,
          metadata: { pauli: true, a, b, correct },
          scoringReference: { correctValue: String(correct), status: "DRAFT" },
        },
      });
    }
  }
  await prisma.dimension.upsert({ where: { versionId_code: { versionId: version.id, code: "SPEED" } }, update: {}, create: { versionId: version.id, code: "SPEED", name: "Speed" } });
  await prisma.dimension.upsert({ where: { versionId_code: { versionId: version.id, code: "ACCURACY" } }, update: {}, create: { versionId: version.id, code: "ACCURACY", name: "Accuracy" } });
  console.log(`Seed PAULI done: ${assessment.code} ${version.version} DRAFT`);
}
main().catch(console.error).finally(() => prisma.$disconnect());
