import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/auth";
import { checkBruteForce } from "@/lib/security";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { logInfo, logWarn } from "@/lib/logger";

export async function POST(req: NextRequest) {
  const { username, password } = await req.json();
  if (!username || !password) return NextResponse.json({ error: "Username dan password wajib" }, { status: 400 });

  const ip = clientIp(req);
  const rl = checkRateLimit(`auth:login:${ip}`);
  if (!rl.allowed) return NextResponse.json({ error: `Terlalu banyak permintaan. Coba lagi ${rl.retryAfterSec}s` }, { status: 429 });

  const bf = await checkBruteForce(username, ip);
  if (!bf.allowed) return NextResponse.json({ error: `Terlalu banyak percobaan. Coba lagi ${bf.retryAfterSec}s` }, { status: 429 });

  // Scope login: jika username duplikat lintas tenant, minta tenant/email
  const users = await prisma.user.findMany({ where: { username } });
  if (users.length === 0) {
    await prisma.loginAttempt.create({ data: { username, ip, success: false } });
    logWarn("login_failed", { username, ip, reason: "not_found" });
    try { await prisma.auditLog.create({ data: { action: "LOGIN_FAIL", module: "AUTH", newData: JSON.stringify({ username, reason: "not_found" }), ip, method: req.method, path: req.nextUrl.pathname, userAgent: req.headers.get("user-agent") } }); } catch {}
    return NextResponse.json({ error: "Username atau password salah" }, { status: 401 });
  }
  if (users.length > 1) {
    return NextResponse.json({ error: "Username duplikat lintas tenant — gunakan email untuk login" }, { status: 409 });
  }
  const user = users[0];
  if (user.role === "SUPER_ADMIN") {
    return NextResponse.json({ error: "Gunakan Portal Superadmin untuk login superadmin" }, { status: 403 });
  }
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    await prisma.loginAttempt.create({ data: { username, ip, success: false } });
    logWarn("login_failed", { username, ip, userId: user.id, reason: "wrong_password" });
    try { await prisma.auditLog.create({ data: { userId: user.id, action: "LOGIN_FAIL", module: "AUTH", newData: JSON.stringify({ username, reason: "wrong_password" }), ip, method: req.method, path: req.nextUrl.pathname, userAgent: req.headers.get("user-agent"), tenantId: user.tenantId } }); } catch {}
    return NextResponse.json({ error: "Username atau password salah" }, { status: 401 });
  }
  if ((user as unknown as { status?: string }).status === "PENDING") {
    return NextResponse.json({ error: "Akun menunggu verifikasi superadmin" }, { status: 403 });
  }
  if (user.tenantId) {
    const tenant = await prisma.tenant.findUnique({ where: { id: user.tenantId } });
    if (tenant && (tenant as unknown as { status?: string }).status === "PENDING") {
      return NextResponse.json({ error: "Tenant menunggu verifikasi" }, { status: 403 });
    }
    if (tenant && (tenant as unknown as { status?: string }).status === "SUSPENDED") {
      return NextResponse.json({ error: "Tenant suspended" }, { status: 403 });
    }
    if (tenant && (tenant as unknown as { status?: string }).status === "REJECTED") {
      return NextResponse.json({ error: "Tenant ditolak" }, { status: 403 });
    }
  }
  await prisma.loginAttempt.create({ data: { username, ip, success: true } });
  // Demo: bersihkan sesi lama agar tidak lihat hasil demo sebelumnya (isolasi per login)
  if (user.username === "demo") {
    const oldSessions = await prisma.assessmentSession.findMany({ where: { userId: user.id }, select: { id: true } });
    const sids = oldSessions.map((s) => s.id);
    if (sids.length > 0) {
      await prisma.answer.deleteMany({ where: { sessionId: { in: sids } } });
      await prisma.resultDimension.deleteMany({ where: { result: { sessionId: { in: sids } } } });
      await prisma.result.deleteMany({ where: { sessionId: { in: sids } } });
      await prisma.assessmentSession.deleteMany({ where: { id: { in: sids } } });
    }
  }
  const token = await signToken({ id: user.id, name: user.name, username: user.username, role: user.role, tenantId: user.tenantId });
  logInfo("login_success", { userId: user.id, tenantId: user.tenantId ?? null, ip });
  // LOGIN_SUCCESS_AUDIT
  try { await prisma.auditLog.create({ data: { userId: user.id, action: "LOGIN_SUCCESS", module: "AUTH", newData: JSON.stringify({ username: user.username, role: user.role }), ip, method: req.method, path: req.nextUrl.pathname, userAgent: req.headers.get("user-agent"), tenantId: user.tenantId } }); } catch {}
  const res = NextResponse.json({ success: true });
  const isProd = process.env.NODE_ENV === "production";
  if (isProd) res.cookies.set("__Host-app_token", token, { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 60 * 60 * 12 });
  res.cookies.set("app_token", token, { httpOnly: true, secure: isProd, sameSite: "strict", path: "/", maxAge: 60 * 60 * 12 });
  const csrf = crypto.randomUUID().replaceAll("-", "");
  res.cookies.set("csrf_token", csrf, { httpOnly: false, secure: isProd, sameSite: "lax", path: "/" });
  return res;
}
