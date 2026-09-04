import { prisma } from "@/lib/prisma";
import { scoreSession as scoreGeneric } from "@/features/scoring/engine";

export async function scoreAssessment(sessionId: string) {
  const session = await prisma.assessmentSession.findUnique({ where: { id: sessionId }, include: { assessmentVersion: { include: { assessment: true } } } });
  if (!session) throw new Error("Session not found");
  const code = session.assessmentVersion.assessment.code;
  if (code === "IST" || code === "IST_AMTHAUER") {
    const { scoreIST } = await import("./ist/engine");
    const res = await scoreIST(sessionId);
    // IST via generic Result untuk sekarang (RW), SW butuh norma → flag
    return scoreGeneric({ sessionId });
  }
  // Pauli via /api/pauli/analyze sudah pakai pauli/engine.ts
  return scoreGeneric({ sessionId });
}
