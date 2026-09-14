import { PrismaClient } from "@prisma/client";
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();

const ASSET_DIR = path.join(process.cwd(), "asset", "SOAL FA");
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "ist");

interface FaSeed {
  numberStart: number;
  numberEnd: number;
  prefix: string;
  stimulusKey: string;
  stimulusFile: string;
  answerDir: string;
  canonical: Record<number, string>;
}

const FA_SEEDS: FaSeed[] = [
  {
    numberStart: 117,
    numberEnd: 128,
    prefix: "fa117128",
    stimulusKey: "fa117128-stimulus",
    stimulusFile: "1.png",
    answerDir: "JAWABAN",
    canonical: {
      117: "C", 118: "D", 119: "B", 120: "E",
      121: "A", 122: "E", 123: "B", 124: "D",
      125: "C", 126: "D", 127: "A", 128: "E",
    },
  },
  {
    numberStart: 129,
    numberEnd: 136,
    prefix: "fa129136",
    stimulusKey: "fa129136-stimulus",
    stimulusFile: "2.png",
    answerDir: "JAWABAN2",
    canonical: {
      129: "B", 130: "A", 131: "E", 132: "D",
      133: "B", 134: "A", 135: "C", 136: "D",
    },
  },
];

function ensureOptionAssets(seed: FaSeed): Record<string, string> {
  const srcDir = path.join(ASSET_DIR, seed.answerDir);
  mkdirSync(UPLOAD_DIR, { recursive: true });
  const letters = ["A", "B", "C", "D", "E"];
  const urls: Record<string, string> = {};
  for (const letter of letters) {
    const src = path.join(srcDir, `${letter}.png`);
    if (!existsSync(src)) throw new Error(`missing asset: ${src}`);
    const dest = path.join(UPLOAD_DIR, `${seed.prefix}-${letter}.png`);
    if (!existsSync(dest)) copyFileSync(src, dest);
    urls[letter] = `/uploads/ist/${seed.prefix}-${letter}.png`;
  }
  return urls;
}

async function ensureStimulusAsset(seed: FaSeed): Promise<string> {
  const src = path.join(ASSET_DIR, seed.stimulusFile);
  if (!existsSync(src)) throw new Error(`missing asset: ${src}`);
  mkdirSync(UPLOAD_DIR, { recursive: true });
  const dest = path.join(UPLOAD_DIR, `${seed.prefix}-stimulus.png`);
  if (!existsSync(dest)) copyFileSync(src, dest);
  const asset = await prisma.stimulusAsset.upsert({
    where: { key: seed.stimulusKey },
    update: {},
    create: { key: seed.stimulusKey, url: `/uploads/ist/${seed.prefix}-stimulus.png`, mimeType: "image/png" },
  });
  return asset.id;
}

function numberFromPrompt(prompt: string): number | null {
  const m = /\[IST-FA-(\d{3})\]/.exec(prompt);
  return m ? Number(m[1]) : null;
}

async function main() {
  const assessment = await prisma.assessment.findFirst({ where: { code: "IST_AMTHAUER" } });
  if (!assessment) throw new Error("IST assessment not found");

  const versions = await prisma.assessmentVersion.findMany({
    where: { assessmentId: assessment.id },
  });

  let totalQuestions = 0;
  let totalOptions = 0;

  for (const seed of FA_SEEDS) {
    const optionUrls = ensureOptionAssets(seed);
    const stimulusAssetId = await ensureStimulusAsset(seed);
    const numbersInRange = Object.keys(seed.canonical).map(Number);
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
        if (number === null || !numbersInRange.includes(number)) continue;

        const correct = seed.canonical[number];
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

    console.log(
      `FA options seeded: ${questionCount} questions (${seed.numberStart}-${seed.numberEnd}), ${optionCount} options, stimulus linked`
    );
    totalQuestions += questionCount;
    totalOptions += optionCount;
  }

  console.log(`FA total: ${totalQuestions} questions, ${totalOptions} options`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => prisma.$disconnect());