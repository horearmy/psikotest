import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-guard";

export const GET = requireAuth("ADMIN", "MANAGER", "SUPER_ADMIN")(async (req, session) => {
  const url = new URL(req.url);
  const status = url.searchParams.get("status") || "PENDING";
  const sessionId = url.searchParams.get("sessionId") || undefined;
  if (sessionId) {
    // sessionId harus milik tenant sendiri kecuali SUPER_ADMIN
    if (session.role !== "SUPER_ADMIN") {
      const sess = await prisma.assessmentSession.findUnique({ where: { id: sessionId }, select: { tenantId: true } });
      if (!sess || sess.tenantId !== session.tenantId) return NextResponse.json({ error: "Sesi tidak ditemukan" }, { status: 404 });
    }
  }

  const tasks = await prisma.humanReviewTask.findMany({
    where: {
      status,
      ...(sessionId ? { sessionId } : {}),
      ...(session.role !== "SUPER_ADMIN" ? { session: { tenantId: session.tenantId } } : {}),
    },
    orderBy: { createdAt: "asc" },
    take: 100,
    include: {
      session: {
        select: {
          id: true,
          assessmentVersion: {
            select: { id: true, version: true, assessment: { select: { id: true, name: true, code: true } } },
          },
        },
      },
      question: { select: { id: true, sequence: true, prompt: true, responseType: true, scoringReference: true, variant: true } },
      answer: { select: { id: true, response: true, score: true, answeredAt: true } },
      reviewer: { select: { id: true, name: true, username: true } },
    },
  });

  return NextResponse.json({ data: tasks });
});