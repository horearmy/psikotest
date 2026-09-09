import { prisma } from "@/lib/prisma";
import { scoreSession as scoreGeneric } from "@/features/scoring/engine";

export async function scoreAssessment(sessionId: string) {
  const session = await prisma.assessmentSession.findUnique({ where: { id: sessionId }, include: { assessmentVersion: { include: { assessment: true } } } });
  if (!session) throw new Error("Session not found");
  const code = session.assessmentVersion.assessment.code;
  if (code === "IST" || code === "IST_AMTHAUER") {
    const { scoreIST } = await import("./ist/engine");
    await scoreIST(sessionId);
    return scoreGeneric({ sessionId });
  }
  if (code === "EPPS") {
    const { scoreEPPS } = await import("./epps/engine");
    const eppsRes = await scoreEPPS(sessionId);
    // Simpan via generic + tambah metadata EPPS lengkap (r/c/profile)
    const generic = await scoreGeneric({ sessionId });
    await prisma.result.update({
      where: { id: generic.id },
      data: {
        metadata: {
          ...(generic.metadata as object ?? {}),
          epps: { consistency: eppsRes.consistency, validity: eppsRes.validity, total: eppsRes.total, needsReview: eppsRes.needsReview, r: eppsRes.r, c: eppsRes.c, profile: eppsRes.profile, consistencyDetails: eppsRes.consistencyDetails },
        },
      },
    });
    // Update ResultDimension rawScores sudah via generic, tapi pastikan 15 ada
    return generic;
  }
  // Pauli via /api/pauli/analyze sudah pakai pauli/engine.ts
  return scoreGeneric({ sessionId });
}
