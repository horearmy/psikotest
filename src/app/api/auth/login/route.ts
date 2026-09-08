import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/auth";
import { checkBruteForce } from "@/lib/security";

export async function POST(req: NextRequest) {
  const { username, password } = await req.json();
  if (!username || !password) return NextResponse.json({ error: "Username dan password wajib" }, { status: 400 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  const bf = await checkBruteForce(username, ip);
  if (!bf.allowed) return NextResponse.json({ error: `Terlalu banyak percobaan. Coba lagi ${bf.retryAfterSec}s` }, { status: 429 });

  // Scope login: jika username duplikat lintas tenant, minta tenant/email
  const users = await prisma.user.findMany({ where: { username } });
  if (users.length === 0) {
    await prisma.loginAttempt.create({ data: { username, ip, success: false } });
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
    return NextResponse.json({ error: "Username atau password salah" }, { status: 401 });
  }
  await prisma.loginAttempt.create({ data: { username, ip, success: true } });
  const token = await signToken({ id: user.id, name: user.name, username: user.username, role: user.role, tenantId: user.tenantId });
  const res = NextResponse.json({ success: true });
  res.cookies.set("__Host-app_token", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 60 * 60 * 12 });
  // keep legacy app_token for compat during rollout
  res.cookies.set("app_token", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 60 * 60 * 12 });
  const csrf = crypto.randomUUID().replaceAll("-", "");
  res.cookies.set("csrf_token", csrf, { httpOnly: false, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" });
  return res;
}
