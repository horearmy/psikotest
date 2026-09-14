import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { seedPedoman } from "./seed/pedoman";
import { seedPanduanPauliTerpadu } from "./seed/panduan-pauli-terpadu";
import { seedISTReference } from "./seed/ist-reference";
const prisma = new PrismaClient();

async function main() {
  const tenant = await prisma.tenant.upsert({
    where: { slug: "demo" },
    update: { limits: { trial: true, istMaxQuestions: 45, maxUsers: 3, maxSessions: 20 } as unknown as never },
    create: { name: "Demo Organization", slug: "demo", plan: "FREE", limits: { trial: true, istMaxQuestions: 45, maxUsers: 3, maxSessions: 20 } as unknown as never },
  });

  const categories = [
    { slug: "intelligence", name: "Intelligence" },
    { slug: "mechanical", name: "Mechanical Reasoning" },
    { slug: "personality", name: "Personality" },
  ];
  for (const c of categories) {
    await prisma.assessmentCategory.upsert({ where: { slug: c.slug }, update: {}, create: c });
  }
  const catInt = await prisma.assessmentCategory.findUniqueOrThrow({ where: { slug: "intelligence" } });

  const passwordHash = await bcrypt.hash("admin123", 12);
  const existingAdmin = await prisma.user.findFirst({ where: { username: "admin", tenantId: tenant.id } });
  if (!existingAdmin) {
    await prisma.user.create({ data: { name: "Admin", username: "admin", email: "admin@psikotest.local", passwordHash, role: "ADMIN", tenantId: tenant.id } });
  }

  const superHash = await bcrypt.hash("superadmin123", 12);
  const existingSuper = await prisma.user.findFirst({ where: { username: "superadmin" } });
  if (!existingSuper) {
    await prisma.user.create({ data: { name: "Super Admin", username: "superadmin", email: "superadmin@psikotest.local", passwordHash: superHash, role: "SUPER_ADMIN", tenantId: null } });
  }

  // Synthetic sample assessment to prove engine (no proprietary content)
  const assessment = await prisma.assessment.upsert({
    where: { code: "SAMPLE_CFIT" },
    update: {},
    create: {
      code: "SAMPLE_CFIT",
      slug: "cfit-sample",
      name: "CFIT — Sample (Synthetic)",
      domain: "INTELLIGENCE",
      description: "Synthetic placeholder to validate configurable engine. Bukan instrumen CFIT resmi.",
      purpose: "Validasi engine: sections, scoring, norm placeholder",
      audience: "Internal testing",
      categoryId: catInt.id,
      tenantId: tenant.id,
      status: "PUBLISHED",
    },
  });

  const version = await prisma.assessmentVersion.upsert({
    where: { assessmentId_version: { assessmentId: assessment.id, version: "1.0" } },
    update: {},
    create: {
      assessmentId: assessment.id,
      version: "1.0",
      methodologyVersion: "1.0",
      scoringVersion: "1.0",
      normVersion: "1.0",
      interpretationVersion: "1.0",
      status: "PUBLISHED",
      instructions: "Jawab sesuai instruksi. Sesi autosave.",
      disclaimer: "Hasil bukan diagnosis klinis.",
    },
  });

  await prisma.assessment.update({ where: { id: assessment.id }, data: { currentVersionId: version.id } });

  const section = await prisma.assessmentSection.upsert({
    where: { versionId_sequence: { versionId: version.id, sequence: 1 } },
    update: {},
    create: { versionId: version.id, name: "Section A — Demo", sequence: 1, timeLimitSeconds: 600, navigationPolicy: "FREE" },
  });

  const existingQ = await prisma.question.findFirst({ where: { versionId: version.id } });
  if (!existingQ) {
    for (let i = 1; i <= 5; i++) {
      const q = await prisma.question.create({
        data: {
          versionId: version.id,
          sectionId: section.id,
          sequence: i,
          prompt: `Sample question ${i}: pilih jawaban yang paling tepat (synthetic placeholder)`,
          responseType: "SINGLE_CHOICE",
          required: true,
          scoringReference: { correctValue: "A", points: 1 },
        },
      });
      await prisma.questionOption.createMany({
        data: [
          { questionId: q.id, label: "A", value: "A", sequence: 1, isCorrect: true, scoreValue: 1 },
          { questionId: q.id, label: "B", value: "B", sequence: 2, isCorrect: false, scoreValue: 0 },
          { questionId: q.id, label: "C", value: "C", sequence: 3, isCorrect: false, scoreValue: 0 },
          { questionId: q.id, label: "D", value: "D", sequence: 4, isCorrect: false, scoreValue: 0 },
        ],
      });
    }
  }

  const dim = await prisma.dimension.upsert({
    where: { versionId_code: { versionId: version.id, code: "TOTAL" } },
    update: {},
    create: { versionId: version.id, code: "TOTAL", name: "Total Score", sequence: 1 },
  });

  await prisma.scoringRule.upsert({
    where: { id: "seed-scoring-1" },
    update: {},
    create: { id: "seed-scoring-1", versionId: version.id, scope: "TOTAL", dimensionCode: "TOTAL", config: { type: "sum_correct", perCorrect: 1 }, priority: 0 },
  });

  await prisma.interpretationRule.upsert({
    where: { id: "seed-interp-1" },
    update: {},
    create: { id: "seed-interp-1", versionId: version.id, dimensionId: dim.id, minScore: 0, maxScore: 2, category: "Low", summary: "Perlu pengembangan lebih lanjut", color: "#f59e0b" },
  });
  await prisma.interpretationRule.upsert({
    where: { id: "seed-interp-2" },
    update: {},
    create: { id: "seed-interp-2", versionId: version.id, dimensionId: dim.id, minScore: 3, maxScore: 5, category: "Average-High", summary: "Capaian baik untuk sampel", color: "#10b981" },
  });

  // Pauli — 60 menit 20 interval, norm terpadu, agar laporan bisa baca data tes sebelumnya via DB
  const catWorkplace = await prisma.assessmentCategory.upsert({ where: { slug: "workplace" }, update: {}, create: { slug: "workplace", name: "Workplace" } });
  const pauli = await prisma.assessment.upsert({
    where: { code: "PAULI" },
    update: { tenantId: null, status: "PUBLISHED" },
    create: {
      code: "PAULI",
      slug: "pauli",
      name: "Pauli — Tes Kraepelin Modifikasi",
      domain: "WORKPLACE",
      description: "Tes Pauli 60 menit, 20 interval × 3 menit, Pauligram, 9 skor turunan, norma terpadu.",
      purpose: "Mengukur perilaku kerja: kecepatan, ketelitian, keajegan, ketahanan, produktivitas, keuletan, sikap tekanan, pengendalian emosi",
      audience: "HRD / Psikologi Industri",
      categoryId: catWorkplace.id,
      tenantId: null,
      status: "PUBLISHED",
    },
  });
  // pastikan global
  await prisma.assessment.update({ where: { id: pauli.id }, data: { tenantId: null } });
  const pauliVersion = await prisma.assessmentVersion.upsert({
    where: { assessmentId_version: { assessmentId: pauli.id, version: "1.0" } },
    update: {},
    create: {
      assessmentId: pauli.id,
      version: "1.0",
      methodologyVersion: "PAULI-1.0",
      scoringVersion: "PAULI-SCORE-1.0",
      normVersion: "PANDUAN-PAULI-TERPADU-v1.0",
      interpretationVersion: "PAULI-INT-1.0",
      status: "PUBLISHED",
      timeLimitMinutes: 60,
      instructions: "Jumlahkan dua angka berdekatan dari atas ke bawah, tulis satuan. Garis tiap 3 menit.",
      disclaimer: "Hasil deskriptif, perlu integrasi observasi/wawancara. Bukan diagnosis klinis.",
    },
  });
  await prisma.assessment.update({ where: { id: pauli.id }, data: { currentVersionId: pauliVersion.id } });
  // Demo participant untuk akun demo
  const demoHash = await bcrypt.hash("demo123", 12);
  const existingDemo = await prisma.user.findFirst({ where: { username: "demo", tenantId: tenant.id } });
  if (!existingDemo) {
    await prisma.user.create({ data: { name: "Demo User", username: "demo", email: "demo@psikotest.local", passwordHash: demoHash, role: "PARTICIPANT", tenantId: tenant.id } });
  }

  await seedPedoman(prisma);
  await seedPanduanPauliTerpadu(prisma);
  await seedISTReference(prisma);
  console.log("Seed completed: tenant demo, admin/admin123, cfit-sample v1.0 + pedoman + panduan-pauli-terpadu + IST");
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => prisma.$disconnect());
