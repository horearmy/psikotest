import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { prisma } from "@/lib/prisma";

describe("assessment session autosave", () => {
  let sessionId: string;
  let q1: string;
  let q2: string;

  beforeAll(async () => {
    const assessment = await prisma.assessment.findFirst({ where: { slug: "cfit-sample" } });
    if (!assessment?.currentVersionId) throw new Error("seed missing");
    const user = await prisma.user.findFirst({ where: { username: "admin" } });
    if (!user) throw new Error("admin missing");
    const sess = await prisma.assessmentSession.create({
      data: { userId: user.id, assessmentVersionId: assessment.currentVersionId, tenantId: user.tenantId, status: "IN_PROGRESS", progress: 0 },
    });
    sessionId = sess.id;
    const qs = await prisma.question.findMany({ where: { versionId: assessment.currentVersionId }, orderBy: { sequence: "asc" }, take: 2 });
    q1 = qs[0].id;
    q2 = qs[1].id;
  });

  afterAll(async () => {
    if (sessionId) {
      await prisma.answer.deleteMany({ where: { sessionId } });
      await prisma.assessmentSession.delete({ where: { id: sessionId } });
    }
  });

  it("upsert answer tidak hilang dan update tidak duplikat", async () => {
    await prisma.answer.upsert({ where: { sessionId_questionId: { sessionId, questionId: q1 } }, update: { response: "A" }, create: { sessionId, questionId: q1, response: "A" } });
    await prisma.answer.upsert({ where: { sessionId_questionId: { sessionId, questionId: q1 } }, update: { response: "B" }, create: { sessionId, questionId: q1, response: "B" } });
    const ans = await prisma.answer.findUnique({ where: { sessionId_questionId: { sessionId, questionId: q1 } } });
    expect(ans?.response).toBe("B");
    const count = await prisma.answer.count({ where: { sessionId } });
    expect(count).toBe(1);
  });

  it("progress terhitung benar", async () => {
    await prisma.answer.upsert({ where: { sessionId_questionId: { sessionId, questionId: q2 } }, update: { response: "A" }, create: { sessionId, questionId: q2, response: "A" } });
    const session = await prisma.assessmentSession.findUnique({ where: { id: sessionId } });
    if (!session) throw new Error("session not found");
    const totalQ = await prisma.question.count({ where: { versionId: session.assessmentVersionId } });
    const answered = await prisma.answer.count({ where: { sessionId } });
    const progress = Math.round((answered / totalQ) * 100);
    expect(progress).toBe(Math.round((2 / totalQ) * 100));
  });
});
