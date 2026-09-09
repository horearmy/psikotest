import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-guard";

export const GET = requireAuth()(async (_req, session) => {
  if (!session.tenantId) return NextResponse.json({ error: "No tenant" }, { status: 400 });
  const tenant = await prisma.tenant.findUnique({ where: { id: session.tenantId } });
  const limits = (tenant?.limits as unknown as { maxUsers?: number; maxSessions?: number; retentionDays?: number } | null) ?? { maxUsers: 3, maxSessions: 20, retentionDays: 30 };
  const [userCount, sessionCount, resultCount] = await Promise.all([
    prisma.user.count({ where: { tenantId: session.tenantId } }),
    prisma.assessmentSession.count({ where: { tenantId: session.tenantId } }),
    prisma.result.count({ where: { session: { tenantId: session.tenantId } } }),
  ]);
  return NextResponse.json({ plan: tenant?.plan ?? "FREE", limits, usage: { users: userCount, sessions: sessionCount, results: resultCount } });
});
