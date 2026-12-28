import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/auth";
import { SignJWT, jwtVerify } from "jose";
import { redisRateLimit } from "@/lib/redis";

if (!process.env.AUTH_SECRET) throw new Error("AUTH_SECRET required");
if (!process.env.SUPERADMIN_SECRET) throw new Error("SUPERADMIN_SECRET required");
const secret = new TextEncoder().encode(process.env.AUTH_SECRET);
const superSecret = new TextEncoder().encode(process.env.SUPERADMIN_SECRET);

async function signSessionToken(data: Record<string, unknown>) {
  return new SignJWT(data).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("10m").sign(secret);
}

// Brute-force protection: shared store (Redis/Upstash) saat tersedia.
// Production fail-short tanpa Redis agar tidak bisa dibypass lintas instance.
const MAX_FAILURES = 5;
const WINDOW_SEC = 15 * 60;

function clientIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

async function checkSuperadminLimit(key: string): Promise<{ allowed: boolean; retryAfterSec: number }> {
  if (process.env.NODE_ENV === "production" && (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN)) {
    return { allowed: false, retryAfterSec: 60 };
  }
  try {
    const rl = await redisRateLimit(key, MAX_FAILURES, WINDOW_SEC);
    return { allowed: rl.allowed, retryAfterSec: rl.retryAfterSec };
  } catch {
    if (process.env.NODE_ENV === "production") return { allowed: false, retryAfterSec: 60 };
    return { allowed: true, retryAfterSec: 0 };
  }
}

async function auditSecurity(req: NextRequest, action: string, data: { userId?: string | null; newData?: unknown }) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: data.userId ?? null,
        action,
        module: "AUTH",
        newData: data.newData ? JSON.stringify(data.newData) : null,
        ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || null,
        method: req.method,
        path: req.nextUrl.pathname,
        userAgent: req.headers.get("user-agent"),
        tenantId: null,
      },
    });
  } catch {}
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { step } = body;
  const ip = clientIp(req);
  const step1Key = `sa:step1:${ip}`;
  const step1Limit = await checkSuperadminLimit(step1Key);
  if (!step1Limit.allowed) return NextResponse.json({ error: `Terlalu banyak percobaan — coba lagi dalam ${step1Limit.retryAfterSec} detik` }, { status: 429 });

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
      await auditSecurity(req, "SUPERADMIN_LOGIN_SECRET_FAIL", { newData: { ip } });
      return NextResponse.json({ error: "Secret key salah" }, { status: 401 });
    }
    const sessionToken = await signSessionToken({ purpose: "sa-step1", ok: true });
    return NextResponse.json({ sessionToken });
  }

  if (step === 2) {
    const { sessionToken, username, password } = body;
    if (!sessionToken || !username || !password) return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
    const step2Key = `sa:step2:${ip}:${String(username).toLowerCase()}`;
    const step2Limit = await checkSuperadminLimit(step2Key);
    if (!step2Limit.allowed) return NextResponse.json({ error: `Terlalu banyak percobaan — coba lagi dalam ${step2Limit.retryAfterSec} detik` }, { status: 429 });
    try {
      const { payload } = await jwtVerify(sessionToken, secret);
      if (payload.purpose !== "sa-step1") throw new Error();
    } catch {
      return NextResponse.json({ error: "Sesi tidak valid, ulangi dari awal" }, { status: 401 });
    }

    const user = await prisma.user.findFirst({ where: { username: String(username).toLowerCase(), role: "SUPER_ADMIN" } });
    if (!user || user.tenantId !== null) {
      await auditSecurity(req, "SUPERADMIN_LOGIN_FAIL", { newData: { username: String(username).toLowerCase(), reason: "user_not_found" } });
      return NextResponse.json({ error: "Akun superadmin tidak ditemukan" }, { status: 401 });
    }
    const ok = await bcrypt.compare(String(password), user.passwordHash);
    if (!ok) {
      await auditSecurity(req, "SUPERADMIN_LOGIN_FAIL", { userId: user.id, newData: { username: String(username).toLowerCase(), reason: "wrong_password" } });
      return NextResponse.json({ error: "Username atau password salah" }, { status: 401 });
    }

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
    await auditSecurity(req, "SUPERADMIN_LOGIN_SUCCESS", { userId: user.id, newData: { username: user.username, mfa: false } });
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
    const step3Limit = await checkSuperadminLimit(`sa:step3:${ip}`);
    if (!step3Limit.allowed) return NextResponse.json({ error: `Terlalu banyak percobaan — coba lagi dalam ${step3Limit.retryAfterSec} detik` }, { status: 429 });
    try {
      const { payload } = await jwtVerify(mfaToken, secret);
      if (payload.purpose !== "sa-mfa" || !payload.userId) throw new Error();
      const userId = String(payload.userId);
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user || !user.totpSecret) return NextResponse.json({ error: "MFA tidak dikonfigurasi" }, { status: 400 });
      const normalized = String(code).trim().toUpperCase();
      let mfaOk = false;
      // Coba TOTP dulu
      try {
        const OTPAuth = await import("otpauth");
        const totp = new OTPAuth.TOTP({ issuer: "Psikotest", label: user.username, algorithm: "SHA1", digits: 6, period: 30, secret: OTPAuth.Secret.fromBase32(user.totpSecret) });
        const delta = totp.validate({ token: normalized.replace(/\s/g, ""), window: 1 });
        mfaOk = delta !== null;
      } catch {
        mfaOk = false;
      }
      // Fallback: backup code (sekali pakai)
      if (!mfaOk) {
        const { createHmac } = await import("crypto");
        const key = process.env.AUTH_SECRET ?? "";
        const hashed = createHmac("sha256", key).update(normalized).digest("hex");
        const codes = (user as unknown as { totpBackupCodes?: string[] }).totpBackupCodes ?? [];
        const idx = codes.indexOf(hashed);
        if (idx >= 0) {
          const nextCodes = codes.filter((_, i) => i !== idx);
          await prisma.user.update({ where: { id: user.id }, data: { totpBackupCodes: nextCodes } as never });
          mfaOk = true;
        }
      }
      if (!mfaOk) {
        await auditSecurity(req, "SUPERADMIN_LOGIN_MFA_FAIL", { userId: user.id, newData: { username: user.username } });
        return NextResponse.json({ error: "Kode MFA / backup code salah" }, { status: 401 });
      }
      const token = await signToken({ id: user.id, name: user.name, username: user.username, role: user.role, tenantId: null }, { expiresIn: "2h" });
      await auditSecurity(req, "SUPERADMIN_LOGIN_SUCCESS", { userId: user.id, newData: { username: user.username, mfa: true } });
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
