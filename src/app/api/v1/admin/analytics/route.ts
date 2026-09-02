import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-guard";

export const GET = requireAuth("SUPER_ADMIN")(async () => {
  const [tenantCount, tenantActive, userCount, assessmentCount, sessionCount, resultCount, orderAgg, auditCount] = await Promise.all([
    prisma.tenant.count(),
    prisma.tenant.count({ where: { active: true } }),
    prisma.user.count(),
    prisma.assessment.count(),
    prisma.assessmentSession.count(),
    prisma.result.count(),
    prisma.order.aggregate({ _sum: { amount: true }, _count: { id: true } }),
    prisma.auditLog.count(),
  ]);

  const tenantsByPlan = await prisma.tenant.groupBy({ by: ["plan"], _count: { id: true } });
  const assessmentsByStatus = await prisma.assessment.groupBy({ by: ["status"], _count: { id: true } });
  const assessmentsByDomain = await prisma.assessment.groupBy({ by: ["domain"], _count: { id: true } });
  const sessionsByStatus = await prisma.assessmentSession.groupBy({ by: ["status"], _count: { id: true } });
  const usersByRole = await prisma.user.groupBy({ by: ["role"], _count: { id: true } });

  const recentTenants = await prisma.tenant.findMany({ orderBy: { createdAt: "desc" }, take: 5, include: { _count: { select: { users: true, assessments: true, sessions: true } } } });

  return NextResponse.json({
    kpi: {
      tenants: tenantCount,
      tenantsActive: tenantActive,
      users: userCount,
      assessments: assessmentCount,
      sessions: sessionCount,
      results: resultCount,
      revenue: orderAgg._sum.amount ?? 0,
      orders: orderAgg._count.id,
      audits: auditCount,
    },
    breakdown: { tenantsByPlan, assessmentsByStatus, assessmentsByDomain, sessionsByStatus, usersByRole },
    recentTenants,
  });
});
