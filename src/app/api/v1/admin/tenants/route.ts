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
  const [usersByRoleMap, sessionsByStatusMap, resultsCounts] = await Promise.all([
    prisma.user.groupBy({ by: ["role", "tenantId"], where: { tenantId: { in: tenantIds } }, _count: { id: true } }),
    prisma.assessmentSession.groupBy({ by: ["status", "tenantId"], where: { tenantId: { in: tenantIds } }, _count: { id: true } }),
    Promise.all(tenantIds.map(async (tenantId) => ({ tenantId, count: await prisma.result.count({ where: { session: { tenantId } } }) }))),
  ]);

  const enriched = tenants.map((t) => {
    const usersByRole = usersByRoleMap.filter((g) => g.tenantId === t.id);
    const sessionsByStatus = sessionsByStatusMap.filter((g) => g.tenantId === t.id);
    const results = resultsCounts.find((r) => r.tenantId === t.id)?.count ?? 0;
    const completed = sessionsByStatus.find((s) => s.status === "SCORED")?._count.id ?? 0;
    const totalSessions = sessionsByStatus.reduce((a, b) => a + b._count.id, 0);
    return { ...t, metrics: { usersByRole, sessionsByStatus, results, completionRate: totalSessions ? Math.round((completed / totalSessions) * 100) : 0 } };
  });

  return NextResponse.json(enriched);
});
