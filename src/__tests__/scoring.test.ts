import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { prisma } from "@/lib/prisma";
import { scoreSession } from "@/features/scoring/engine";

describe("scoring deterministik", () => {
  let sessionId: string;

  beforeAll(async () => {
    const assessment = await prisma.assessment.findFirst({ where: { slug: "cfit-sample" } });
    if (!assessment?.currentVersionId) throw new Error("seed missing");
    const user = await prisma.user.findFirst({ where: { username: "admin" } });
    if (!user) throw new Error("admin missing");
    const session = await prisma.assessmentSession.create({
      data: { userId: user.id, assessmentVersionId: assessment.currentVersionId, tenantId: user.tenantId, status: "IN_PROGRESS" },
    });
    sessionId = session.id;
    const questions = await prisma.question.findMany({ where: { versionId: assessment.currentVersionId }, orderBy: { sequence: "asc" } });
    // jawab 3 benar, 2 salah (A benar)
    for (let i = 0; i < questions.length; i++) {
      const val = i < 3 ? "A" : "B";
      await prisma.answer.create({ data: { sessionId, questionId: questions[i].id, response: val } });
    }
  });

  afterAll(async () => {
    if (sessionId) {
      await prisma.resultDimension.deleteMany({ where: { result: { sessionId } } });
      await prisma.report.deleteMany({ where: { result: { sessionId } } });
      await prisma.result.deleteMany({ where: { sessionId } });
      await prisma.answer.deleteMany({ where: { sessionId } });
      await prisma.assessmentSession.delete({ where: { id: sessionId } });
    }
  });

  it("menghasilkan rawScore 3 dan klasifikasi sesuai rule", async () => {
    const result = await scoreSession({ sessionId });
    expect(result.rawScore).toBe(3);
    expect(result.classification).toBe("Average-High");
  });

  it("deterministik - skor ulang sama", async () => {
    const r1 = await prisma.result.findUnique({ where: { sessionId } });
    await scoreSession({ sessionId });
    const r2 = await prisma.result.findUnique({ where: { sessionId } });
    expect(r1?.rawScore).toBe(r2?.rawScore);
  });
});
