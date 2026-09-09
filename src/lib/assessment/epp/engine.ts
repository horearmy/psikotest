import { prisma } from "@/lib/prisma";

type EPPAnswer = { response: unknown; metadata?: { dimension?: string; reverse?: boolean } | null };
type EPPDimension = { code: string };

export function computeEPP(answers: EPPAnswer[], dimensions: EPPDimension[]) {
  const dims = new Map<string, number>();
  for (const d of dimensions) dims.set(d.code, 0);
  for (const a of answers) {
    const meta = a.metadata as { dimension?: string; reverse?: boolean } | null;
    const dim = meta?.dimension ?? "TOTAL";
    const val = typeof a.response === "number" ? a.response : Number((a.response as { value?: unknown })?.value ?? a.response);
    const score = meta?.reverse ? 6 - val : val;
    dims.set(dim, (dims.get(dim) ?? 0) + (isNaN(score) ? 0 : score));
  }
  return { dimensionScores: Object.fromEntries(dims) };
}

export async function scoreEPP(sessionId: string) {
  const s = await prisma.assessmentSession.findUnique({ where: { id: sessionId }, include: { answers: { include: { question: true } }, assessmentVersion: { include: { dimensions: true } } } });
  if (!s) throw new Error("Session not found");
  return computeEPP(
    s.answers.map((a) => ({ response: a.response, metadata: a.question.metadata as { dimension?: string; reverse?: boolean } | null })),
    s.assessmentVersion.dimensions
  );
}
