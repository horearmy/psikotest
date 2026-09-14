import { PrismaClient } from "@prisma/client";
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();

const ASSET_DIR = path.join(process.cwd(), "asset", "SOAL FA");
const JAWABAN_DIR = path.join(ASSET_DIR, "JAWABAN");
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "ist");
const STIMULUS_DEST = path.join(UPLOAD_DIR, "fa117128-stimulus.png");
const STIMULUS_URL = "/uploads/ist/fa117128-stimulus.png";
const STIMULUS_KEY = "fa117128-stimulus";

const FA_NUMBER_START = 117;
const FA_NUMBER_END = 128;

const FA_CANONICAL_KEY: Record<number, string> = {
  117: "C", 118: "D", 119: "B", 120: "E",
  121: "A", 122: "E", 123: "B", 124: "D",
  125: "C", 126: "D", 127: "A", 128: "E",
};

function ensureOptionAssets() {
  mkdirSync(UPLOAD_DIR, { recursive: true });
  const letters = ["A", "B", "C", "D", "E"];
  const urls: Record<string, string> = {};
  for (const letter of letters) {
    const src = path.join(JAWABAN_DIR, `${letter}.png`);
    if (!existsSync(src)) throw new Error(`missing asset: ${src}`);
    const dest = path.join(UPLOAD_DIR, `fa117128-${letter}.png`);
    if (!existsSync(dest)) copyFileSync(src, dest);
    urls[letter] = `/uploads/ist/fa117128-${letter}.png`;
  }
  return urls;
}

async function ensureStimulusAsset() {
  const src = path.join(ASSET_DIR, "1.png");
  if (!existsSync(src)) throw new Error(`missing asset: ${src}`);
  mkdirSync(UPLOAD_DIR, { recursive: true });
  if (!existsSync(STIMULUS_DEST)) copyFileSync(src, STIMULUS_DEST);
  const asset = await prisma.stimulusAsset.upsert({
    where: { key: STIMULUS_KEY },
    update: {},
    create: { key: STIMULUS_KEY, url: STIMULUS_URL, mimeType: "image/png" },
  });
  return asset.id;
}

function numberFromPrompt(prompt: string): number | null {
  const m = /\[IST-FA-(\d{3})\]/.exec(prompt);
  return m ? Number(m[1]) : null;
}

async function main() {
  const optionUrls = ensureOptionAssets();
  const stimulusAssetId = await ensureStimulusAsset();

  const assessment = await prisma.assessment.findFirst({ where: { code: "IST_AMTHAUER" } });
  if (!assessment) throw new Error("IST assessment not found");

  const versions = await prisma.assessmentVersion.findMany({
    where: { assessmentId: assessment.id },
  });

  let questionCount = 0;
  let optionCount = 0;

  for (const version of versions) {
    const section = await prisma.assessmentSection.findFirst({
      where: { versionId: version.id, name: { startsWith: "FA" } },
    });
    if (!section) {
      console.log(`[${version.version}] FA section not found — skipped`);
      continue;
    }

    const questions = await prisma.question.findMany({
      where: { versionId: version.id, sectionId: section.id },
      orderBy: { sequence: "asc" },
    });

    for (const q of questions) {
      let number = numberFromPrompt(q.prompt);
      if (number === null) {
        const metaNumber = (q.metadata as { number?: number } | null)?.number;
        number = metaNumber ?? null;
      }
      if (number === null && version.version === "1.0.0") number = 116 + q.sequence;
      if (number === null || number < FA_NUMBER_START || number > FA_NUMBER_END) continue;

      const correct = FA_CANONICAL_KEY[number];
      if (!correct) throw new Error(`no canonical answer for FA #${number}`);

      const letters = ["A", "B", "C", "D", "E"];
      const currentRef = (q.scoringReference ?? {}) as { correctValue?: string | null; points?: number; status?: string };
      const scoringReference = {
        ...currentRef,
        points: currentRef.points ?? 1,
        status: currentRef.status ?? "APPROVED",
        correctValue: correct,
      };

      await prisma.question.update({
        where: { id: q.id },
        data: { scoringReference, stimulusAssetId },
      });

      await prisma.questionOption.deleteMany({ where: { questionId: q.id } });
      await prisma.questionOption.createMany({
        data: letters.map((letter, idx) => ({
          questionId: q.id,
          label: letter,
          value: letter,
          sequence: idx + 1,
          isCorrect: letter === correct,
          scoreValue: 0,
          imageUrl: optionUrls[letter],
        })),
      });

      questionCount++;
      optionCount += letters.length;
    }
  }

  console.log(`FA options seeded: ${questionCount} questions (117-128), ${optionCount} options, stimulus linked`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => prisma.$disconnect());