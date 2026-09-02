import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-guard";

export const GET = requireAuth("SUPER_ADMIN")(async (_req, _session, params) => {
  const id = params?.id;
  if (!id) return NextResponse.json({ error: "id wajib" }, { status: 400 });

  const tenant = await prisma.tenant.findUnique({ where: { id } });
  if (!tenant) return NextResponse.json({ error: "Tenant tidak ditemukan" }, { status: 404 });

  const [results, sessions, assessments] = await Promise.all([
    prisma.result.findMany({
      where: { session: { tenantId: id } },
      include: { session: { include: { user: true } }, assessmentVersion: { include: { assessment: true } }, dimensions: { include: { dimension: true } } },
      orderBy: { generatedAt: "desc" },
      take: 50,
    }),
    prisma.assessmentSession.findMany({ where: { tenantId: id }, orderBy: { startedAt: "desc" }, take: 50, include: { user: true, assessmentVersion: { include: { assessment: true } } } }),
    prisma.assessment.findMany({ where: { tenantId: id }, include: { _count: { select: { versions: true } } } }),
  ]);

  const avgScore = results.length ? (results.reduce((a, r) => a + (r.rawScore ?? 0), 0) / results.length).toFixed(1) : "-";

  return NextResponse.json({ tenant, results, sessions, assessments, stats: { totalResults: results.length, totalSessions: sessions.length, avgScore } });
});
