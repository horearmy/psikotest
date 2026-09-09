import { prisma } from "@/lib/prisma";

type C3Answer = { response: unknown; options: Array<{ value: string; isCorrect?: boolean; scoreValue?: number | null }> };

export function computeC3(answers: C3Answer[]) {
  let raw = 0;
  for (const a of answers) {
    const opt = a.options.find((o) => o.value === (a.response as string));
    if (opt?.isCorrect) raw += opt.scoreValue ?? 1;
  }
  return { rawScore: raw };
}

export async function scoreC3(sessionId: string) {
  const s = await prisma.assessmentSession.findUnique({ where: { id: sessionId }, include: { answers: { include: { question: { include: { options: true } } } }, assessmentVersion: { include: { normTables: true } } } });
  if (!s) throw new Error("Session not found");
  return computeC3(s.answers.map((a) => ({ response: a.response, options: a.question.options })));
}
