import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-guard";

export const GET = requireAuth("SUPER_ADMIN")(async () => {
  const tenants = await prisma.tenant.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { users: true, assessments: true, sessions: true, auditLogs: true } },
    },
  });

  const tenantIds = tenants.map((t) => t.id);
const [usersByRoleMap, sessionsByStatusMap, resultsMap] = await Promise.all([
    prisma.user.groupBy({ by: ["role", "tenantId"], where: { tenantId: { in: tenantIds } }, _count: { id: true } as unknown as Record<string, unknown> }),
    prisma.assessmentSession.groupBy({ by: ["status", "tenantId"], where: { tenantId: { in: tenantIds } }, _count: { id: true } as unknown as Record<string, unknown> }),
    // @ts-expect-error Prisma groupBy _count type issue
    prisma.result.groupBy({ by: ["tenantId"], where: { session: { tenantId: { in: tenantIds } } }, _count: { id: true } }),
  ]);

  const enriched = tenants.map((t) => {
    const usersByRole = usersByRoleMap.filter((g) => (g as Record<string, unknown>).tenantId === t.id) as unknown as { tenantId: string; _count: { id: number } }[];
    const sessionsByStatus = sessionsByStatusMap.filter((g) => (g as Record<string, unknown>).tenantId === t.id) as unknown as { tenantId: string; status: string; _count: { id: number } }[];
    const results = (resultsMap.find((r) => (r as Record<string, unknown>).tenantId === t.id) as unknown as { _count: { id: number } })?. _count.id ?? 0;
    const completed = (sessionsByStatus.find((s) => (s as Record<string, unknown>).tenantId === t.id && (s as Record<string, unknown>).status === "SCORED") as unknown as { _count: { id: number } })?. _count.id ?? 0;
    const totalSessions = sessionsByStatus.reduce((a: number, b: { _count: { id: number } }) => a + b._count.id, 0);
    return { ...t, metrics: { usersByRole, sessionsByStatus, results, completionRate: totalSessions ? Math.round((completed / totalSessions) * 100) : 0 } };
  });

  return NextResponse.json(enriched);
});
