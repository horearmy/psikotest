import { PrismaClient } from "@prisma/client";
import { IST_DEFAULT_ANSWER_KEY } from "../src/lib/assessment/ist/answer-key";

const prisma = new PrismaClient();

function norm(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();
}

function fingerprint(q: { prompt: string | null; options: { value: string; label?: string | null }[] }): string {
  const opts = [...q.options].sort((a, b) => a.value.localeCompare(b.value)).map((o) => o.value + ":" + norm(o.label ?? ""));
  return norm(q.prompt ?? "") + "|" + opts.join(",");
}

async function main() {
  if (IST_DEFAULT_ANSWER_KEY.length !== 177) throw new Error(`answer-key length must be 177, got ${IST_DEFAULT_ANSWER_KEY.length}`);
  const assessment = await prisma.assessment.findFirst({ where: { code: "IST_AMTHAUER" } });
  if (!assessment) throw new Error("IST assessment not found");
  const versions = await prisma.assessmentVersion.findMany({ where: { assessmentId: assessment.id }, select: { id: true, version: true } });
  const versionsToUpdate = versions.filter((v) => ["1.0.0", "1.0-trial", "1.1", "1.2", "1.3"].includes(v.version));
  console.log("Versions to update:", versionsToUpdate.map((v) => v.version).join(", "));

  // canonical fingerprint -> global number, dibangun dari versi yang punya metadata.number lengkap (1.0.0)
  const canonical = versionsToUpdate.find((v) => v.version === "1.0.0");
  if (!canonical) throw new Error("canonical version 1.0.0 not found");
  const srcRows = await prisma.question.findMany({ where: { versionId: canonical.id }, include: { options: true } });
  const fps = new Map<string, number>();
  for (const q of srcRows) {
    const n = (q.metadata as { number?: number } | null)?.number;
    if (n != null) fps.set(fingerprint({ prompt: q.prompt, options: q.options }), n);
  }
  console.log("Canonical fingerprints:", fps.size);

  let totalKeyed = 0;
  const report: Record<string, { keyed: number; unmatched: number; unmatchedDetails: string[] }> = {};

  for (const v of versionsToUpdate) {
    const rows = await prisma.question.findMany({ where: { versionId: v.id }, include: { options: true } });
    const result = { keyed: 0, unmatched: 0, unmatchedDetails: [] as string[] };
    const assigned = new Map<string, number>();

    for (const q of rows) {
      const meta = q.metadata as { group?: string; number?: number } | null;
      const group = meta?.group;
      let number: number | null = meta?.number ?? null;
      if (number == null && group === "ME") number = 156 + q.sequence;
      if (number == null) {
        const m = (q.prompt ?? "").match(/IST-([A-Z]{2})-(\d{3})/);
        if (m) number = Number(m[2]);
      }
      if (number == null) {
        const f = fingerprint({ prompt: q.prompt, options: q.options });
        number = fps.get(f) ?? null;
        if (number == null) console.warn(`  [${v.version}] no match for ${group} seq=${q.sequence}`);
      }
      if (number != null) assigned.set(q.id, number);
    }

    // validasi cakupan per versi
    const numbers = [...assigned.values()].filter((n) => n >= 1 && n <= 176);
    const missing = [] as number[];
    const present = new Set(numbers);
    for (let n = 1; n <= 176; n++) if (!present.has(n) && !(n >= 157)) missing.push(n);
    if (missing.length) console.log(`  [${v.version}] global numbers missing (non-ME):`, missing.join(","));

    for (const q of rows) {
      const number = assigned.get(q.id);
      if (number == null) { result.unmatched++; continue; }
      const key = IST_DEFAULT_ANSWER_KEY[number];
      if (!key) { result.unmatched++; result.unmatchedDetails.push(`${number} has no key`); continue; }
      const g = (q.metadata as { group?: string } | null)?.group;
      let patch: Record<string, unknown>;
      if (g === "GE") {
        patch = { correctValue: key.answers[0], canonical: key.answers[0], modelAnswers: key.answers, rubric: "GE-1.0", maxScore: 2, status: "APPROVED" };
      } else if (g === "RA" || g === "ZR") {
        patch = { correctValue: String(key.answers[0]), points: 1, status: "APPROVED" };
      } else {
        const letter = String(key.answers[0]).toUpperCase();
        patch = { correctValue: letter, points: 1, status: "APPROVED" };
      }
      const newSR = { ...((q.scoringReference as object | null) ?? {}), ...patch };
      await prisma.question.update({ where: { id: q.id }, data: { scoringReference: newSR as unknown as never } });
      if (!g || (!["RA", "ZR", "GE"].includes(g) && q.options.length > 0)) {
        const letter = String(key.answers[0]).toUpperCase();
        for (const o of q.options) {
          const isCorrect = o.value.toUpperCase() === letter;
          if (o.isCorrect !== isCorrect) await prisma.questionOption.update({ where: { id: o.id }, data: { isCorrect } });
        }
      }
      result.keyed++;
      totalKeyed++;
    }
    report[v.version] = result;
  }

  for (const [ver, r] of Object.entries(report)) console.log(`[${ver}] keyed=${r.keyed} unmatched=${r.unmatched}${r.unmatchedDetails.length ? " " + r.unmatchedDetails.join("; ") : ""}`);
  console.log("TOTAL rows keyed:", totalKeyed);
}

main().finally(() => prisma.$disconnect()).catch((e) => { console.error(e); process.exit(1); });