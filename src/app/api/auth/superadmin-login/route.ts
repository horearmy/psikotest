import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/auth";
import { SignJWT, jwtVerify } from "jose";

const secret = new TextEncoder().encode(process.env.AUTH_SECRET || "dev-secret-min-32-chars-please-change-in-prod-123456");
const superSecret = process.env.SUPERADMIN_SECRET || "superadmin-secret-dev-please-change";

async function signSessionToken(data: Record<string, unknown>) {
  return new SignJWT(data).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("10m").sign(secret);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { step } = body;

  if (step === 1) {
    const { secretKey } = body;
    if (!secretKey || secretKey !== superSecret) {
      return NextResponse.json({ error: "Secret key salah" }, { status: 401 });
    }
    const sessionToken = await signSessionToken({ purpose: "sa-step1", ok: true });
    return NextResponse.json({ sessionToken });
  }

  if (step === 2) {
    const { sessionToken, username, password } = body;
    if (!sessionToken || !username || !password) return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
    try {
      const { payload } = await jwtVerify(sessionToken, secret);
      if (payload.purpose !== "sa-step1") throw new Error();
    } catch {
      return NextResponse.json({ error: "Sesi tidak valid, ulangi dari awal" }, { status: 401 });
    }

    const user = await prisma.user.findFirst({ where: { username: String(username).toLowerCase(), role: "SUPER_ADMIN" } });
    if (!user || user.tenantId !== null) {
      return NextResponse.json({ error: "Akun superadmin tidak ditemukan" }, { status: 401 });
    }
    const ok = await bcrypt.compare(String(password), user.passwordHash);
    if (!ok) return NextResponse.json({ error: "Username atau password salah" }, { status: 401 });

    const token = await signToken({ id: user.id, name: user.name, username: user.username, role: user.role, tenantId: null });
    const res = NextResponse.json({ success: true });
    res.cookies.set("app_token", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 12 });
    res.cookies.set("csrf_token", crypto.randomUUID().replaceAll("-", ""), { httpOnly: false, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" });
    return res;
  }

  return NextResponse.json({ error: "Step tidak valid" }, { status: 400 });
}
