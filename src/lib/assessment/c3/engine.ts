import { prisma } from "@/lib/prisma";
export async function scoreC3(sessionId: string) {
  const s = await prisma.assessmentSession.findUnique({ where: { id: sessionId }, include: { answers: { include: { question: { include: { options: true } } } }, assessmentVersion: { include: { normTables: true } } } });
  if (!s) throw new Error("Session not found");
  let raw = 0;
  for (const a of s.answers) {
    const opt = a.question.options.find((o) => o.value === (a.response as string));
    if (opt?.isCorrect) raw += opt.scoreValue ?? 1;
  }
  return { rawScore: raw };
}
