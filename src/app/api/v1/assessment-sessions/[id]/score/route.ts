import { NextRequest, NextResponse } from "next/server";
import { requireAuth, logAudit } from "@/lib/api-guard";
import { scoreSession } from "@/features/scoring/engine";
import { prisma } from "@/lib/prisma";

export const POST = requireAuth()(async (req, session, params) => {
  const id = params?.id;
  if (!id) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const sess = await prisma.assessmentSession.findUnique({ where: { id } });
  if (!sess || sess.userId !== session.id) return NextResponse.json({ error: "Session tidak ditemukan" }, { status: 404 });
  if (sess.status === "SCORED") {
    const existing = await prisma.result.findUnique({ where: { sessionId: id }, include: { dimensions: { include: { dimension: true } } } });
    return NextResponse.json({ result: existing });
  }

  const result = await scoreSession({ sessionId: id });
  await logAudit(session, "RESULT_GENERATED", "RESULT", { newData: { resultId: result.id, sessionId: id } }, req as NextRequest);
  const full = await prisma.result.findUnique({ where: { id: result.id }, include: { dimensions: { include: { dimension: true } } } });
  return NextResponse.json({ result: full });
});
