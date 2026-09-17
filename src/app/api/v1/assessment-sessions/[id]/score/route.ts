import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { requireAuth, logAudit } from "@/lib/api-guard";
import { scoreAssessment } from "@/lib/assessment/factory";
import { prisma } from "@/lib/prisma";

export const POST = requireAuth()(async (req, session, params) => {
  const id = params?.id;
  if (!id) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const sess = await prisma.assessmentSession.findFirst({ where: { id, userId: session.id } });
  if (!sess) return NextResponse.json({ error: "Session tidak ditemukan" }, { status: 404 });
  if (sess.expiresAt && sess.expiresAt < new Date()) {
    await prisma.assessmentSession.update({ where: { id }, data: { status: "EXPIRED" } });
    return NextResponse.json({ error: "Session expired" }, { status: 410 });
  }
  if (sess.status === "SCORED") {
    const existing = await prisma.result.findUnique({ where: { sessionId: id }, include: { dimensions: { include: { dimension: true } } } });
    return NextResponse.json({ result: existing });
  }
  const result = await scoreAssessment(id);
  // Notifikasi hasil — sekali per sesi (dedupe by sessionId), menggantikan notifikasi saat sesi dibuat
  try {
    const { createResultReadyNotification } = await import("@/lib/notifications");
    const ver = await prisma.assessmentVersion.findUnique({ where: { id: sess.assessmentVersionId }, select: { assessment: { select: { name: true } } } });
    const pendingReview = await prisma.humanReviewTask.count({ where: { sessionId: id, status: "PENDING" } });
    await createResultReadyNotification(session.id, session.tenantId, id, result.id, ver?.assessment?.name ?? "Asesmen", pendingReview > 0);
  } catch {}
  // Cek apakah masih ada pending review setelah scoring (GE 16 soal)
  const pendingReview = await prisma.humanReviewTask.count({ where: { sessionId: id, status: "PENDING" } });
  if (pendingReview > 0) {
    const fullPending = await prisma.result.findUnique({ where: { id: result.id }, include: { dimensions: { include: { dimension: true } } } });
    return NextResponse.json({ result: fullPending, requiresReview: true, pending: pendingReview, message: "Menunggu review manusia untuk GE — skor sementara, GE 0 sementara" }, { status: 202 });
  }
  await logAudit(session, "RESULT_GENERATED", "RESULT", { newData: { resultId: result.id, sessionId: id } }, req as NextRequest);
  const full = await prisma.result.findUnique({ where: { id: result.id }, include: { dimensions: { include: { dimension: true } } } });
  return NextResponse.json({ result: full });
});
