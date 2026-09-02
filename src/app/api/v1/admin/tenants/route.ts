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

  const enriched = await Promise.all(
    tenants.map(async (t) => {
      const [usersByRole, sessionsByStatus, revenue] = await Promise.all([
        prisma.user.groupBy({ by: ["role"], where: { tenantId: t.id }, _count: { id: true } }),
        prisma.assessmentSession.groupBy({ by: ["status"], where: { tenantId: t.id }, _count: { id: true } }),
        prisma.result.count({ where: { session: { tenantId: t.id } } }),
      ]);
      const completed = sessionsByStatus.find((s) => s.status === "SCORED")?._count.id ?? 0;
      const totalSessions = sessionsByStatus.reduce((a, b) => a + b._count.id, 0);
      return { ...t, metrics: { usersByRole, sessionsByStatus, results: revenue, completionRate: totalSessions ? Math.round((completed / totalSessions) * 100) : 0 } };
    })
  );

  return NextResponse.json(enriched);
});
