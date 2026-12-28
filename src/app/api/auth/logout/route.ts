import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

function clear(res: NextResponse) {
  res.cookies.set("__Host-app_token", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
  res.cookies.set("app_token", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
  res.cookies.set("csrf_token", "", { path: "/", maxAge: 0 });
  return res;
}

async function denylistFromRequest(req: NextRequest) {
  const token = req.cookies.get("__Host-app_token")?.value ?? req.cookies.get("app_token")?.value;
  if (!token || !process.env.AUTH_SECRET) return null;
  try {
    const secret = new TextEncoder().encode(process.env.AUTH_SECRET);
    const { payload } = await jwtVerify(token, secret);
    const jti = payload.jti as string | undefined;
    const exp = payload.exp as number | undefined;
    if (jti) {
      const { denylistAdd } = await import("@/lib/redis");
      const ttl = exp ? Math.max(1, exp - Math.floor(Date.now() / 1000)) : 12 * 60 * 60;
      await denylistAdd(jti, ttl);
    }
    return payload as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const payload = await denylistFromRequest(req);
  try {
    if (payload?.id) {
      const { prisma } = await import("@/lib/prisma");
      await prisma.auditLog.create({
        data: {
          userId: String(payload.id),
          action: "LOGOUT",
          module: "AUTH",
          newData: JSON.stringify({ username: payload.username ?? null }),
          ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || null,
          method: req.method,
          path: req.nextUrl.pathname,
          userAgent: req.headers.get("user-agent"),
          tenantId: (payload.tenantId as string | null) ?? null,
        },
      });
    }
  } catch {}
  const res = NextResponse.json({ success: true });
  clear(res);
  const accept = req.headers.get("accept") || "";
  if (accept.includes("text/html")) {
    return NextResponse.redirect(new URL("/", req.url), { headers: res.headers });
  }
  return res;
}

export function GET() {
  return NextResponse.json({ error: "Gunakan POST dengan CSRF" }, { status: 405 });
}
