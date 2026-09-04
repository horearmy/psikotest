import { prisma } from "@/lib/prisma";

export async function scoreCFIT(sessionId: string) {
  const session = await prisma.assessmentSession.findUnique({
    where: { id: sessionId },
    include: { assessmentVersion: { include: { scoringRules: true, normTables: true, dimensions: true } }, answers: { include: { question: { include: { options: true } } } } },
  });
  if (!session) throw new Error("Session not found");
  const version = session.assessmentVersion;
  let raw = 0;
  for (const ans of session.answers) {
    const opt = ans.question.options.find((o) => o.value === (ans.response as string));
    if (opt?.isCorrect) raw += opt.scoreValue ?? 1;
  }
  // Norm lookup: raw -> standardScore/percentile (deterministik)
  const sorted = [...version.normTables].sort((a, b) => a.rawScore - b.rawScore);
  const norm = sorted.filter((n) => n.rawScore <= raw).pop() ?? sorted[0];
  return { rawScore: raw, standardScore: norm?.standardScore, percentile: norm?.percentile };
}
