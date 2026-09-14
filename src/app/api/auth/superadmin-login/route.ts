import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/auth";
import { SignJWT, jwtVerify } from "jose";

if (!process.env.AUTH_SECRET) throw new Error("AUTH_SECRET required");
if (!process.env.SUPERADMIN_SECRET) throw new Error("SUPERADMIN_SECRET required");
const secret = new TextEncoder().encode(process.env.AUTH_SECRET);
const superSecret = new TextEncoder().encode(process.env.SUPERADMIN_SECRET);

async function signSessionToken(data: Record<string, unknown>) {
  return new SignJWT(data).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("10m").sign(secret);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { step } = body;

  if (step === 1) {
    const { secretKey } = body;
    const { timingSafeEqual } = await import("crypto");
    const a = Buffer.from(String(secretKey));
    const b = Buffer.from(superSecret);
    const lenOk = a.length === b.length;
    // constant-time compare even if length differs (pad)
    const maxLen = Math.max(a.length, b.length);
    const aPadded = Buffer.alloc(maxLen, 0); a.copy(aPadded);
    const bPadded = Buffer.alloc(maxLen, 0); b.copy(bPadded);
    const equal = lenOk && timingSafeEqual(aPadded, bPadded);
    if (!equal) {
      await new Promise((r) => setTimeout(r, 500));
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

    if (user.totpEnabled && user.totpSecret) {
      try {
        await import("otpauth");
        const mfaToken = await signSessionToken({ purpose: "sa-mfa", userId: user.id });
        return NextResponse.json({ mfaRequired: true, mfaToken });
      } catch {
        return NextResponse.json({ error: "MFA tidak dikonfigurasi" }, { status: 500 });
      }
    }

    const token = await signToken({ id: user.id, name: user.name, username: user.username, role: user.role, tenantId: null }, { expiresIn: "2h" });
    const res = NextResponse.json({ success: true });
    const isProd = process.env.NODE_ENV === "production";
    if (isProd) res.cookies.set("__Host-app_token", token, { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 60 * 60 * 2 });
    res.cookies.set("app_token", token, { httpOnly: true, secure: isProd, sameSite: "strict", path: "/", maxAge: 60 * 60 * 2 });
    res.cookies.set("csrf_token", crypto.randomUUID().replaceAll("-", ""), { httpOnly: false, secure: isProd, sameSite: "lax", path: "/" });
    return res;
  }

  if (step === 3) {
    const { mfaToken, code } = body;
    if (!mfaToken || !code) return NextResponse.json({ error: "MFA token dan code wajib" }, { status: 400 });
    try {
      const { payload } = await jwtVerify(mfaToken, secret);
      if (payload.purpose !== "sa-mfa" || !payload.userId) throw new Error();
      const userId = String(payload.userId);
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user || !user.totpSecret) return NextResponse.json({ error: "MFA tidak dikonfigurasi" }, { status: 400 });
      try {
      const OTPAuth = await import("otpauth");
      const totp = new OTPAuth.TOTP({ issuer: "Psikotest", label: user.username, algorithm: "SHA1", digits: 6, period: 30, secret: OTPAuth.Secret.fromBase32(user.totpSecret) });
      const delta = totp.validate({ token: String(code).replace(/\s/g, ""), window: 1 });
      if (delta === null) return NextResponse.json({ error: "Kode MFA salah" }, { status: 401 });
    } catch {
      return NextResponse.json({ error: "Kode MFA tidak valid" }, { status: 401 });
    }
      const token = await signToken({ id: user.id, name: user.name, username: user.username, role: user.role, tenantId: null }, { expiresIn: "2h" });
      const res = NextResponse.json({ success: true });
      const isProd2 = process.env.NODE_ENV === "production";
      if (isProd2) res.cookies.set("__Host-app_token", token, { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 60 * 60 * 2 });
      res.cookies.set("app_token", token, { httpOnly: true, secure: isProd2, sameSite: "strict", path: "/", maxAge: 60 * 60 * 2 });
      res.cookies.set("csrf_token", crypto.randomUUID().replaceAll("-", ""), { httpOnly: false, secure: isProd2, sameSite: "lax", path: "/" });
      return res;
    } catch {
      return NextResponse.json({ error: "MFA sesi tidak valid" }, { status: 401 });
    }
  }

  return NextResponse.json({ error: "Step tidak valid" }, { status: 400 });
}
