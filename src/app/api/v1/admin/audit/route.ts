import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-guard";

export const GET = requireAuth("SUPER_ADMIN")(async (req) => {
  const url = new URL(req.url);
  const page = Math.max(1, Number(url.searchParams.get("page") || "1"));
  const limit = Math.min(100, Math.max(10, Number(url.searchParams.get("limit") || "20")));
  const action = url.searchParams.get("action");
  const where: Record<string, unknown> = {};
  if (action) where.action = action;

  const [total, logs] = await Promise.all([
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * limit, take: limit, include: { tenant: true } }),
  ]);

  if (url.searchParams.get("export") === "csv") {
    const header = "time,action,module,tenant,userId\n";
    const rows = logs.map((l) => `${l.createdAt.toISOString()},${l.action},${l.module},${l.tenant?.slug ?? l.tenantId ?? ""},${l.userId ?? ""}`).join("\n");
    return new NextResponse(header + rows, { headers: { "Content-Type": "text/csv", "Content-Disposition": "attachment; filename=audit.csv" } });
  }

  return NextResponse.json({ logs, total, page, limit, totalPages: Math.ceil(total / limit) });
});
