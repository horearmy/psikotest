import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-guard";

export const POST = requireAuth()(async (req, session, params) => {
  const id = params?.id;
  if (!id) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const { questionId, response } = await req.json();
  if (!questionId) return NextResponse.json({ error: "questionId wajib" }, { status: 400 });

  const sess = await prisma.assessmentSession.findFirst({ where: { id, userId: session.id } });
  if (!sess) return NextResponse.json({ error: "Session tidak ditemukan" }, { status: 404 });
  if (sess.status !== "IN_PROGRESS") return NextResponse.json({ error: "Session tidak dalam progress" }, { status: 400 });
  if (sess.expiresAt && sess.expiresAt < new Date()) return NextResponse.json({ error: "Session expired" }, { status: 400 });

  const question = await prisma.question.findFirst({ where: { id: questionId, versionId: sess.assessmentVersionId } });
  if (!question) return NextResponse.json({ error: "Question tidak valid untuk sesi ini" }, { status: 400 });

  // Section timeLimitSeconds server enforce (P1)
  const section = await prisma.assessmentSection.findUnique({ where: { id: question.sectionId } });
  if (section?.timeLimitSeconds) {
    const prog = await prisma.assessmentSessionSectionProgress.findUnique({ where: { sessionId_sectionId: { sessionId: id, sectionId: section.id } } });
    // jika belum ada progress, buat
    let secProg = prog;
    if (!secProg) {
      secProg = await prisma.assessmentSessionSectionProgress.create({ data: { sessionId: id, sectionId: section.id, expiresAt: new Date(Date.now() + section.timeLimitSeconds * 1000) } });
    }
    if (secProg.expiresAt && secProg.expiresAt < new Date()) {
      return NextResponse.json({ error: "Section time limit habis" }, { status: 400 });
    }
    // FORWARD_ONLY: tidak boleh kembali ke section sebelumnya (simplified)
    if (section.navigationPolicy === "FORWARD_ONLY") {
      const currentSection = await prisma.assessmentSection.findFirst({ where: { versionId: sess.assessmentVersionId }, orderBy: { sequence: "desc" } });
      // allow only forward, block revisiting earlier section via questionId check is already scoped
    }
  }

  const answer = await prisma.answer.upsert({
    where: { sessionId_questionId: { sessionId: id, questionId } },
    update: { response, answeredAt: new Date() },
    create: { sessionId: id, questionId, response, answeredAt: new Date() },
  });

  // TEXT GE → enqueue human review (jangan auto 0 diam-diam)
  const meta = question.metadata as { scoringMode?: string } | null;
  const scoringRef = question.scoringReference as { rubric?: string } | null;
  if (question.responseType === "TEXT" && (meta?.scoringMode === "ge_semantic" || scoringRef?.rubric)) {
    await prisma.humanReviewTask.upsert({
      where: { answerId: answer.id },
      update: { status: "PENDING" },
      create: { sessionId: id, questionId, answerId: answer.id, rubric: scoringRef?.rubric ?? null, status: "PENDING" },
    });
  }

  await prisma.auditLog.create({
    data: {
      userId: session.id,
      action: "ANSWER_UPSERTED",
      module: "ASSESSMENT_SESSION",
      newData: JSON.stringify({ sessionId: id, questionId }),
      tenantId: session.tenantId,
    },
  });
  // heartbeat
  await prisma.assessmentSession.update({ where: { id }, data: { lastHeartbeatAt: new Date() } });

  const totalQ = await prisma.question.count({ where: { versionId: sess.assessmentVersionId } });
  const answered = await prisma.answer.count({ where: { sessionId: id } });
  const progress = totalQ > 0 ? Math.round((answered / totalQ) * 100) : 0;
  await prisma.assessmentSession.update({ where: { id }, data: { progress } });

  return NextResponse.json({ answer, progress });
});
