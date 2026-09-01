import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-guard";

export const POST = requireAuth()(async (req, session, params) => {
  const id = params?.id;
  if (!id) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const { questionId, response } = await req.json();
  if (!questionId) return NextResponse.json({ error: "questionId wajib" }, { status: 400 });

  const sess = await prisma.assessmentSession.findUnique({ where: { id } });
  if (!sess || sess.userId !== session.id) return NextResponse.json({ error: "Session tidak ditemukan" }, { status: 404 });
  if (sess.status !== "IN_PROGRESS") return NextResponse.json({ error: "Session tidak dalam progress" }, { status: 400 });
  if (sess.expiresAt && sess.expiresAt < new Date()) return NextResponse.json({ error: "Session expired" }, { status: 400 });

  const answer = await prisma.answer.upsert({
    where: { sessionId_questionId: { sessionId: id, questionId } },
    update: { response, answeredAt: new Date() },
    create: { sessionId: id, questionId, response, answeredAt: new Date() },
  });

  const totalQ = await prisma.question.count({ where: { versionId: sess.assessmentVersionId } });
  const answered = await prisma.answer.count({ where: { sessionId: id } });
  const progress = totalQ > 0 ? Math.round((answered / totalQ) * 100) : 0;
  await prisma.assessmentSession.update({ where: { id }, data: { progress } });

  return NextResponse.json({ answer, progress });
});
