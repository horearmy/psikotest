import { prisma } from "@/lib/prisma";
export async function scoreEPP(sessionId: string) {
  const s = await prisma.assessmentSession.findUnique({ where: { id: sessionId }, include: { answers: { include: { question: true } }, assessmentVersion: { include: { dimensions: true } } } });
  if (!s) throw new Error("Session not found");
  const dims = new Map<string, number>();
  for (const d of s.assessmentVersion.dimensions) dims.set(d.code, 0);
  for (const a of s.answers) {
    const q = a.question;
    const meta = q.metadata as { dimension?: string; reverse?: boolean } | null;
    const dim = meta?.dimension ?? "TOTAL";
    const val = typeof a.response === "number" ? a.response : Number((a.response as { value?: unknown })?.value ?? a.response);
    const score = meta?.reverse ? 6 - val : val;
    dims.set(dim, (dims.get(dim) ?? 0) + (isNaN(score) ? 0 : score));
  }
  return { dimensionScores: Object.fromEntries(dims) };
}
