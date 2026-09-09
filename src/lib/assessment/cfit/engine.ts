import { prisma } from "@/lib/prisma";

type CFITAnswer = { response: unknown; options: Array<{ value: string; isCorrect?: boolean; scoreValue?: number | null }> };
type Norm = { rawScore: number; standardScore?: number | null; percentile?: number | null };
export type ComputeCFITInput = { answers: CFITAnswer[]; normTables: Norm[] };

export function computeCFIT(input: ComputeCFITInput) {
  let raw = 0;
  for (const ans of input.answers) {
    const opt = ans.options.find((o) => o.value === (ans.response as string));
    if (opt?.isCorrect) raw += opt.scoreValue ?? 1;
  }
  const sorted = [...input.normTables].sort((a, b) => a.rawScore - b.rawScore);
  const norm = sorted.filter((n) => n.rawScore <= raw).pop() ?? sorted[0];
  return { rawScore: raw, standardScore: norm?.standardScore, percentile: norm?.percentile };
}

export async function scoreCFIT(sessionId: string) {
  const session = await prisma.assessmentSession.findUnique({
    where: { id: sessionId },
    include: { assessmentVersion: { include: { scoringRules: true, normTables: true, dimensions: true } }, answers: { include: { question: { include: { options: true } } } } },
  });
  if (!session) throw new Error("Session not found");
  return computeCFIT({
    answers: session.answers.map((a) => ({ response: a.response, options: a.question.options })),
    normTables: session.assessmentVersion.normTables,
  });
}
