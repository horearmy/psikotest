import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-guard";

export const POST = requireAuth()(async (req, session, params) => {
  const id = params?.id;
  if (!id) return NextResponse.json({ error: "id wajib" }, { status: 400 });
  const sess = await prisma.assessmentSession.findFirst({ where: { id, userId: session.id } });
  if (!sess) return NextResponse.json({ error: "Session tidak ditemukan" }, { status: 404 });
  if (sess.status !== "IN_PROGRESS") return NextResponse.json({ error: "Session tidak dalam progress" }, { status: 400 });
  if (sess.expiresAt && sess.expiresAt < new Date()) {
    await prisma.assessmentSession.update({ where: { id }, data: { status: "EXPIRED" } });
    return NextResponse.json({ error: "Session expired" }, { status: 410 });
  }
  const updated = await prisma.assessmentSession.update({ where: { id }, data: { lastHeartbeatAt: new Date() } });
  return NextResponse.json({ lastHeartbeatAt: updated.lastHeartbeatAt });
});
