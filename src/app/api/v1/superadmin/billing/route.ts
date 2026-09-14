import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-guard";

export const GET = requireAuth("SUPER_ADMIN")(async (req) => {
  const url = new URL(req.url);
  const status = url.searchParams.get("status"); // PENDING | PAID | CANCELLED
  const plan = url.searchParams.get("plan");
  const search = url.searchParams.get("search")?.toLowerCase() ?? "";
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10) || 1);
  const take = 20;
  const skip = (page - 1) * take;

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (plan) where.plan = plan;
  if (search) {
    where.OR = [
      { tenant: { OR: [{ name: { contains: search, mode: "insensitive" } }, { slug: { contains: search, mode: "insensitive" } }] } },
      { user: { OR: [{ name: { contains: search, mode: "insensitive" } }, { username: { contains: search, mode: "insensitive" } }] } },
      { plan: { contains: search, mode: "insensitive" } },
      { id: { contains: search, mode: "insensitive" } },
    ];
  }

  type OrderStatusGroup = { status: string; count: number; amount: number };
  const [data, total, statusGroups] = await Promise.all([
    prisma.order.findMany({
      where: where as never,
      include: { tenant: true, user: true },
      orderBy: { createdAt: "desc" },
      take,
      skip,
    }),
    prisma.order.count({ where: where as never }),
    prisma.order.groupBy({
      by: ["status"],
      where: where as never,
      _count: { _all: true },
      _sum: { amount: true },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / take));

  const byStatus = new Map<string, OrderStatusGroup>(
    statusGroups.map((g) => [
      g.status,
      { status: g.status, count: g._count._all, amount: g._sum.amount ?? 0 },
    ])
  );
  const stats = {
    total,
    pending: byStatus.get("PENDING")?.count ?? 0,
    paid: byStatus.get("PAID")?.count ?? 0,
    cancelled: byStatus.get("CANCELLED")?.count ?? 0,
    revenue: byStatus.get("PAID")?.amount ?? 0,
    pendingAmount: byStatus.get("PENDING")?.amount ?? 0,
  };

  return NextResponse.json({ data, page, total, totalPages, stats });
});
