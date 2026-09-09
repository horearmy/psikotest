import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, logAudit } from "@/lib/api-guard";

export const POST = requireAuth()(async (req, session, params) => {
  const id = params?.id;
  if (!id) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const sess = await prisma.assessmentSession.findUnique({ where: { id } });
  if (!sess || sess.userId !== session.id) return NextResponse.json({ error: "Session tidak ditemukan" }, { status: 404 });
  if (sess.status !== "IN_PROGRESS") return NextResponse.json({ error: `Session sudah ${sess.status}` }, { status: 400 });
  await prisma.assessmentSession.update({ where: { id }, data: { status: "ABANDONED", expiresAt: new Date() } });
  await logAudit(session, "SESSION_ABANDONED", "ASSESSMENT_SESSION", { newData: { sessionId: id } }, req as NextRequest);
  return NextResponse.json({ success: true, status: "ABANDONED" });
});
