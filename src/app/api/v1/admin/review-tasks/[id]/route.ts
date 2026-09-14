import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

export const POST = requireAuth("ADMIN", "SUPER_ADMIN")(async (req, session, params) => {
  const id = params?.id;
  if (!id) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const { score, status = "RESOLVED", notes } = await req.json();
  if (typeof score !== "number" || Number.isNaN(score) || score < 0) {
    return NextResponse.json({ error: "score harus numerik >= 0" }, { status: 400 });
  }

  const task = await prisma.humanReviewTask.findUnique({
    where: { id },
    include: { session: { select: { id: true, tenantId: true } }, question: { select: { scoringReference: true } } },
  });
  if (!task) return NextResponse.json({ error: "Task tidak ditemukan" }, { status: 404 });

  if (session.role !== "SUPER_ADMIN" && task.session.tenantId !== session.tenantId) {
    return NextResponse.json({ error: "Task bukan milik tenant Anda" }, { status: 403 });
  }
  if (task.status !== "PENDING") {
    return NextResponse.json({ error: "Task sudah pernah di-review" }, { status: 409 });
  }

  const ref = (task.question.scoringReference as { maxScore?: number } | null) ?? null;
  const maxScore = typeof ref?.maxScore === "number" && ref.maxScore > 0 ? ref.maxScore : 2;
  if (score > maxScore) return NextResponse.json({ error: `Skor maksimal ${maxScore}` }, { status: 400 });

  await prisma.$transaction(async (tx) => {
    await tx.humanReviewTask.update({
      where: { id },
      data: {
        status,
        reviewerId: session.id,
        reviewedAt: new Date(),
        score,
        ...(notes && notes.trim() ? { rubric: notes.trim() } : {}),
      },
    });
    await tx.answer.update({ where: { id: task.answerId }, data: { score } });
  });

  // Re-score sesi agar skor review masuk ke result (factory menangani IST/EPPS/legacy)
  const { scoreAssessment } = await import("@/lib/assessment/factory");
  const result = await scoreAssessment(task.session.id);

  const pendingReview = await prisma.humanReviewTask.count({ where: { sessionId: task.session.id, status: "PENDING" } });
  await logAudit(session, "REVIEW_TASK_RESOLVED", "HUMAN_REVIEW_TASK", { newData: { taskId: id, sessionId: task.session.id, score, notes: notes?.trim() ?? null } }, req as NextRequest);

  return NextResponse.json({
    ok: true,
    pendingReview,
    result: { id: result.id, rawScore: result.rawScore, standardScore: result.standardScore, percentile: result.percentile, classification: result.classification },
  });
});