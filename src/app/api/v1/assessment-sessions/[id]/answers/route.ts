import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-guard";

export const POST = requireAuth()(async (req, session, params) => {
  const id = params?.id;
  if (!id) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const { questionId, response } = await req.json();
  if (!questionId) return NextResponse.json({ error: "questionId wajib" }, { status: 400 });

  const sess = await prisma.assessmentSession.findFirst({
    where: { id, userId: session.id },
    include: { assessmentVersion: { select: { _count: { select: { questions: true } } } } },
  });
  if (!sess) return NextResponse.json({ error: "Session tidak ditemukan" }, { status: 404 });
  if (sess.status !== "IN_PROGRESS") return NextResponse.json({ error: "Session tidak dalam progress" }, { status: 400 });
  if (sess.expiresAt && sess.expiresAt < new Date()) return NextResponse.json({ error: "Session expired" }, { status: 400 });

  const question = await prisma.question.findFirst({ where: { id: questionId, versionId: sess.assessmentVersionId } });
  if (!question) {
    if (process.env.NODE_ENV !== "production") console.warn(`[answers] Question ${questionId} not in version ${sess.assessmentVersionId} for session ${id}`);
    return NextResponse.json({ error: "Question tidak valid untuk sesi ini" }, { status: 400 });
  }

  // Section timeLimitSeconds server enforce — pakai upsert cepat, hanya cek jika ada
  const section = await prisma.assessmentSection.findUnique({ where: { id: question.sectionId } });
  if (section?.timeLimitSeconds) {
    const secProg = await prisma.assessmentSessionSectionProgress.upsert({
      where: { sessionId_sectionId: { sessionId: id, sectionId: section.id } },
      update: {},
      create: { sessionId: id, sectionId: section.id, expiresAt: new Date(Date.now() + section.timeLimitSeconds * 1000) },
    });
    if (secProg.expiresAt && secProg.expiresAt < new Date()) {
      if (process.env.NODE_ENV !== "production") console.warn(`[answers] Section ${section.id} expired for session ${id}`);
      return NextResponse.json({ error: "Section time limit habis" }, { status: 400 });
    }
  }

  const answer = await prisma.answer.upsert({
    where: { sessionId_questionId: { sessionId: id, questionId } },
    update: { response, answeredAt: new Date() },
    create: { sessionId: id, questionId, response, answeredAt: new Date() },
  });

  const meta = question.metadata as { scoringMode?: string } | null;
  const scoringRef = question.scoringReference as { rubric?: string; rubricMap?: Record<string, number> } | null;
  if (question.responseType === "TEXT" && (meta?.scoringMode === "ge_semantic" || scoringRef?.rubric)) {
    // Auto-resolve via rubricMap bila jawaban cocok — agar tidak perlu review manusia
    let autoScore: number | null = null;
    if (scoringRef?.rubricMap) {
      const rawVal = typeof response === "string" ? response : (response as { value?: string })?.value;
      const norm = String(rawVal ?? "").trim().toLowerCase();
      const mapped = Object.entries(scoringRef.rubricMap).find(([k]) => k.toLowerCase().trim() === norm)?.[1];
      if (mapped != null && [0, 1, 2].includes(mapped)) autoScore = mapped;
    }
    try {
      await prisma.humanReviewTask.upsert({
        where: { answerId: answer.id },
        update: autoScore != null ? { status: "RESOLVED", score: autoScore } : { status: "PENDING" },
        create: { sessionId: id, questionId, answerId: answer.id, rubric: scoringRef?.rubric ?? null, status: autoScore != null ? "RESOLVED" : "PENDING", score: autoScore ?? undefined },
      });
    } catch (e) {
      if (process.env.NODE_ENV !== "production") console.error("[answers] humanReviewTask upsert failed", e instanceof Error ? e.message : String(e));
    }
  }

  // Audit & heartbeat async — jangan block response
  prisma.auditLog.create({
    data: {
      userId: session.id,
      action: "ANSWER_UPSERTED",
      module: "ASSESSMENT_SESSION",
      newData: JSON.stringify({ sessionId: id, questionId }),
      tenantId: session.tenantId,
    },
  }).catch(() => {});
  prisma.assessmentSession.update({ where: { id }, data: { lastHeartbeatAt: new Date() } }).catch(() => {});

  // Progress dari DB setelah upsert (deterministik, tanpa race autosave).
  // totalQ asli dari versi asesmen (EPPS 225, IST 216, trial 55) — fallback 225 bila tidak terbaca.
  const totalQ = sess.assessmentVersion?._count?.questions ?? 225;
  const answered = await prisma.answer.count({ where: { sessionId: id } });
  const progress = totalQ > 0 ? Math.min(100, Math.max(0, Math.round((answered / totalQ) * 100))) : 0;
  if (progress !== (sess.progress ?? 0)) {
    await prisma.assessmentSession.update({ where: { id }, data: { progress } });
  }
  return NextResponse.json({ answer, progress });
});
