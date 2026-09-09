import type { SessionUser } from "./auth";
import type { NextRequest } from "next/server";

export async function audit(session: SessionUser | null, action: string, module: string, data: unknown, req?: NextRequest) {
  const { prisma } = await import("./prisma");
  await prisma.auditLog.create({
    data: {
      userId: session?.id ?? null,
      action,
      module,
      newData: data ? JSON.stringify(data) : null,
      tenantId: session?.tenantId ?? null,
      ip: req?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null,
      method: req?.method,
      path: req?.nextUrl.pathname,
      userAgent: req?.headers.get("user-agent"),
    },
  });
}
