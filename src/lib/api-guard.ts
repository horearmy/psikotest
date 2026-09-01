import { NextRequest, NextResponse } from "next/server";
import { getSession, SessionUser } from "./auth";
import { runWithTenant } from "./prisma";

type RouteHandler = (
  req: NextRequest,
  session: SessionUser,
  params?: Record<string, string>
) => Promise<NextResponse>;

export function requireAuth(...roles: string[]) {
  return (handler: RouteHandler) => {
    return async (req: NextRequest, ctx?: { params?: Promise<Record<string, string>> }) => {
      const session = await getSession();
      if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      if (roles.length > 0 && !roles.includes(session.role)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const params = ctx?.params ? await ctx.params : undefined;
      return runWithTenant(session.tenantId, async () => {
        return handler(req, session, params);
      });
    };
  };
}

export async function logAudit(
  session: SessionUser,
  action: string,
  module: string,
  data: { oldData?: unknown; newData?: unknown },
  req?: NextRequest
) {
  const { prisma } = await import("./prisma");
  await prisma.auditLog.create({
    data: {
      userId: session.id,
      action,
      module,
      oldData: data.oldData ? JSON.stringify(data.oldData) : null,
      newData: data.newData ? JSON.stringify(data.newData) : null,
      ip: req?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null,
      method: req?.method,
      path: req?.nextUrl.pathname,
      userAgent: req?.headers.get("user-agent"),
      tenantId: session.tenantId,
    },
  });
}
