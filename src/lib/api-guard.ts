import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { getSession, type SessionUser } from "./auth";
import { runWithTenant } from "./prisma";

type RouteHandler = (
  req: NextRequest,
  session: SessionUser,
  params?: Record<string, string>
) => Promise<NextResponse>;

export function requireAuth(...roles: string[]) {
  return (handler: RouteHandler) => {
    return async (req: NextRequest, ctx?: { params?: Promise<Record<string, string>> }) => {
      // x-api-key alternative (tenant self-service)
      const apiKey = req.headers.get("x-api-key");
      if (apiKey) {
        const { createHash } = await import("crypto");
        const hash = createHash("sha256").update(apiKey).digest("hex");
        const { prisma } = await import("./prisma");
        const key = await prisma.apiKey.findFirst({ where: { keyHash: hash, active: true } });
        if (!key || (key.expiresAt && key.expiresAt < new Date())) {
          return NextResponse.json({ error: "Invalid API key" }, { status: 401 });
        }
        // scopes check — require at least one of roles, ADMIN scope bypasses
        if (roles.length > 0 && !key.scopes.some((s) => roles.includes(s) || s === "ADMIN")) {
          return NextResponse.json({ error: "Forbidden scope" }, { status: 403 });
        }
        await prisma.apiKey.update({ where: { id: key.id }, data: { lastUsedAt: new Date() } }).catch(() => {});
        const params = ctx?.params ? await ctx.params : undefined;
        // fake session for apiKey
        const fakeSession = { id: key.createdBy ?? "api-key", name: `api-key:${key.name}`, username: `apikey:${key.name}`, role: key.scopes.includes("ADMIN") ? "ADMIN" : "VIEWER", tenantId: key.tenantId } as SessionUser;
        return runWithTenant(key.tenantId, async () => handler(req, fakeSession, params));
      }
      const session = await getSession();
      if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      if (!session.tenantId && session.role !== "SUPER_ADMIN") {
        return NextResponse.json({ error: "Tenant tidak valid — hubungi admin" }, { status: 403 });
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
